import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageCard } from "./ImageCard";
import type { ImageItem } from "../../types";
import { ImageStatus } from "../../types";

describe("ImageCard", () => {
  it("renders completed image details, original filename, and status badge", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-001",
      status: ImageStatus.COMPLETED,
      originalFilename: "raw_upload.jpg",
      generatedFilename: "dog_golden_retriever.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    expect(screen.getByText("dog_golden_retriever.jpg")).toBeInTheDocument();
    expect(screen.getByText(/from raw_upload.jpg/)).toBeInTheDocument();

    const badge = screen.getByRole("status");
    expect(badge).toHaveTextContent("COMPLETED");
    expect(badge.className).toContain("status-COMPLETED");
  });

  it("renders detected labels with formatted confidence percentages", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-002",
      status: ImageStatus.COMPLETED,
      originalFilename: "dog.jpg",
      labels: [
        { name: "Dog", confidence: 99.2 },
        { name: "Pet", confidence: 85.0 },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    expect(screen.getByText("Dog 99%")).toBeInTheDocument();
    expect(screen.getByText("Pet 85%")).toBeInTheDocument();
  });

  it("renders preview image and falls back to expired preview state on error", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-003",
      status: ImageStatus.COMPLETED,
      originalFilename: "view.png",
      previewUrl: "https://bucket.s3.amazonaws.com/preview.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "https://bucket.s3.amazonaws.com/preview.jpg");

    // Simulate image error (e.g. S3 presigned URL expiration)
    fireEvent.error(img);

    expect(screen.getByText("Preview Expired")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders secure download link with target _blank, noopener, and download attribute", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-004",
      status: ImageStatus.COMPLETED,
      originalFilename: "download.jpg",
      generatedFilename: "sunset_beach.jpg",
      downloadUrl: "https://bucket.s3.amazonaws.com/download.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    const downloadLink = screen.getByRole("link", { name: /download/i });
    expect(downloadLink).toHaveAttribute(
      "href",
      "https://bucket.s3.amazonaws.com/download.jpg"
    );
    expect(downloadLink).toHaveAttribute("target", "_blank");
    expect(downloadLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(downloadLink).toHaveAttribute("download", "sunset_beach.jpg");
  });

  it("renders analyzing placeholder during PROCESSING state without download link", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-005",
      status: ImageStatus.PROCESSING,
      originalFilename: "processing.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    expect(screen.getByText("PROCESSING")).toBeInTheDocument();
    expect(screen.getByText("Analyzing...")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders failure indicator and errorReason when status is FAILED", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-006",
      status: ImageStatus.FAILED,
      originalFilename: "corrupt.png",
      errorReason: "Invalid image format: corrupt PNG magic bytes",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    expect(screen.getByText("FAILED")).toBeInTheDocument();
    expect(
      screen.getByText("Invalid image format: corrupt PNG magic bytes")
    ).toBeInTheDocument();
  });

  it("sanitizes malicious preview and download URLs, preventing XSS injection", () => {
    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-007",
      status: ImageStatus.COMPLETED,
      originalFilename: "malicious.jpg",
      previewUrl: "javascript:alert(1)",
      downloadUrl: "javascript:alert(2)",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("copies filename to clipboard when copy button is clicked", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-008",
      status: ImageStatus.COMPLETED,
      originalFilename: "raw.jpg",
      generatedFilename: "playful-puppy.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} />);

    const copyBtn = screen.getByRole("button", { name: /copy filename/i });
    await act(async () => {
      fireEvent.click(copyBtn);
    });

    expect(writeTextMock).toHaveBeenCalledWith("playful-puppy.jpg");
  });

  it("opens DeleteConfirmModal and invokes onDelete when confirmed", async () => {
    const onDeleteMock = vi.fn().mockResolvedValue(undefined);

    const item: ImageItem = {
      userId: "user-1",
      imageId: "img-009",
      status: ImageStatus.COMPLETED,
      originalFilename: "to-delete.jpg",
      generatedFilename: "to-delete-processed.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<ImageCard item={item} onDelete={onDeleteMock} />);

    // Click delete button on the card
    const deleteBtn = screen.getByRole("button", { name: /delete image to-delete-processed\.jpg/i });
    await act(async () => {
      fireEvent.click(deleteBtn);
    });

    // Modal dialog should open
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /delete image/i })).toBeInTheDocument();

    // Click Delete Image in modal
    const confirmDeleteBtn = screen.getByRole("button", { name: /^delete image$/i });
    await act(async () => {
      fireEvent.click(confirmDeleteBtn);
    });

    expect(onDeleteMock).toHaveBeenCalledWith("img-009");
  });
});
