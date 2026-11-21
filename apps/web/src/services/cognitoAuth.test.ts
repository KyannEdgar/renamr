import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../config/env";
import { SESSION_KEY } from "./auth";
import {
  CognitoAuthError,
  confirmForgotPassword,
  confirmUserSignUp,
  forgotPassword,
  getCognitoIdpEndpoint,
  getCognitoRegion,
  registerWithEmailPassword,
  resendSignUpCode,
  signInWithEmailPassword,
} from "./cognitoAuth";

describe("Cognito Direct Auth Service (cognitoAuth)", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("extracts the AWS region and constructs the correct JSON-RPC endpoint", () => {
    const region = getCognitoRegion();
    expect(region).toBe("ap-southeast-1");

    const endpoint = getCognitoIdpEndpoint();
    expect(endpoint).toBe("https://cognito-idp.ap-southeast-1.amazonaws.com/");
  });

  describe("signInWithEmailPassword", () => {
    it("validates empty email and password inputs before network request", async () => {
      await expect(signInWithEmailPassword("", "password123")).rejects.toThrow(
        "Email and password are required."
      );
      await expect(signInWithEmailPassword("user@example.com", "")).rejects.toThrow(
        "Email and password are required."
      );
    });

    it("successfully completes InitiateAuth, returns session, and persists to sessionStorage", async () => {
      // Mock JWT token payload: { email: "user@example.com", sub: "uuid-123" }
      const fakeJwt =
        "header." +
        btoa(JSON.stringify({ email: "user@example.com", sub: "uuid-123" })) +
        ".signature";

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          AuthenticationResult: {
            IdToken: fakeJwt,
            AccessToken: "access-token-123",
            RefreshToken: "refresh-token-456",
            ExpiresIn: 3600,
            TokenType: "Bearer",
          },
        }),
      });

      const session = await signInWithEmailPassword("user@example.com", "SecretPass123!");

      expect(globalThis.fetch).toHaveBeenCalledWith(
        "https://cognito-idp.ap-southeast-1.amazonaws.com/",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "X-Amz-Target": "AWSCognitoIdentityProviderService.InitiateAuth",
          }),
        })
      );

      expect(session.idToken).toBe(fakeJwt);
      expect(session.refreshToken).toBe("refresh-token-456");
      expect(session.email).toBe("user@example.com");

      // Verify persisted session in storage
      const stored = sessionStorage.getItem(SESSION_KEY);
      expect(stored).not.toBeNull();
      expect(JSON.parse(stored!)).toMatchObject({
        idToken: fakeJwt,
        email: "user@example.com",
      });
    });

    it("correctly maps NotAuthorizedException to friendly message", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          __type: "NotAuthorizedException",
          message: "Incorrect username or password.",
        }),
      });

      await expect(
        signInWithEmailPassword("user@example.com", "WrongPassword!")
      ).rejects.toThrowError("Incorrect email or password.");
    });

    it("correctly maps UserNotConfirmedException to guidance message", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          __type: "UserNotConfirmedException",
          message: "User is not confirmed.",
        }),
      });

      try {
        await signInWithEmailPassword("unconfirmed@example.com", "Password123!");
        expect.unreachable("Should have thrown");
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(CognitoAuthError);
        const cognitoErr = err as CognitoAuthError;
        expect(cognitoErr.code).toBe("UserNotConfirmedException");
        expect(cognitoErr.message).toContain("Account not verified");
      }
    });
  });

  describe("registerWithEmailPassword", () => {
    it("successfully creates unconfirmed user and returns delivery destination", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          UserConfirmed: false,
          UserSub: "sub-987",
          CodeDeliveryDetails: {
            Destination: "u***@e***.com",
            DeliveryMedium: "EMAIL",
            AttributeName: "email",
          },
        }),
      });

      const result = await registerWithEmailPassword("user@example.com", "NewPass123!");

      expect(result.requiresConfirmation).toBe(true);
      expect(result.destination).toBe("u***@e***.com");
      expect(result.email).toBe("user@example.com");

      expect(globalThis.fetch).toHaveBeenCalledWith(
        "https://cognito-idp.ap-southeast-1.amazonaws.com/",
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Amz-Target": "AWSCognitoIdentityProviderService.SignUp",
          }),
        })
      );
    });

    it("correctly maps UsernameExistsException", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          __type: "UsernameExistsException",
          message: "An account with the given email already exists.",
        }),
      });

      await expect(
        registerWithEmailPassword("existing@example.com", "Password123!")
      ).rejects.toThrowError("An account with this email already exists.");
    });

    it("correctly maps InvalidPasswordException", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          __type: "InvalidPasswordException",
          message: "Password does not conform to policy.",
        }),
      });

      await expect(
        registerWithEmailPassword("user@example.com", "short")
      ).rejects.toThrowError("Password must be at least 12 characters");
    });
  });

  describe("confirmUserSignUp & resendSignUpCode", () => {
    it("calls ConfirmSignUp with email and verification code", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({}),
      });

      await expect(confirmUserSignUp("user@example.com", "654321")).resolves.toBeUndefined();

      expect(globalThis.fetch).toHaveBeenCalledWith(
        "https://cognito-idp.ap-southeast-1.amazonaws.com/",
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Amz-Target": "AWSCognitoIdentityProviderService.ConfirmSignUp",
          }),
          body: JSON.stringify({
            ClientId: env.cognitoClientId,
            Username: "user@example.com",
            ConfirmationCode: "654321",
          }),
        })
      );
    });

    it("maps CodeMismatchException when code is invalid", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          __type: "CodeMismatchException",
          message: "Invalid verification code provided, please try again.",
        }),
      });

      await expect(confirmUserSignUp("user@example.com", "000000")).rejects.toThrowError(
        "Invalid verification code."
      );
    });

    it("calls ResendConfirmationCode and returns destination", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          CodeDeliveryDetails: {
            Destination: "k***@e***.com",
          },
        }),
      });

      const dest = await resendSignUpCode("kian@example.com");
      expect(dest).toBe("k***@e***.com");
    });
  });

  describe("forgotPassword & confirmForgotPassword", () => {
    it("validates empty email before calling ForgotPassword", async () => {
      await expect(forgotPassword("")).rejects.toThrow("Email is required to reset password.");
    });

    it("successfully calls ForgotPassword and returns delivery destination", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          CodeDeliveryDetails: {
            Destination: "r***@e***.com",
            DeliveryMedium: "EMAIL",
            AttributeName: "email",
          },
        }),
      });

      const dest = await forgotPassword("reset@example.com");
      expect(dest).toBe("r***@e***.com");

      expect(globalThis.fetch).toHaveBeenCalledWith(
        "https://cognito-idp.ap-southeast-1.amazonaws.com/",
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Amz-Target": "AWSCognitoIdentityProviderService.ForgotPassword",
          }),
          body: JSON.stringify({
            ClientId: env.cognitoClientId,
            Username: "reset@example.com",
          }),
        })
      );
    });

    it("validates empty inputs or short password before ConfirmForgotPassword", async () => {
      await expect(confirmForgotPassword("", "123456", "NewPassword123!")).rejects.toThrow(
        "Email, verification code, and new password are required."
      );
      await expect(confirmForgotPassword("reset@example.com", "", "NewPassword123!")).rejects.toThrow(
        "Email, verification code, and new password are required."
      );
      await expect(confirmForgotPassword("reset@example.com", "123456", "short")).rejects.toThrow(
        "Password must be at least 12 characters"
      );
    });

    it("successfully calls ConfirmForgotPassword with code and new password", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({}),
      });

      await expect(
        confirmForgotPassword("reset@example.com", "654321", "NewSecurePass123!")
      ).resolves.toBeUndefined();

      expect(globalThis.fetch).toHaveBeenCalledWith(
        "https://cognito-idp.ap-southeast-1.amazonaws.com/",
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Amz-Target": "AWSCognitoIdentityProviderService.ConfirmForgotPassword",
          }),
          body: JSON.stringify({
            ClientId: env.cognitoClientId,
            Username: "reset@example.com",
            ConfirmationCode: "654321",
            Password: "NewSecurePass123!",
          }),
        })
      );
    });
  });
});
