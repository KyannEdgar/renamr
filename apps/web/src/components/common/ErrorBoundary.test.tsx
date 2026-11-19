import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error("Explosion error!");
  }
  return <div>Safe content</div>;
}

describe("ErrorBoundary", () => {
  const originalError = console.error;

  beforeEach(() => {
    console.error = vi.fn();
  });

  afterEach(() => {
    console.error = originalError;
  });

  it("renders children when no error is thrown", () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={false} />
      </ErrorBoundary>
    );
    expect(screen.getByText("Safe content")).toBeInTheDocument();
  });

  it("catches render error and displays fallback UI with error message", () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Explosion error!")).toBeInTheDocument();

    const reloadBtn = screen.getByRole("button", { name: /reload page/i });
    expect(reloadBtn).toBeInTheDocument();

    const reloadSpy = vi.spyOn(window.location, "reload");
    fireEvent.click(reloadBtn);
    expect(reloadSpy).toHaveBeenCalled();
    reloadSpy.mockRestore();
  });
});
