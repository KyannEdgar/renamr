import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HeroSection } from "./HeroSection";
import { AuthContext } from "../../contexts/AuthContext";
import { ThemeProvider } from "../../contexts/ThemeContext";
import type { AuthContextValue } from "../../types";

function renderHeroWithAuth(loginMock = vi.fn()) {
  const contextValue: AuthContextValue = {
    session: null,
    isLoading: false,
    error: null,
    login: loginMock,
    loginWithPassword: vi.fn(),
    registerWithPassword: vi.fn(),
    confirmSignUpCode: vi.fn(),
    resendConfirmation: vi.fn(),
    forgotPassword: vi.fn(),
    confirmForgotPassword: vi.fn(),
    logout: vi.fn(),
    refreshSession: vi.fn(),
    clearError: vi.fn(),
  };

  return render(
    <ThemeProvider>
      <AuthContext.Provider value={contextValue}>
        <HeroSection />
      </AuthContext.Provider>
    </ThemeProvider>
  );
}

describe("HeroSection Component", () => {
  it("renders batch visual headline, badge, stats strip, and zero backend jargon", () => {
    renderHeroWithAuth();

    expect(screen.getByText(/batch visual renaming/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /rename 100 photos at once/i
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /download everything in one zip/i
    );
    expect(screen.getByText("Photos per batch")).toBeInTheDocument();
    expect(screen.getByText("Scene accuracy")).toBeInTheDocument();
    expect(screen.getByText("ZIP archive export")).toBeInTheDocument();

    expect(screen.queryByText(/AWS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Rekognition/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cognito/i)).not.toBeInTheDocument();
  });

  it("renders primary CTAs and triggers Google login on click", () => {
    const loginMock = vi.fn();
    renderHeroWithAuth(loginMock);

    const startLink = screen.getByRole("link", { name: /start free workspace/i });
    expect(startLink).toHaveAttribute("href", "/auth?mode=signup");

    const demoLink = screen.getByRole("link", { name: /interactive studio/i });
    expect(demoLink).toHaveAttribute("href", "#playground");

    const googleBtn = screen.getByRole("button", { name: /google sign in/i });
    fireEvent.click(googleBtn);
    expect(loginMock).toHaveBeenCalledWith("Google");
  });

  it("renders interactive CardSwap sample switcher and updates active card on click", () => {
    renderHeroWithAuth();

    expect(screen.getByText("IMG_20261120_9482.JPG")).toBeInTheDocument();
    expect(screen.getByText("golden-retriever-yellow-flowers-grass.jpg")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /show travel shoot example/i }));
    expect(screen.getByText("DSC_0048_RAW.PNG")).toBeInTheDocument();
    expect(screen.getByText("mountain-summit-sunset-landscape.png")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /show product & workspace example/i }));
    expect(screen.getByText("Screenshot_20261118.PNG")).toBeInTheDocument();
    expect(screen.getByText("modern-web-dashboard-analytics.png")).toBeInTheDocument();
  });

  it("scrolls smoothly to Interactive Compare Studio without updating URL hash", () => {
    const scrollToMock = vi.fn();
    window.scrollTo = scrollToMock;
    const pushStateSpy = vi.spyOn(window.history, "pushState");

    const playgroundEl = document.createElement("div");
    playgroundEl.id = "playground";
    vi.spyOn(playgroundEl, "getBoundingClientRect").mockReturnValue({
      top: 600,
      left: 0,
      right: 0,
      bottom: 700,
      width: 100,
      height: 100,
      x: 0,
      y: 600,
      toJSON: () => {},
    });
    document.body.appendChild(playgroundEl);

    renderHeroWithAuth();

    const demoCta = screen.getByRole("link", { name: /interactive studio/i });
    fireEvent.click(demoCta);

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
});
