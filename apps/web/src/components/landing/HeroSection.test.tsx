import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HeroSection } from "./HeroSection";
import { AuthContext } from "../../contexts/AuthContext";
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
    <AuthContext.Provider value={contextValue}>
      <HeroSection />
    </AuthContext.Provider>
  );
}

describe("HeroSection Component", () => {
  it("renders headline, badge, and value proposition", () => {
    renderHeroWithAuth();

    expect(screen.getByText("Cloud-Native AWS Rekognition Engine")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /transform raw filenames into descriptive assets in seconds/i,
      })
    ).toBeInTheDocument();
  });

  it("renders CTAs and triggers Google login on click", () => {
    const loginMock = vi.fn();
    renderHeroWithAuth(loginMock);

    const getStartedLink = screen.getByRole("link", { name: /get started free/i });
    expect(getStartedLink).toHaveAttribute("href", "/auth");

    const livePlaygroundLink = screen.getByRole("link", { name: /try live playground/i });
    expect(livePlaygroundLink).toHaveAttribute("href", "#playground");

    const googleBtn = screen.getByRole("button", { name: /continue with google/i });
    fireEvent.click(googleBtn);
    expect(loginMock).toHaveBeenCalledWith("Google");
  });

  it("renders flanking liquid glass metric cards and scroll prompt", () => {
    renderHeroWithAuth();

    expect(screen.getByText("Detection Engine")).toBeInTheDocument();
    expect(screen.getByText("99.4% Confidence")).toBeInTheDocument();
    expect(screen.getByText("Processing Speed")).toBeInTheDocument();
    expect(screen.getByText("120ms Latency")).toBeInTheDocument();
    expect(screen.getByText(/scroll to experience/i)).toBeInTheDocument();
  });

  it("scrolls smoothly to section when in-page CTA or scroll prompt is clicked without updating URL hash", () => {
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

    const playgroundCta = screen.getByRole("link", { name: /try live playground/i });
    fireEvent.click(playgroundCta);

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
