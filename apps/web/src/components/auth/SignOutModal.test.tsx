import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SignOutModal } from "./SignOutModal";

describe("SignOutModal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <SignOutModal isOpen={false} onConfirm={vi.fn()} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders accessible dialog, warning message, and action buttons when isOpen is true", () => {
    render(<SignOutModal isOpen={true} onConfirm={vi.fn()} onClose={vi.fn()} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /sign out of renamr/i })).toBeInTheDocument();
    expect(
      screen.getByText(/are you sure you want to sign out\?/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^sign out$/i })).toBeInTheDocument();
  });

  it("invokes onConfirm when Sign Out button is clicked", () => {
    const confirmMock = vi.fn();
    render(<SignOutModal isOpen={true} onConfirm={confirmMock} onClose={vi.fn()} />);

    const confirmBtn = screen.getByRole("button", { name: /^sign out$/i });
    fireEvent.click(confirmBtn);

    expect(confirmMock).toHaveBeenCalledTimes(1);
  });

  it("invokes onClose when Cancel button or close icon is clicked", () => {
    const closeMock = vi.fn();
    render(<SignOutModal isOpen={true} onConfirm={vi.fn()} onClose={closeMock} />);

    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    fireEvent.click(cancelBtn);
    expect(closeMock).toHaveBeenCalledTimes(1);

    const closeBtn = screen.getByRole("button", { name: /close dialog/i });
    fireEvent.click(closeBtn);
    expect(closeMock).toHaveBeenCalledTimes(2);
  });

  it("closes when Escape key is pressed", () => {
    const closeMock = vi.fn();
    render(<SignOutModal isOpen={true} onConfirm={vi.fn()} onClose={closeMock} />);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(closeMock).toHaveBeenCalledTimes(1);
  });
});
