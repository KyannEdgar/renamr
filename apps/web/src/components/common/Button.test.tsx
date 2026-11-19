import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders button and handles click events", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click Me</Button>);

    const btn = screen.getByRole("button", { name: /click me/i });
    expect(btn.className).not.toContain("btn-primary");
    fireEvent.click(btn);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders primary button variant with custom classes", () => {
    render(<Button variant="primary" className="custom-class">Primary</Button>);
    const btn = screen.getByRole("button", { name: /primary/i });
    expect(btn.className).toContain("btn-primary");
    expect(btn.className).toContain("custom-class");
  });

  it("handles loading and disabled states", () => {
    render(<Button isLoading={true}>Action</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });
});
