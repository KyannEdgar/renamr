import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingFooter } from "./LandingFooter";

describe("LandingFooter Component", () => {
  it("renders branding, stack badges, and copyright statement", () => {
    render(<LandingFooter />);

    const brand = screen.getByTestId("landing-footer-brand");
    expect(brand).toBeInTheDocument();
    expect(brand).toHaveTextContent("Renamr.");
    expect(screen.getByText("AWS Serverless Image Auto-Renamer")).toBeInTheDocument();
    expect(screen.getByText(/AWS Lambda/i)).toBeInTheDocument();
    expect(screen.getByText(/Amazon Rekognition/i)).toBeInTheDocument();
    expect(screen.getByText(/All rights reserved/i)).toBeInTheDocument();
    expect(screen.getByText("AWS ap-southeast-1 (Singapore) Operational")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      "https://github.com/KyannEdgar/renamr"
    );
  });
});
