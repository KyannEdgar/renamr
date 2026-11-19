import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Dropzone } from "./Dropzone";

describe("Dropzone", () => {
  it("renders accessible button role and attributes", () => {
    const handleFiles = vi.fn();
    const { container } = render(
      <Dropzone onFilesSelected={handleFiles} isUploading={false} />
    );

    const dropzone = screen.getByRole("button");
    expect(dropzone).toHaveAttribute("tabindex", "0");
    expect(dropzone).toHaveAttribute("aria-disabled", "false");

    const hiddenInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement | null;
    expect(hiddenInput).not.toBeNull();
    expect(hiddenInput).toHaveAttribute("accept", "image/jpeg,image/png");
    expect(hiddenInput).toHaveAttribute("multiple");
  });

  it("handles drag and drop interactions with CSS class updates", () => {
    const handleFiles = vi.fn();
    render(<Dropzone onFilesSelected={handleFiles} isUploading={false} />);

    const dropzone = screen.getByRole("button");

    // Drag over adds .dragging class
    fireEvent.dragOver(dropzone);
    expect(dropzone.className).toContain("dragging");

    // Drag leave removes .dragging class
    fireEvent.dragLeave(dropzone);
    expect(dropzone.className).not.toContain("dragging");

    // Drop file invokes onFilesSelected
    const testFile = new File(["test-content"], "test.png", { type: "image/png" });
    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [testFile],
      },
    });

    expect(dropzone.className).not.toContain("dragging");
    expect(handleFiles).toHaveBeenCalledTimes(1);
  });

  it("triggers file chooser dialog via keyboard Enter and Space keys", () => {
    const handleFiles = vi.fn();
    render(<Dropzone onFilesSelected={handleFiles} isUploading={false} />);

    const dropzone = screen.getByRole("button");
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, "click");

    // Enter key triggers click
    fireEvent.keyDown(dropzone, { key: "Enter" });
    expect(clickSpy).toHaveBeenCalledTimes(1);

    // Space key triggers click and prevents default scroll
    fireEvent.keyDown(dropzone, { key: " " });
    expect(clickSpy).toHaveBeenCalledTimes(2);

    // Tab key should NOT trigger click
    fireEvent.keyDown(dropzone, { key: "Tab" });
    expect(clickSpy).toHaveBeenCalledTimes(2);

    clickSpy.mockRestore();
  });

  it("triggers onFilesSelected when hidden file input change occurs", () => {
    const handleFiles = vi.fn();
    const { container } = render(
      <Dropzone onFilesSelected={handleFiles} isUploading={false} />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const testFile = new File(["bytes"], "upload.jpg", { type: "image/jpeg" });

    fireEvent.change(input, {
      target: { files: [testFile] },
    });

    expect(handleFiles).toHaveBeenCalledTimes(1);
  });

  it("disables user interactions and displays uploading message during upload", () => {
    const handleFiles = vi.fn();
    render(<Dropzone onFilesSelected={handleFiles} isUploading={true} />);

    const dropzone = screen.getByRole("button");
    expect(screen.getByText("Uploading directly to S3...")).toBeInTheDocument();
    expect(dropzone).toHaveAttribute("aria-disabled", "true");

    const clickSpy = vi.spyOn(HTMLInputElement.prototype, "click");

    // Clicking while uploading should not open file dialog
    fireEvent.click(dropzone);
    expect(clickSpy).not.toHaveBeenCalled();

    // Key presses should not open file dialog
    fireEvent.keyDown(dropzone, { key: "Enter" });
    expect(clickSpy).not.toHaveBeenCalled();

    clickSpy.mockRestore();
  });
});
