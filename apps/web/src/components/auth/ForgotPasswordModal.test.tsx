import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ForgotPasswordModal } from "./ForgotPasswordModal";

describe("ForgotPasswordModal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <ForgotPasswordModal
        isOpen={false}
        onRequestCode={vi.fn()}
        onConfirmReset={vi.fn()}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders step 1 with email input and Send Reset Code button when isOpen is true", () => {
    render(
      <ForgotPasswordModal
        isOpen={true}
        initialEmail="user@example.com"
        onRequestCode={vi.fn()}
        onConfirmReset={vi.fn()}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /reset password/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/account email/i)).toHaveValue("user@example.com");

    const submitBtn = screen.getByRole("button", { name: /send reset code/i });
    expect(submitBtn).not.toBeDisabled();
  });

  it("transitions to step 2 after requesting reset code and enables reset after entering code and valid password", async () => {
    const requestCodeMock = vi.fn().mockResolvedValue("u***@e***.com");
    const confirmResetMock = vi.fn().mockResolvedValue(undefined);
    const successMock = vi.fn();

    render(
      <ForgotPasswordModal
        isOpen={true}
        initialEmail="user@example.com"
        onRequestCode={requestCodeMock}
        onConfirmReset={confirmResetMock}
        onClose={vi.fn()}
        onSuccess={successMock}
      />
    );

    const sendCodeBtn = screen.getByRole("button", { name: /send reset code/i });
    fireEvent.click(sendCodeBtn);

    await waitFor(() => {
      expect(requestCodeMock).toHaveBeenCalledWith("user@example.com");
      expect(screen.getByRole("heading", { name: /set new password/i })).toBeInTheDocument();
    });

    const codeInput = screen.getByLabelText(/verification code/i);
    const passwordInput = screen.getByLabelText(/^new password$/i, { selector: "input" });
    const resetBtn = screen.getByRole("button", { name: /reset password/i });

    // Initially disabled until 6 digits and 12+ chars password
    expect(resetBtn).toBeDisabled();

    fireEvent.change(codeInput, { target: { value: "654321" } });
    fireEvent.change(passwordInput, { target: { value: "NewPassword123!" } });

    expect(resetBtn).not.toBeDisabled();

    fireEvent.click(resetBtn);

    await waitFor(() => {
      expect(confirmResetMock).toHaveBeenCalledWith(
        "user@example.com",
        "654321",
        "NewPassword123!"
      );
      expect(successMock).toHaveBeenCalledWith("user@example.com");
    });
  });

  it("displays error message if onRequestCode fails", async () => {
    const requestCodeMock = vi.fn().mockRejectedValue(new Error("No account found"));

    render(
      <ForgotPasswordModal
        isOpen={true}
        initialEmail="unknown@example.com"
        onRequestCode={requestCodeMock}
        onConfirmReset={vi.fn()}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const sendCodeBtn = screen.getByRole("button", { name: /send reset code/i });
    fireEvent.click(sendCodeBtn);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("No account found");
    });
  });

  it("navigates back to step 1 when Change email is clicked", async () => {
    const requestCodeMock = vi.fn().mockResolvedValue("u***@e***.com");

    render(
      <ForgotPasswordModal
        isOpen={true}
        initialEmail="user@example.com"
        onRequestCode={requestCodeMock}
        onConfirmReset={vi.fn()}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /send reset code/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /set new password/i })).toBeInTheDocument();
    });

    const changeEmailBtn = screen.getByRole("button", { name: /change email/i });
    fireEvent.click(changeEmailBtn);

    expect(screen.getByRole("heading", { name: /reset password/i })).toBeInTheDocument();
  });

  it("triggers onClose when close button is clicked", () => {
    const closeMock = vi.fn();

    render(
      <ForgotPasswordModal
        isOpen={true}
        onRequestCode={vi.fn()}
        onConfirmReset={vi.fn()}
        onClose={closeMock}
        onSuccess={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /close dialog/i }));
    expect(closeMock).toHaveBeenCalled();
  });
});
