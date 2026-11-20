import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
    expect(
      screen.getByRole("heading", {
        name: /transform raw filenames into descriptive assets in seconds/i,
      })
    ).toBeInTheDocument();

    // Before/After demonstration
    expect(screen.getByTestId("before-after-demo")).toBeInTheDocument();
    expect(screen.getByText("IMG_9482.jpg")).toBeInTheDocument();
    expect(screen.getByText("golden-retriever-playing-fetch.jpg")).toBeInTheDocument();

    // CTAs to /auth
    expect(screen.getByTestId("signin-cta")).toHaveAttribute("href", "/auth");
    expect(screen.getByRole("link", { name: /get started free/i })).toHaveAttribute(
      "href",
      "/auth"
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
    fireEvent.change(passwordInput, { target: { value: "Test1234!" } });

    expect(screen.getByText("Password Strength")).toBeInTheDocument();
    expect(screen.getByText(/Strong/i)).toBeInTheDocument();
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
      expect(screen.getByText("Processed Images (0)")).toBeInTheDocument();
      expect(screen.getByText("No images uploaded yet.")).toBeInTheDocument();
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
