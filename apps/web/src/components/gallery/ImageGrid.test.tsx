import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageGrid } from "./ImageGrid";
import type { ImageItem } from "../../types";
import { ImageStatus } from "../../types";

const mockItems: ImageItem[] = [
  {
    userId: "user-1",
    imageId: "img-001",
    status: ImageStatus.COMPLETED,
    originalFilename: "IMG_9482.jpg",
    generatedFilename: "golden-retriever-park.jpg",
    labels: [
      { name: "Dog", confidence: 99.1 },
      { name: "Golden Retriever", confidence: 98.4 },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    userId: "user-1",
    imageId: "img-002",
    status: ImageStatus.COMPLETED,
    originalFilename: "DSC_0021.png",
    generatedFilename: "mountain-summit-landscape.png",
    labels: [
      { name: "Mountain", confidence: 99.5 },
      { name: "Sunset", confidence: 94.2 },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    userId: "user-1",
    imageId: "img-003",
    status: ImageStatus.PROCESSING,
    originalFilename: "coffee_table.jpg",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    userId: "user-1",
    imageId: "img-004",
    status: ImageStatus.FAILED,
    originalFilename: "corrupted_asset.png",
    errorReason: "Corrupted magic bytes",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe("ImageGrid Component with ControlBar Filtering", () => {
  it("renders empty state when no items exist", () => {
    render(<ImageGrid items={[]} onRefresh={vi.fn()} />);

    expect(screen.getByText("Processed Images (0)")).toBeInTheDocument();
    expect(screen.getByText("No images uploaded yet.")).toBeInTheDocument();
  });

  it("renders loading skeletons when isLoading is true", () => {
    render(<ImageGrid items={[]} isLoading={true} onRefresh={vi.fn()} />);

    expect(screen.getByLabelText("Loading gallery images")).toBeInTheDocument();
  });

  it("renders all images by default", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    expect(screen.getByText("Processed Images (4)")).toBeInTheDocument();
    expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
    expect(screen.getByText("mountain-summit-landscape.png")).toBeInTheDocument();
    expect(screen.getByText("coffee_table.jpg")).toBeInTheDocument();
    expect(screen.getByText("corrupted_asset.png")).toBeInTheDocument();
  });

  it("filters images by filename via search input", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "golden" } });

    expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
    expect(screen.queryByText("mountain-summit-landscape.png")).not.toBeInTheDocument();
    expect(screen.queryByText("coffee_table.jpg")).not.toBeInTheDocument();
  });

  it("filters images by Rekognition label via search input", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "Sunset" } });

    expect(screen.getByText("mountain-summit-landscape.png")).toBeInTheDocument();
    expect(screen.queryByText("golden-retriever-park.jpg")).not.toBeInTheDocument();
  });

  it("filters images by status dropdown", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const statusSelect = screen.getByRole("combobox");
    fireEvent.change(statusSelect, { target: { value: "PROCESSING" } });

    expect(screen.getByText("coffee_table.jpg")).toBeInTheDocument();
    expect(screen.queryByText("golden-retriever-park.jpg")).not.toBeInTheDocument();
    expect(screen.queryByText("corrupted_asset.png")).not.toBeInTheDocument();
  });

  it("shows empty filter state and resets when Reset Filters is clicked", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "nonexistent_query_xyz" } });

    expect(
      screen.getByText(/no images match your search filter/i)
    ).toBeInTheDocument();

    const resetBtn = screen.getByRole("button", { name: /reset filters/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
    expect(screen.getByText("mountain-summit-landscape.png")).toBeInTheDocument();
  });
});
