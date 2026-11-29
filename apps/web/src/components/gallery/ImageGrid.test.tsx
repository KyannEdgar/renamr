import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
    downloadUrl: "https://cdn.example.com/golden-retriever-park.jpg",
    labels: [
      { name: "Dog", confidence: 99.1 },
      { name: "Golden Retriever", confidence: 98.4 },
    ],
    createdAt: new Date(Date.now() - 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    userId: "user-1",
    imageId: "img-002",
    status: ImageStatus.COMPLETED,
    originalFilename: "DSC_0021.png",
    generatedFilename: "mountain-summit-landscape.png",
    downloadUrl: "https://cdn.example.com/mountain-summit-landscape.png",
    labels: [
      { name: "Mountain", confidence: 99.5 },
      { name: "Sunset", confidence: 94.2 },
    ],
    createdAt: new Date(Date.now() - 2000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    userId: "user-1",
    imageId: "img-003",
    status: ImageStatus.PROCESSING,
    originalFilename: "coffee_table.jpg",
    createdAt: new Date(Date.now() - 3000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    userId: "user-1",
    imageId: "img-004",
    status: ImageStatus.FAILED,
    originalFilename: "corrupted_asset.png",
    errorReason: "Corrupted magic bytes",
    createdAt: new Date(Date.now() - 4000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe("ImageGrid Component with ControlBar & Bulk Operations", () => {
  it("renders empty state when no items exist", () => {
    render(<ImageGrid items={[]} onRefresh={vi.fn()} />);

    expect(screen.getByText("Your Photos (0)")).toBeInTheDocument();
    expect(screen.getByText("No photos uploaded yet")).toBeInTheDocument();
  });

  it("renders loading skeletons when isLoading is true", () => {
    render(<ImageGrid items={[]} isLoading={true} onRefresh={vi.fn()} />);

    expect(screen.getByLabelText("Loading gallery photos")).toBeInTheDocument();
  });

  it("renders all images by default", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    expect(screen.getByText("Your Photos (4)")).toBeInTheDocument();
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

  it("filters images by detected tag via search input", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "Sunset" } });

    expect(screen.getByText("mountain-summit-landscape.png")).toBeInTheDocument();
    expect(screen.queryByText("golden-retriever-park.jpg")).not.toBeInTheDocument();
  });

  it("filters images by status segmented tabs and supports Name A-Z sort and List view toggle", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    fireEvent.click(screen.getByRole("tab", { name: /^analyzing$/i }));

    expect(screen.getByText("coffee_table.jpg")).toBeInTheDocument();
    expect(screen.queryByText("golden-retriever-park.jpg")).not.toBeInTheDocument();
    expect(screen.queryByText("corrupted_asset.png")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /^all$/i }));
    fireEvent.click(screen.getByRole("button", { name: /sort photos by name/i }));
    expect(screen.getByText("Name A-Z")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /list view/i }));
    expect(screen.getByRole("button", { name: /list view/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
  });

  it("shows empty filter state and resets when Reset Filters is clicked", () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "nonexistent_query_xyz" } });

    expect(screen.getByText(/no photos match your filter/i)).toBeInTheDocument();

    const resetBtn = screen.getByRole("button", { name: /reset filters/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText("golden-retriever-park.jpg")).toBeInTheDocument();
    expect(screen.getByText("mountain-summit-landscape.png")).toBeInTheDocument();
  });

  it("supports single checkbox selection, Shift+Click range selection, Select All, and Clear", async () => {
    render(<ImageGrid items={mockItems} onRefresh={vi.fn()} />);

    const firstCheckbox = screen.getByRole("checkbox", {
      name: "Select golden-retriever-park.jpg",
    });
    const thirdCheckbox = screen.getByRole("checkbox", {
      name: "Select coffee_table.jpg",
    });

    fireEvent.click(firstCheckbox);
    const toolbar = screen.getByRole("region", { name: "Bulk actions toolbar" });
    expect(within(toolbar).getByText("1 selected")).toBeInTheDocument();
    expect(
      within(toolbar).getByRole("button", { name: /download zip \(1\)/i })
    ).toBeInTheDocument();

    // Shift+Click selects index 0 through index 2 (3 items; 2 ready for ZIP)
    fireEvent.click(thirdCheckbox, { shiftKey: true });
    expect(within(toolbar).getByText("3 selected")).toBeInTheDocument();
    expect(
      within(toolbar).getByRole("button", { name: /download zip \(2\)/i })
    ).toBeInTheDocument();

    fireEvent.click(within(toolbar).getByRole("button", { name: /clear selection/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole("region", { name: "Bulk actions toolbar" })
      ).not.toBeInTheDocument();
    });

    // Select All / Deselect All
    fireEvent.click(screen.getByRole("button", { name: /select all/i }));
    expect(
      within(screen.getByRole("region", { name: "Bulk actions toolbar" })).getByText(
        "4 selected"
      )
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /deselect all/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole("region", { name: "Bulk actions toolbar" })
      ).not.toBeInTheDocument();
    });
  });

  it("exports selected ZIP archive and executes batch delete confirmation flow", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(["jpeg-data"], { type: "image/jpeg" }),
    }) as unknown as typeof fetch;

    const createObjectUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:zip-download");
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    const onDelete = vi.fn().mockResolvedValue(undefined);
    const onNotify = vi.fn();

    render(
      <ImageGrid
        items={mockItems}
        onRefresh={vi.fn()}
        onDelete={onDelete}
        onNotify={onNotify}
      />
    );

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Select golden-retriever-park.jpg" })
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Select mountain-summit-landscape.png" })
    );

    const toolbar = screen.getByRole("region", { name: "Bulk actions toolbar" });
    fireEvent.change(within(toolbar).getByLabelText("Export filename format"), {
      target: { value: "numbered" },
    });

    fireEvent.click(within(toolbar).getByRole("button", { name: /download zip \(2\)/i }));

    await waitFor(() => {
      expect(anchorClickSpy).toHaveBeenCalledTimes(1);
      expect(onNotify).toHaveBeenCalledWith(expect.stringMatching(/exported 2 renamed photos/i));
    });

    // Batch Delete
    fireEvent.click(
      within(toolbar).getByRole("button", { name: "Delete 2 selected photos" })
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Delete 2 Photos?" })).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete 2 Photos" }));
    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith("img-001");
      expect(onDelete).toHaveBeenCalledWith("img-002");
      expect(onNotify).toHaveBeenCalledWith("Removed 2 selected photos.");
    });

    globalThis.fetch = originalFetch;
    createObjectUrlSpy.mockRestore();
    revokeSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });
});
