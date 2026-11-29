import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveScannerDemo } from "./LiveScannerDemo";

describe("LiveScannerDemo Component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders Compare Studio, slider, presets, and filename preview without backend jargon", () => {
    render(<LiveScannerDemo />);

    expect(screen.getByTestId("interactive-playground")).toBeInTheDocument();
    expect(screen.getByTestId("before-after-demo")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /slide to compare\. click to customize\./i })
    ).toBeInTheDocument();

    expect(screen.getAllByText("IMG_20261120_9482.JPG").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText("golden-retriever-yellow-flowers-grass.jpg").length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("slider")).toBeInTheDocument();
    expect(screen.queryByText(/Rekognition/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/AWS/i)).not.toBeInTheDocument();
  });

  it("updates compare slider position and switches format styles cleanly", () => {
    render(<LiveScannerDemo />);

    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "25" } });
    expect(slider).toHaveValue("25");

    fireEvent.click(screen.getByRole("button", { name: "Title_Case" }));
    expect(
      screen.getAllByText("Golden_Retriever_Yellow_Flowers_Grass.jpg").length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "snake_case" }));
    expect(
      screen.getAllByText("golden_retriever_yellow_flowers_grass.jpg").length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "clean-kebab" }));
    expect(
      screen.getAllByText("golden-retriever-yellow-flowers-grass.jpg").length
    ).toBeGreaterThanOrEqual(1);
  });

  it("switches presets to Alpine Summit and Creative Studio", () => {
    render(<LiveScannerDemo />);

    fireEvent.click(screen.getByRole("button", { name: /alpine summit/i }));
    expect(screen.getAllByText("DSC_0021.PNG").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText("mountain-summit-sunset-landscape.png").length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: /creative studio/i }));
    expect(screen.getAllByText("Screenshot_20261118.PNG").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText("modern-web-dashboard-analytics.png").length
    ).toBeGreaterThanOrEqual(1);
  });

  it("toggles detected element chips and updates synthesized filename dynamically", () => {
    render(<LiveScannerDemo />);

    const grassChip = screen.getByRole("button", { name: /grass 86%/i });
    fireEvent.click(grassChip);

    expect(
      screen.getAllByText("golden-retriever-yellow-flowers.jpg").length
    ).toBeGreaterThanOrEqual(1);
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

  it("renders curated presets cleanly without file upload input", () => {
    const { container } = render(<LiveScannerDemo />);

    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByRole("button", { name: /^golden retriever$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^alpine summit$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^creative studio$/i })).toBeInTheDocument();
  });
});
