import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeatureGrid } from "./FeatureGrid";

describe("FeatureGrid Component", () => {
  it("renders feature section heading and all 4 core value proposition cards", () => {
    render(<FeatureGrid />);

    expect(
      screen.getByRole("heading", { name: /built for speed, privacy & precision/i })
    ).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: /cloud-native speed/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /rekognition precision/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /zero storage bloat/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /multi-tenant security/i })).toBeInTheDocument();
  });
});
