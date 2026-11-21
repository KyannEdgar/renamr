import { env } from "../config/env";
import type { AuthSession, SignUpResult } from "../types";
import { decodeJwtPayload } from "../utils/jwt";
import { saveSession } from "./auth";

export class CognitoAuthError extends Error {
  readonly code: string;
  readonly originalMessage: string;

  constructor(code: string, userMessage: string, originalMessage = "") {
    super(userMessage);
    this.name = "CognitoAuthError";
    this.code = code;
    this.originalMessage = originalMessage;
  }
}

/**
 * Derives the AWS region from the Cognito domain or defaults to ap-southeast-1.
 */
export function getCognitoRegion(): string {
  const match = env.cognitoDomain.match(/\.auth\.([a-z0-9-]+)\.amazoncognito\.com/);
  return match?.[1] ?? "ap-southeast-1";
}

/**
 * Returns the regional Cognito IDP JSON-RPC endpoint.
 */
export function getCognitoIdpEndpoint(): string {
  return `https://cognito-idp.${getCognitoRegion()}.amazonaws.com/`;
}

interface CognitoErrorResponse {
  __type?: string;
  message?: string;
  code?: string;
}

/**
 * Maps raw AWS Cognito exception codes into clear, user-friendly feedback.
 */
function mapCognitoError(type: string | undefined, rawMsg = ""): CognitoAuthError {
  const code = (type ? type.split("#").pop() : "UnknownError") ?? "UnknownError";

  let friendlyMessage: string;
  switch (code) {
    case "NotAuthorizedException":
      friendlyMessage = "Incorrect email or password.";
      break;
    case "UserNotFoundException":
      friendlyMessage = "No account found with this email address.";
      break;
    case "UsernameExistsException":
      friendlyMessage = "An account with this email already exists. Please sign in instead.";
      break;
    case "UserNotConfirmedException":
      friendlyMessage = "Account not verified. Please enter the verification code sent to your email.";
      break;
    case "InvalidPasswordException":
      friendlyMessage =
        "Password must be at least 12 characters and include uppercase, lowercase, numbers, and symbols.";
      break;
    case "CodeMismatchException":
      friendlyMessage = "Invalid verification code. Please check your email and try again.";
      break;
    case "ExpiredCodeException":
      friendlyMessage = "Verification code has expired. Please request a new code.";
      break;
    case "LimitExceededException":
    case "TooManyRequestsException":
      friendlyMessage = "Too many attempts. Please wait a few moments and try again.";
      break;
    case "InvalidParameterException":
      friendlyMessage = rawMsg || "Invalid input parameters.";
      break;
    default:
      friendlyMessage = rawMsg || "Authentication service error. Please try again.";
      break;
  }

  return new CognitoAuthError(code, friendlyMessage, rawMsg);
}

/**
 * Sends a typed JSON-RPC request to AWS Cognito Identity Provider.
 */
async function callCognitoIdp<T>(action: string, payload: Record<string, unknown>): Promise<T> {
  const url = getCognitoIdpEndpoint();

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Target": `AWSCognitoIdentityProviderService.${action}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errBody: CognitoErrorResponse = {};
    try {
      errBody = (await response.json()) as CognitoErrorResponse;
    } catch {
      // Fallback for non-JSON responses
    }
    throw mapCognitoError(errBody.__type || errBody.code, errBody.message);
  }

  return (await response.json()) as T;
}

interface InitiateAuthResponse {
  AuthenticationResult?: {
    IdToken: string;
    AccessToken: string;
    RefreshToken?: string;
    ExpiresIn: number;
    TokenType: string;
  };
  ChallengeName?: string;
  ChallengeParameters?: Record<string, string>;
}

interface SignUpResponse {
  UserConfirmed: boolean;
  UserSub: string;
  CodeDeliveryDetails?: {
    Destination?: string;
    DeliveryMedium?: string;
    AttributeName?: string;
  };
}

interface ResendCodeResponse {
  CodeDeliveryDetails?: {
    Destination?: string;
    DeliveryMedium?: string;
    AttributeName?: string;
  };
}

/**
 * Authenticates user via email and password using USER_PASSWORD_AUTH flow.
 */
