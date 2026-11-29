import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeatureGrid } from "./FeatureGrid";

describe("FeatureGrid Component", () => {
  it("renders Magic Bento showcase heading and all 4 key tiles", () => {
    render(<FeatureGrid />);

    expect(
      screen.getByRole("heading", {
        name: /designed to save hours, not just rename one file\./i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /select 100 photos\. export 1 clean zip\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /instant finder & search clarity/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1. Drop Any Batch" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /sort vacation albums & camera rolls in two clicks\./i,
      })
    ).toBeInTheDocument();
  });
});
