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

  it("renders Before/After demonstration card with sample filenames and detected labels", () => {
    renderHeroWithAuth();

    const demoCard = screen.getByTestId("before-after-demo");
    expect(demoCard).toBeInTheDocument();

    expect(screen.getByText("IMG_9482.jpg")).toBeInTheDocument();
    expect(screen.getByText("golden-retriever-playing-fetch.jpg")).toBeInTheDocument();
    expect(screen.getByText("DSC_0021.png")).toBeInTheDocument();

    // Default sample (sample-1) displays its detected labels
    expect(screen.getByText("Detected Labels:")).toBeInTheDocument();
    expect(screen.getByText(/Golden Retriever/i)).toBeInTheDocument();

    // Click sample-2
    const mountainRow = screen.getByText("mountain-summit-sunset-landscape.png");
    fireEvent.click(mountainRow);

    expect(screen.getByText("Mountain")).toBeInTheDocument();
    expect(screen.getByText("Summit")).toBeInTheDocument();
  });
});
