import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VerificationModal } from "./VerificationModal";

describe("VerificationModal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <VerificationModal
        isOpen={false}
        email="test@example.com"
        onConfirm={vi.fn()}
        onResend={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders email, input, and submit button when isOpen is true", () => {
    render(
      <VerificationModal
        isOpen={true}
        email="developer@example.com"
        onConfirm={vi.fn()}
        onResend={vi.fn()}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("developer@example.com")).toBeInTheDocument();
    expect(screen.getByLabelText(/verification code/i)).toBeInTheDocument();

    const submitBtn = screen.getByRole("button", { name: /verify & continue/i });
    expect(submitBtn).toBeDisabled();
  });

  it("enables submit button and calls onConfirm when 6-digit code is submitted", async () => {
    const confirmSpy = vi.fn().mockResolvedValue(undefined);

    render(
      <VerificationModal
        isOpen={true}
        email="developer@example.com"
        onConfirm={confirmSpy}
        onResend={vi.fn()}
        onClose={vi.fn()}
      />
    );

    const input = screen.getByLabelText(/verification code/i);
    fireEvent.change(input, { target: { value: "123456" } });

    const submitBtn = screen.getByRole("button", { name: /verify & continue/i });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalledWith("123456");
    });
  });

  it("triggers onClose when close button is clicked", () => {
    const closeSpy = vi.fn();

    render(
      <VerificationModal
        isOpen={true}
        email="developer@example.com"
        onConfirm={vi.fn()}
        onResend={vi.fn()}
        onClose={closeSpy}
      />
    );

    const closeBtn = screen.getByRole("button", { name: /close dialog/i });
    fireEvent.click(closeBtn);

    expect(closeSpy).toHaveBeenCalled();
  });
});
