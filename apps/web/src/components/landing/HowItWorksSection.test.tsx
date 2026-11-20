import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorksSection } from "./HowItWorksSection";

describe("HowItWorksSection Component", () => {
  it("renders heading and all pipeline stages", () => {
    render(<HowItWorksSection />);

    expect(
      screen.getByRole("heading", { name: /built for speed, privacy & precision/i })
    ).toBeInTheDocument();

    expect(screen.getByText(/direct-to-s3 ingestion/i)).toBeInTheDocument();
    expect(screen.getByText(/rekognition neural tagging/i)).toBeInTheDocument();
    expect(screen.getByText(/instant semantic delivery/i)).toBeInTheDocument();
    expect(screen.getByText(/tenant-isolated aws core/i)).toBeInTheDocument();

    expect(screen.getByText("01 / INGESTION")).toBeInTheDocument();
    expect(screen.getByText("02 / ANALYSIS")).toBeInTheDocument();
    expect(screen.getByText("03 / SYNTHESIS")).toBeInTheDocument();
  });
});
