import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InteractivePlayground } from "./InteractivePlayground";

describe("InteractivePlayground Component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders playground container, preset buttons, and initial synthesized slug", () => {
    render(<InteractivePlayground />);

    expect(screen.getByTestId("interactive-playground")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /interactive rekognition playground/i })
    ).toBeInTheDocument();

    // Default preset is Golden Retriever
    expect(screen.getByText("IMG_20261119_1402.jpg")).toBeInTheDocument();
    expect(screen.getByText(/golden-retriever-dog-pet-park-grass\.jpg/i)).toBeInTheDocument();
  });

  it("switches presets when clicking preset buttons", () => {
    render(<InteractivePlayground />);

    const mountainBtn = screen.getByRole("button", { name: /mountain summit/i });
    fireEvent.click(mountainBtn);

    expect(screen.getByText("DSC_4819.png")).toBeInTheDocument();
    expect(screen.getByText(/mountain-summit-sunset-landscape-alps\.png/i)).toBeInTheDocument();

    const coffeeBtn = screen.getByRole("button", { name: /coffee espresso/i });
    fireEvent.click(coffeeBtn);

    expect(screen.getByText("PXL_20261119_0823.jpg")).toBeInTheDocument();
  });

  it("toggles label chips and updates synthesized filename in real time", () => {
    render(<InteractivePlayground />);

    // Find the Grass chip button and click it to deactivate
    const grassChip = screen.getByRole("button", { name: /^grass 86%/i });
    expect(grassChip).toBeInTheDocument();
    fireEvent.click(grassChip);

    // Filename should no longer contain "grass"
    const slugContainer = screen.getByText(/golden-retriever-dog-pet-park\.jpg/i);
    expect(slugContainer).toBeInTheDocument();

    // Click it again to reactivate
    fireEvent.click(grassChip);
    expect(screen.getByText(/golden-retriever-dog-pet-park-grass\.jpg/i)).toBeInTheDocument();
  });

  it("copies synthesized filename to clipboard on button click", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(<InteractivePlayground />);

    const copyBtn = screen.getByRole("button", { name: /copy filename/i });
    fireEvent.click(copyBtn);

    expect(writeTextMock).toHaveBeenCalledWith(
      expect.stringContaining("golden-retriever-dog-pet-park-grass.jpg")
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /copied!/i })).toBeInTheDocument();
    });
  });

  it("supports custom image file selection", async () => {
    // Mock URL.createObjectURL and URL.revokeObjectURL
    const createObjectUrlMock = vi.fn().mockReturnValue("blob:mock-image-url");
    const revokeObjectUrlMock = vi.fn();
    globalThis.URL.createObjectURL = createObjectUrlMock;
    globalThis.URL.revokeObjectURL = revokeObjectUrlMock;

    const { container } = render(<InteractivePlayground />);

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const customFile = new File(["dummy content"], "vintage_camera_photo.png", {
      type: "image/png",
    });

    fireEvent.change(fileInput, { target: { files: [customFile] } });

    expect(screen.getByText("vintage_camera_photo.png")).toBeInTheDocument();
    expect(createObjectUrlMock).toHaveBeenCalledWith(customFile);
  });
});
