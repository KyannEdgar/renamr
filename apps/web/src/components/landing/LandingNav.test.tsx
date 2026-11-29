import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LandingNav } from "./LandingNav";
import { AuthContext } from "../../contexts/AuthContext";
import { ThemeProvider } from "../../contexts/ThemeContext";
import type { AuthContextValue } from "../../types";

function renderWithAuth(contextValue: Partial<AuthContextValue> = {}) {
  const defaultValue: AuthContextValue = {
    session: null,
    isLoading: false,
    error: null,
    login: vi.fn(),
    loginWithPassword: vi.fn(),
    registerWithPassword: vi.fn(),
    confirmSignUpCode: vi.fn(),
    resendConfirmation: vi.fn(),
    forgotPassword: vi.fn(),
    confirmForgotPassword: vi.fn(),
    logout: vi.fn(),
    refreshSession: vi.fn(),
    clearError: vi.fn(),
    ...contextValue,
  };

  return render(
    <ThemeProvider>
      <AuthContext.Provider value={defaultValue}>
        <LandingNav />
      </AuthContext.Provider>
    </ThemeProvider>
  );
}

describe("LandingNav Component", () => {
  it("renders brand logo with home link", () => {
    renderWithAuth();

    const brand = screen.getByTestId("landing-brand");
    expect(brand).toBeInTheDocument();
    expect(brand).toHaveAttribute("href", "/");
    expect(brand).toHaveTextContent("Renamr.");
  });

  it("renders updated anchor links for Compare Studio, Showcase, and Workflow", () => {
    renderWithAuth();

    expect(screen.getByRole("link", { name: /compare studio/i })).toHaveAttribute(
      "href",
      "#playground"
    );
    expect(screen.getByRole("link", { name: /showcase/i })).toHaveAttribute("href", "#features");
    expect(screen.getByRole("link", { name: /workflow/i })).toHaveAttribute(
      "href",
      "#how-it-works"
    );
  });

  it("renders 'Sign Up' CTA and 'Log In' link leading to /auth?mode=... when unauthenticated", () => {
    renderWithAuth({ session: null });

    const signupCta = screen.getByTestId("signup-cta");
    expect(signupCta).toBeInTheDocument();
    expect(signupCta).toHaveAttribute("href", "/auth?mode=signup");
    expect(signupCta).toHaveTextContent("Sign Up");

    const loginLink = screen.getByRole("link", { name: /log in/i });
    expect(loginLink).toBeInTheDocument();
    expect(loginLink).toHaveAttribute("href", "/auth?mode=signin");
    expect(screen.queryByTestId("dashboard-cta")).not.toBeInTheDocument();
  });

  it("renders 'Dashboard' CTA leading to /dashboard when authenticated", () => {
    renderWithAuth({
      session: {
        idToken: "mock.jwt.token",
        email: "user@example.com",
        expiresAt: Date.now() + 3600_000,
      },
    });

    const dashboardCta = screen.getByTestId("dashboard-cta");
    expect(dashboardCta).toBeInTheDocument();
    expect(dashboardCta).toHaveAttribute("href", "/dashboard");
    expect(screen.queryByTestId("signup-cta")).not.toBeInTheDocument();
  });

  it("scrolls smoothly to section when in-page navigation link is clicked without modifying URL hash", () => {
    const scrollToMock = vi.fn();
    window.scrollTo = scrollToMock;
    const pushStateSpy = vi.spyOn(window.history, "pushState");

    const playgroundEl = document.createElement("div");
    playgroundEl.id = "playground";
    vi.spyOn(playgroundEl, "getBoundingClientRect").mockReturnValue({
      top: 500,
      left: 0,
      right: 0,
      bottom: 600,
      width: 100,
      height: 100,
      x: 0,
      y: 500,
      toJSON: () => {},
    });
    document.body.appendChild(playgroundEl);

    renderWithAuth();

    const demoLink = screen.getByRole("link", { name: /compare studio/i });
    fireEvent.click(demoLink);

    expect(scrollToMock).toHaveBeenCalledWith(
      expect.objectContaining({
        behavior: "smooth",
      })
    );
    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("");

    document.body.removeChild(playgroundEl);
    pushStateSpy.mockRestore();
  });

  it("toggles mobile drawer menu open and closed", () => {
    renderWithAuth();

    const openBtn = screen.getByRole("button", { name: /open menu/i });
    expect(openBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(openBtn);
    expect(screen.getByRole("button", { name: /close menu/i })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(screen.getAllByRole("link", { name: /compare studio/i }).length).toBe(2);
  });
});
