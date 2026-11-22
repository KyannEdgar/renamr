import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveScannerDemo } from "./LiveScannerDemo";

describe("LiveScannerDemo Component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders viewport, presets, laser scanning status, and before/after bar", () => {
    render(<LiveScannerDemo />);

    expect(screen.getByTestId("interactive-playground")).toBeInTheDocument();
    expect(screen.getByTestId("before-after-demo")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /real-time rekognition vision scan/i })
    ).toBeInTheDocument();

    // Default preset is Golden Retriever
    expect(screen.getByText("IMG_20261120_9482.RAW")).toBeInTheDocument();
    expect(screen.getByText("golden-retriever-yellow-flowers-grass.jpg")).toBeInTheDocument();
    expect(screen.getByText("Rekognition Active")).toBeInTheDocument();
    expect(screen.getAllByText("Yellow Flower").length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText("Tennis Ball")).not.toBeInTheDocument();
  });

  it("switches presets to Alpine Summit and Creative Studio", () => {
    render(<LiveScannerDemo />);

    const mountainBtn = screen.getByRole("button", { name: /alpine summit/i });
    fireEvent.click(mountainBtn);

    expect(screen.getByText("DSC_0021.RAW")).toBeInTheDocument();
    expect(screen.getByText("mountain-summit-sunset-landscape.png")).toBeInTheDocument();

    const studioBtn = screen.getByRole("button", { name: /creative studio/i });
    fireEvent.click(studioBtn);

    expect(screen.getByText("Screenshot_20261118.RAW")).toBeInTheDocument();
    expect(screen.getByText("modern-web-dashboard-analytics.png")).toBeInTheDocument();
  });

  it("toggles label chips and updates synthesized filename", () => {
    render(<LiveScannerDemo />);

    // Toggle Grass chip
    const grassChip = screen.getByRole("button", { name: /^grass 86%/i });
    fireEvent.click(grassChip);

    expect(
      screen.getByText("golden-retriever-yellow-flower.jpg")
    ).toBeInTheDocument();
  });

  it("copies synthesized filename to clipboard", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(<LiveScannerDemo />);

    const copyBtn = screen.getByRole("button", { name: /copy filename/i });
    fireEvent.click(copyBtn);

    expect(writeTextMock).toHaveBeenCalledWith("golden-retriever-yellow-flowers-grass.jpg");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /copied!/i })).toBeInTheDocument();
    });
  });

  it("renders curated presets without file upload input", () => {
    const { container } = render(<LiveScannerDemo />);

    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(screen.queryByRole("button", { name: /upload custom image/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^golden retriever$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^alpine summit$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^creative studio$/i })).toBeInTheDocument();
  });
});
