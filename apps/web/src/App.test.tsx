import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { SESSION_KEY } from "./services/auth";

describe("App Router & Route Orchestration", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ items: [] }),
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("renders Landing Page on public root route ('/')", () => {
    render(<App initialPath="/" />);

    // Brand and Hero
    expect(screen.getByTestId("landing-brand")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /rename 100 photos at once/i
    );

    // Before/After Compare Studio
    expect(screen.getByTestId("before-after-demo")).toBeInTheDocument();
    expect(screen.getAllByText("IMG_20261120_9482.JPG").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText("golden-retriever-yellow-flowers-grass.jpg").length
    ).toBeGreaterThanOrEqual(1);

    // CTAs to /auth
    expect(screen.getByTestId("signup-cta")).toHaveAttribute("href", "/auth?mode=signup");
    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute("href", "/auth?mode=signin");
    expect(screen.getByRole("link", { name: /start free workspace/i })).toHaveAttribute(
      "href",
      "/auth?mode=signup"
    );
  });

  it("renders Authentication Page on '/auth'", () => {
    render(<App initialPath="/auth" />);

    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /create account/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /continue with google/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in with email/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute("href", "/");

    // Dropzone and gallery should not be present
    expect(screen.queryByRole("button", { name: /drop.*images/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/processed images/i)).not.toBeInTheDocument();
  });

  it("initializes to Create Account tab when mode=signup query param is present", () => {
    render(<App initialPath="/auth?mode=signup" />);

    expect(screen.getByRole("heading", { name: /create account/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^create account$/i })
    ).toBeInTheDocument();
  });

  it("initializes to Sign In tab when mode=signin query param is present or omitted", () => {
    render(<App initialPath="/auth?mode=signin" />);

    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in with email/i })
    ).toBeInTheDocument();
  });

  it("redirects unauthenticated visitors from protected '/dashboard' to '/auth'", async () => {
    render(<App initialPath="/dashboard" />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    });
  });

  it("initiates OAuth redirect when Continue with Google is clicked", async () => {
    render(<App initialPath="/auth" />);

    const assignSpy = vi.spyOn(window.location, "assign");

    const googleButton = screen.getByRole("button", { name: /continue with google/i });
    fireEvent.click(googleButton);

    await waitFor(() => {
      expect(assignSpy).toHaveBeenCalled();
      const redirectUrl = assignSpy.mock.calls[0]![0];
      expect(redirectUrl).toContain("identity_provider=Google");
      expect(redirectUrl).toContain("response_type=code");
    });

    assignSpy.mockRestore();
  });

  it("switches tabs between Sign In and Create Account on AuthPage", async () => {
    render(<App initialPath="/auth" />);

    const signUpTab = screen.getByRole("tab", { name: /create account/i });
    fireEvent.click(signUpTab);

    expect(screen.getByRole("heading", { name: /create account/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^create account$/i })
    ).toBeInTheDocument();

    const passwordInput = screen.getByLabelText(/^password$/i);
    fireEvent.change(passwordInput, { target: { value: "TestPass1234!" } });

    expect(screen.getByText("Password Strength")).toBeInTheDocument();
    expect(screen.getByText(/Strong/i)).toBeInTheDocument();
  });

  it("handles account creation flow requiring verification code and transitions to dashboard upon confirmation", async () => {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(
      JSON.stringify({
        email: "newuser@example.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        sub: "user-new-456",
      })
    );
    const mockIdToken = `${header}.${payload}.mock-signature`;

    globalThis.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      const target = (init?.headers as Record<string, string>)?.[
        "X-Amz-Target"
      ];
      if (typeof url === "string" && url.includes("cognito-idp")) {
        if (target?.includes("SignUp")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              UserConfirmed: false,
              UserSub: "user-new-456",
              CodeDeliveryDetails: {
                Destination: "n***@e***.com",
                DeliveryMedium: "EMAIL",
              },
            }),
          };
        }
        if (target?.includes("ConfirmSignUp")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({}),
          };
        }
        if (target?.includes("InitiateAuth")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              AuthenticationResult: {
                IdToken: mockIdToken,
                AccessToken: "mock-access-token",
                RefreshToken: "mock-refresh-token",
                ExpiresIn: 3600,
              },
            }),
          };
        }
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      };
    });

    render(<App initialPath="/auth" />);

    // Switch to Create Account tab
    const signUpTab = screen.getByRole("tab", { name: /create account/i });
    fireEvent.click(signUpTab);

    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const submitButton = screen.getByRole("button", { name: /^create account$/i });

    fireEvent.change(emailInput, { target: { value: "newuser@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "StrongPass123!" } });
    fireEvent.click(submitButton);

    // Verification modal should appear
    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText(/confirm email/i)).toBeInTheDocument();
      expect(screen.getByText("newuser@example.com")).toBeInTheDocument();
    });

    // Enter verification code and submit
    const codeInput = screen.getByLabelText(/verification code/i);
    const verifyButton = screen.getByRole("button", { name: /verify & continue/i });

    fireEvent.change(codeInput, { target: { value: "123456" } });
    fireEvent.click(verifyButton);

    // Transitions to dashboard and session is saved
    await waitFor(() => {
      expect(sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
      expect(screen.getByText("newuser@example.com")).toBeInTheDocument();
    });
  });

  it("opens forgot password modal, sends reset code, confirms new password, and shows success message on sign in card", async () => {
    globalThis.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      const target = (init?.headers as Record<string, string>)?.[
        "X-Amz-Target"
      ];
      if (typeof url === "string" && url.includes("cognito-idp")) {
        if (target?.includes("ForgotPassword")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              CodeDeliveryDetails: {
                Destination: "r***@e***.com",
                DeliveryMedium: "EMAIL",
              },
            }),
          };
        }
        if (target?.includes("ConfirmForgotPassword")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({}),
          };
        }
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      };
    });

    render(<App initialPath="/auth" />);

    // Click Forgot password? link
    const forgotBtn = screen.getByRole("button", { name: /forgot password\?/i });
    fireEvent.click(forgotBtn);

    // Modal should be open
    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /reset password/i })).toBeInTheDocument();
    });

    // Enter email and send code
    const emailInput = screen.getByLabelText(/account email/i);
    fireEvent.change(emailInput, { target: { value: "reset@example.com" } });

    const sendCodeBtn = screen.getByRole("button", { name: /send reset code/i });
    fireEvent.click(sendCodeBtn);

    // Step 2: Set New Password
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /set new password/i })).toBeInTheDocument();
    });

    const codeInput = screen.getByLabelText(/verification code/i);
    const newPasswordInput = screen.getByLabelText(/^new password$/i, { selector: "input" });
    const resetBtn = screen.getByRole("button", { name: /reset password/i });

    fireEvent.change(codeInput, { target: { value: "654321" } });
    fireEvent.change(newPasswordInput, { target: { value: "NewSecurePass123!" } });

    fireEvent.click(resetBtn);

    // Modal closes and success banner appears on Sign In card
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(
        screen.getByText(/password reset successfully! please sign in with your new password\./i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toHaveValue("reset@example.com");
    });
  });

  it("submits email/password login and transitions to dashboard", async () => {
    // Valid JWT with 1 hour expiration
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(
      JSON.stringify({
        email: "developer@example.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        sub: "user-123",
      })
    );
    const mockIdToken = `${header}.${payload}.mock-signature`;

    globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (typeof url === "string" && url.includes("cognito-idp")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            AuthenticationResult: {
              IdToken: mockIdToken,
              AccessToken: "mock-access-token",
              RefreshToken: "mock-refresh-token",
              ExpiresIn: 3600,
            },
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      };
    });

    render(<App initialPath="/auth" />);

    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const submitButton = screen.getByRole("button", { name: /sign in with email/i });

    fireEvent.change(emailInput, { target: { value: "developer@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "Password123!" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
      expect(screen.getByText("developer@example.com")).toBeInTheDocument();
    });
  });

  it("renders authenticated shell on '/dashboard' when session exists", async () => {
    const mockSession = {
      idToken: "mock.jwt.token",
      email: "developer@example.com",
      expiresAt: Date.now() + 3600_000,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(mockSession));

    render(<App initialPath="/dashboard" />);

    expect(screen.getByText("developer@example.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /drop.*images/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Your Photos (0)")).toBeInTheDocument();
      expect(screen.getByText("No photos uploaded yet")).toBeInTheDocument();
    });
  });

  it("filters images on dashboard using search and status controls", async () => {
    const mockSession = {
      idToken: "mock.jwt.token",
      email: "developer@example.com",
      expiresAt: Date.now() + 3600_000,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(mockSession));

    globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (typeof url === "string" && url.includes("/images")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [
              {
                userId: "user-1",
                imageId: "img-1",
                status: "COMPLETED",
                originalFilename: "raw_puppy.jpg",
                generatedFilename: "golden-retriever-park.jpg",
                labels: [{ name: "Dog", confidence: 99.2 }],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
              {
                userId: "user-1",
                imageId: "img-2",
                status: "COMPLETED",
                originalFilename: "raw_mountain.png",
                generatedFilename: "mountain-summit-sunset.png",
                labels: [{ name: "Mountain", confidence: 98.7 }],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      };
    });

    render(<App initialPath="/dashboard" />);

    // Wait for images to load
    await waitFor(() => {
      expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
      expect(screen.getByText("mountain-summit-sunset.png")).toBeInTheDocument();
    });

    // Search for puppy / dog
    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "golden" } });

    expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
    expect(screen.queryByText("mountain-summit-sunset.png")).not.toBeInTheDocument();

    // Clear search
    fireEvent.change(searchInput, { target: { value: "" } });
    expect(screen.getByText("mountain-summit-sunset.png")).toBeInTheDocument();
  });

  it("executes sign out and transitions back to unauthenticated view", async () => {
    const mockSession = {
      idToken: "mock.jwt.token",
      email: "user@example.com",
      expiresAt: Date.now() + 3600_000,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(mockSession));

    render(<App initialPath="/dashboard" />);

    const signOutBtn = screen.getByRole("button", { name: /sign out/i });
    fireEvent.click(signOutBtn);

    // Confirmation modal appears before signing out
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /sign out of renamr/i })).toBeInTheDocument();

    // Confirm sign out in modal
    const dialog = screen.getByRole("dialog");
    const confirmBtn = within(dialog).getByRole("button", { name: /^sign out$/i });
    fireEvent.click(confirmBtn);

    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
    await waitFor(() => {
      // Upon sign out from dashboard, ProtectedRoute redirects to /auth
      expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    });
  });

  it("toggles light and dark themes and updates document data-theme and localStorage", () => {
    render(<App initialPath="/" />);

    const themeToggleBtn = screen.getByRole("button", { name: /switch to/i });
    const initialTheme = document.documentElement.getAttribute("data-theme");

    fireEvent.click(themeToggleBtn);

    const nextTheme = document.documentElement.getAttribute("data-theme");
    expect(nextTheme).not.toBe(initialTheme);
    expect(localStorage.getItem("theme")).toBe(nextTheme);
  });
});
