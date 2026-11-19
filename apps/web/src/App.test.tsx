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

  it("initiates OAuth redirect on login button clicks in AuthPage", async () => {
    render(<App initialPath="/auth" />);

    const assignSpy = vi.spyOn(window.location, "assign");

    // Click Continue with Google
    const googleButton = screen.getByRole("button", { name: /continue with google/i });
    fireEvent.click(googleButton);

    await waitFor(() => {
      expect(assignSpy).toHaveBeenCalled();
      const redirectUrl = assignSpy.mock.calls[0]![0];
      expect(redirectUrl).toContain("identity_provider=Google");
      expect(redirectUrl).toContain("response_type=code");
    });

    assignSpy.mockClear();

    // Click Sign in with Email
    const emailButton = screen.getByRole("button", { name: /sign in with email/i });
    fireEvent.click(emailButton);

    await waitFor(() => {
      expect(assignSpy).toHaveBeenCalled();
      const redirectUrl = assignSpy.mock.calls[0]![0];
      expect(redirectUrl).not.toContain("identity_provider=Google");
      expect(redirectUrl).toContain("response_type=code");
    });

    assignSpy.mockRestore();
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
