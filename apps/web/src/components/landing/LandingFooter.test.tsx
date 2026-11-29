import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingFooter } from "./LandingFooter";

describe("LandingFooter Component", () => {
  it("renders conversion CTA, branding, operational badge, GitHub link, and zero backend jargon", () => {
    render(<LandingFooter />);

    expect(
      screen.getByRole("heading", { name: /drop 100 photos\. download 1 clean zip\./i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open free workspace/i })).toHaveAttribute(
      "href",
      "/auth?mode=signup"
    );

    const brand = screen.getByTestId("landing-footer-brand");
    expect(brand).toBeInTheDocument();
    expect(brand).toHaveTextContent("Renamr.");
    expect(screen.getByText("Smart Visual Photo Naming")).toBeInTheDocument();
    expect(screen.getByText("All Systems Operational")).toBeInTheDocument();
    expect(screen.queryByText(/AWS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Rekognition/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      "https://github.com/KyannEdgar/renamr"
    );
  });
});
