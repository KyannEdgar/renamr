import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Dropzone } from "./Dropzone";

describe("Dropzone", () => {
  it("renders accessible button role and attributes without backend jargon", () => {
    const handleFiles = vi.fn();
    const { container } = render(
      <Dropzone onFilesSelected={handleFiles} isUploading={false} />
    );

    const dropzone = screen.getByRole("button");
    expect(dropzone).toHaveAttribute("tabindex", "0");
    expect(dropzone).toHaveAttribute("aria-disabled", "false");
    expect(screen.getByText(/upload 1 or 100\+ at once/i)).toBeInTheDocument();
    expect(screen.queryByText(/AWS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\bS3\b/)).not.toBeInTheDocument();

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

    fireEvent.dragOver(dropzone);
    expect(dropzone.className).toContain("dragging");
    expect(screen.getByText("Release to start auto-renaming")).toBeInTheDocument();

    fireEvent.dragLeave(dropzone);
    expect(dropzone.className).not.toContain("dragging");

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

    fireEvent.keyDown(dropzone, { key: "Enter" });
    expect(clickSpy).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(dropzone, { key: " " });
    expect(clickSpy).toHaveBeenCalledTimes(2);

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

  it("disables user interactions and displays friendly uploading message during single and batch uploads", () => {
    const handleFiles = vi.fn();
    const { rerender } = render(
      <Dropzone onFilesSelected={handleFiles} isUploading={true} />
    );

    const dropzone = screen.getByRole("button");
    expect(screen.getByText("Uploading your photos...")).toBeInTheDocument();
    expect(dropzone).toHaveAttribute("aria-disabled", "true");

    const clickSpy = vi.spyOn(HTMLInputElement.prototype, "click");
    fireEvent.click(dropzone);
    expect(clickSpy).not.toHaveBeenCalled();
    fireEvent.keyDown(dropzone, { key: "Enter" });
    expect(clickSpy).not.toHaveBeenCalled();
    clickSpy.mockRestore();

    rerender(
      <Dropzone
        onFilesSelected={handleFiles}
        isUploading={true}
        progress={{ completed: 2, total: 5, currentFile: "beach.jpg" }}
      />
    );
    expect(screen.getByText("Uploading photos (2 of 5)...")).toBeInTheDocument();
    expect(screen.getByText("Uploading: beach.jpg")).toBeInTheDocument();
  });
});
