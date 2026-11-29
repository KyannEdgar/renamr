import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

describe("DeleteConfirmModal Component", () => {
  it("does not render when isOpen is false", () => {
    render(
      <DeleteConfirmModal
        isOpen={false}
        filename="test-photo.jpg"
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders accessible dialog and filename when isOpen is true", () => {
    render(
      <DeleteConfirmModal
        isOpen={true}
        filename="golden-retriever.jpg"
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("heading", { name: /delete image/i })).toBeInTheDocument();
    expect(screen.getByText(/golden-retriever\.jpg/i)).toBeInTheDocument();
  });

  it("renders batch deletion copy and button when count > 1", () => {
    const onConfirmMock = vi.fn();
    render(
      <DeleteConfirmModal
        isOpen={true}
        filename=""
        count={4}
        onConfirm={onConfirmMock}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "Delete 4 Photos?" })).toBeInTheDocument();
    expect(screen.getByText("4 selected photos")).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: "Delete 4 Photos" });
    fireEvent.click(confirmBtn);
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  it("triggers onConfirm when Delete button is clicked", () => {
    const onConfirmMock = vi.fn();
    render(
      <DeleteConfirmModal
        isOpen={true}
        filename="photo.jpg"
        onConfirm={onConfirmMock}
        onClose={vi.fn()}
      />
    );

    const deleteBtn = screen.getByRole("button", { name: /delete image/i });
    fireEvent.click(deleteBtn);

    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  it("triggers onClose when Cancel button or Escape key is pressed", () => {
    const onCloseMock = vi.fn();
    render(
      <DeleteConfirmModal
        isOpen={true}
        filename="photo.jpg"
        onConfirm={vi.fn()}
        onClose={onCloseMock}
      />
    );

    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    fireEvent.click(cancelBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onCloseMock).toHaveBeenCalledTimes(2);
  });
});