export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<AuthSession> {
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !password) {
    throw new CognitoAuthError("InvalidInput", "Email and password are required.");
  }

  const response = await callCognitoIdp<InitiateAuthResponse>("InitiateAuth", {
    AuthFlow: "USER_PASSWORD_AUTH",
    ClientId: env.cognitoClientId,
    AuthParameters: {
      USERNAME: trimmedEmail,
      PASSWORD: password,
    },
  });

  if (!response.AuthenticationResult?.IdToken) {
    throw new CognitoAuthError("AuthFailed", "Authentication did not return a valid session token.");
  }

  const { IdToken, RefreshToken, ExpiresIn } = response.AuthenticationResult;
  const claims = decodeJwtPayload(IdToken);
  const resolvedEmail =
    typeof claims?.email === "string" ? claims.email : trimmedEmail;

  const session: AuthSession = {
    idToken: IdToken,
    refreshToken: RefreshToken,
    expiresAt: Date.now() + (ExpiresIn ?? 3600) * 1000,
    email: resolvedEmail,
  };

  saveSession(session);
  return session;
}

/**
 * Registers a new account with email and password in AWS Cognito UserPool.
 */
export async function registerWithEmailPassword(
  email: string,
  password: string
): Promise<SignUpResult> {
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !password) {
    throw new CognitoAuthError("InvalidInput", "Email and password are required.");
  }

  const response = await callCognitoIdp<SignUpResponse>("SignUp", {
    ClientId: env.cognitoClientId,
    Username: trimmedEmail,
    Password: password,
    UserAttributes: [{ Name: "email", Value: trimmedEmail }],
  });

  return {
    requiresConfirmation: !response.UserConfirmed,
    destination: response.CodeDeliveryDetails?.Destination,
    email: trimmedEmail,
  };
}

/**
 * Confirms user sign-up using the 6-digit verification code.
 */
export async function confirmUserSignUp(email: string, code: string): Promise<void> {
  const trimmedEmail = email.trim();
  const trimmedCode = code.trim();

  if (!trimmedEmail || !trimmedCode) {
    throw new CognitoAuthError("InvalidInput", "Email and verification code are required.");
  }

  await callCognitoIdp<Record<string, unknown>>("ConfirmSignUp", {
    ClientId: env.cognitoClientId,
    Username: trimmedEmail,
    ConfirmationCode: trimmedCode,
  });
}

/**
 * Requests a new verification code for unconfirmed user accounts.
 */
export async function resendSignUpCode(email: string): Promise<string> {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    throw new CognitoAuthError("InvalidInput", "Email is required to resend verification code.");
  }

  const response = await callCognitoIdp<ResendCodeResponse>("ResendConfirmationCode", {
    ClientId: env.cognitoClientId,
    Username: trimmedEmail,
  });

  return response.CodeDeliveryDetails?.Destination ?? trimmedEmail;
}

interface ForgotPasswordResponse {
  CodeDeliveryDetails?: {
    Destination?: string;
    DeliveryMedium?: string;
    AttributeName?: string;
  };
}

/**
 * Initiates the password recovery flow by requesting a reset code from AWS Cognito.
 */
export async function forgotPassword(email: string): Promise<string> {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    throw new CognitoAuthError("InvalidInput", "Email is required to reset password.");
  }

  const response = await callCognitoIdp<ForgotPasswordResponse>("ForgotPassword", {
    ClientId: env.cognitoClientId,
    Username: trimmedEmail,
  });

  return response.CodeDeliveryDetails?.Destination ?? trimmedEmail;
}

/**
 * Confirms password reset with verification code and new password in AWS Cognito.
 */
export async function confirmForgotPassword(
  email: string,
  code: string,
  newPassword: string
): Promise<void> {
  const trimmedEmail = email.trim();
  const trimmedCode = code.trim();

  if (!trimmedEmail || !trimmedCode || !newPassword) {
    throw new CognitoAuthError(
      "InvalidInput",
      "Email, verification code, and new password are required."
    );
  }

  if (newPassword.length < 12) {
    throw new CognitoAuthError(
      "InvalidPasswordException",
      "Password must be at least 12 characters and include uppercase, lowercase, numbers, and symbols."
    );
  }

  await callCognitoIdp<Record<string, unknown>>("ConfirmForgotPassword", {
    ClientId: env.cognitoClientId,
    Username: trimmedEmail,
    ConfirmationCode: trimmedCode,
    Password: newPassword,
  });
}
