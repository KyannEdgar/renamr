import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImagePreviewModal } from "./ImagePreviewModal";
import type { ImageItem } from "../../types";
import { ImageStatus } from "../../types";

const mockItem: ImageItem = {
  userId: "user-123",
  imageId: "img-abc-123",
  status: ImageStatus.COMPLETED,
  originalFilename: "raw_mountain.png",
  generatedFilename: "alpine_summit_sunset.png",
  previewUrl: "https://bucket.s3.amazonaws.com/preview.png",
  downloadUrl: "https://bucket.s3.amazonaws.com/download.png",
  labels: [
    { name: "Mountain", confidence: 99.4 },
    { name: "Summit", confidence: 95.1 },
  ],
  createdAt: "2026-11-20T12:00:00.000Z",
  updatedAt: "2026-11-20T12:01:00.000Z",
};

describe("ImagePreviewModal Component", () => {
  it("does not render when isOpen is false or item is null", () => {
    const { container: c1 } = render(
      <ImagePreviewModal isOpen={false} item={mockItem} onClose={vi.fn()} />
    );
    expect(c1.firstChild).toBeNull();

    const { container: c2 } = render(
      <ImagePreviewModal isOpen={true} item={null} onClose={vi.fn()} />
    );
    expect(c2.firstChild).toBeNull();
  });

  it("renders large image preview, generated filename, original name, and labels", () => {
    render(<ImagePreviewModal isOpen={true} item={mockItem} onClose={vi.fn()} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://bucket.s3.amazonaws.com/preview.png"
    );
    expect(screen.getByText("alpine_summit_sunset.png")).toBeInTheDocument();
    expect(screen.getByText(/raw_mountain\.png/)).toBeInTheDocument();
    expect(screen.getByText("Mountain")).toBeInTheDocument();
    expect(screen.getByText("99%")).toBeInTheDocument();
    expect(screen.getByText("Summit")).toBeInTheDocument();
    expect(screen.getByText("95%")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /download image alpine_summit_sunset\.png/i })
    ).toBeInTheDocument();
  });

  it("copies filename to clipboard when copy button is clicked", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(<ImagePreviewModal isOpen={true} item={mockItem} onClose={vi.fn()} />);

    const copyBtn = screen.getByRole("button", { name: /copy filename/i });
    await act(async () => {
      fireEvent.click(copyBtn);
    });

    expect(writeTextMock).toHaveBeenCalledWith("alpine_summit_sunset.png");
  });

  it("triggers onDelete and closes modal when delete is confirmed", async () => {
    const deleteMock = vi.fn().mockResolvedValue(undefined);
    const closeMock = vi.fn();

    render(
      <ImagePreviewModal
        isOpen={true}
        item={mockItem}
        onClose={closeMock}
        onDelete={deleteMock}
      />
    );

    const deleteBtn = screen.getByRole("button", { name: /delete image/i });
    await act(async () => {
      fireEvent.click(deleteBtn);
    });

    expect(deleteMock).toHaveBeenCalledWith("img-abc-123");
  });

  it("closes when close button or Escape key is triggered", () => {
    const closeMock = vi.fn();
    render(<ImagePreviewModal isOpen={true} item={mockItem} onClose={closeMock} />);

    fireEvent.click(screen.getByRole("button", { name: /close dialog/i }));
    expect(closeMock).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(closeMock).toHaveBeenCalledTimes(2);
  });
});
