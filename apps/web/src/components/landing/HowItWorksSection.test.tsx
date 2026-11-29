import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorksSection } from "./HowItWorksSection";

describe("HowItWorksSection Component", () => {
  it("renders Magic Bento showcase tiles without backend jargon", { timeout: 15000 }, () => {
    render(<HowItWorksSection />);

    expect(
      screen.getByText("Designed to Save Hours, Not Just Rename One File.")
    ).toBeInTheDocument();
    expect(screen.getByText("Select 100 Photos. Export 1 Clean ZIP.")).toBeInTheDocument();
    expect(screen.getByText("Instant Finder & Search Clarity")).toBeInTheDocument();

    // Ensure no internal AWS service names leak to users
    expect(screen.queryByText(/AWS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Rekognition/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cognito/i)).not.toBeInTheDocument();
  });

  it("switches interactive Dock workflow steps and audience modes", { timeout: 15000 }, () => {
    render(<HowItWorksSection />);

    expect(screen.getByText("1. Drop Any Batch")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "2. Automatic Clarity" }));
    expect(screen.getByText("2. Automatic Clarity")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "3. Smart Multi-Select" }));
    expect(screen.getByText("3. Smart Multi-Select")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "4. One-Click ZIP Export" }));
    expect(screen.getByText("4. One-Click ZIP Export")).toBeInTheDocument();

    expect(
      screen.getByText("Sort vacation albums & camera rolls in two clicks.")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /creators & teams/i }));
    expect(
      screen.getByText("Consistent web-ready file naming for shoots & catalogs.")
    ).toBeInTheDocument();
  });
});
