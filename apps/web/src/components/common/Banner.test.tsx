import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Banner } from "./Banner";

describe("Banner", () => {
  it("renders error banner with alert role and assertive live region", () => {
    render(<Banner message="Network error occurred" variant="error" />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Network error occurred");
    expect(alert).toHaveAttribute("aria-live", "assertive");
  });

  it("renders non-error variants with status role and polite live region", () => {
    const { rerender } = render(<Banner message="Info notification" variant="info" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");

    rerender(<Banner message="Success notification" variant="success" />);
    expect(screen.getByRole("status")).toHaveTextContent("Success notification");
  });

  it("triggers onDismiss when close button is clicked", () => {
    const onDismiss = vi.fn();
    render(<Banner message="Dismissible warning" variant="warning" onDismiss={onDismiss} />);
    const closeBtn = screen.getByRole("button", { name: /dismiss/i });
    fireEvent.click(closeBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("returns null when message is empty", () => {
    const { container } = render(<Banner message={null} />);
    expect(container.firstChild).toBeNull();
  });
});
