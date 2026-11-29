import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ControlBar } from "./ControlBar";

describe("ControlBar Component", () => {
  it("renders search input, segmented status tabs, sort toggle, view toggles, and refresh button", () => {
    const onSearchChange = vi.fn();
    const onStatusChange = vi.fn();
    const onRefresh = vi.fn();

    render(
      <ControlBar
        searchTerm=""
        onSearchChange={onSearchChange}
        statusFilter="ALL"
        onStatusChange={onStatusChange}
        sortOrder="newest"
        onSortChange={vi.fn()}
        viewMode="grid"
        onViewModeChange={vi.fn()}
        onToggleSelectAll={vi.fn()}
        readyCount={3}
        onDownloadAllZip={vi.fn()}
        onRefresh={onRefresh}
        totalCount={5}
        filteredCount={5}
      />
    );

    expect(screen.getByRole("searchbox")).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: /filter photos by status/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^all$/i })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /^ready$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /select all/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /download all zip \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /grid view/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: /list view/i })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getByRole("button", { name: /refresh photo gallery/i })).toBeInTheDocument();
    expect(screen.getByText("Your Photos (5)")).toBeInTheDocument();
  });

  it("updates search input and triggers onSearchChange", () => {
    const onSearchChange = vi.fn();

    render(
      <ControlBar
        searchTerm="golden"
        onSearchChange={onSearchChange}
        statusFilter="ALL"
        onStatusChange={vi.fn()}
        onRefresh={vi.fn()}
        totalCount={10}
        filteredCount={3}
      />
    );

    expect(screen.getByText("(3 showing)")).toBeInTheDocument();

    const searchInput = screen.getByRole("searchbox");
    expect(searchInput).toHaveValue("golden");

    fireEvent.change(searchInput, { target: { value: "retriever" } });
    expect(onSearchChange).toHaveBeenCalledWith("retriever");

    const clearBtn = screen.getByRole("button", { name: /clear search input/i });
    fireEvent.click(clearBtn);
    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("changes status filter, sort, bulk select, Download All ZIP, and view mode", () => {
    const onStatusChange = vi.fn();
    const onSortChange = vi.fn();
    const onViewModeChange = vi.fn();
    const onToggleSelectAll = vi.fn();
    const onDownloadAllZip = vi.fn();

    render(
      <ControlBar
        searchTerm=""
        onSearchChange={vi.fn()}
        statusFilter="ALL"
        onStatusChange={onStatusChange}
        sortOrder="newest"
        onSortChange={onSortChange}
        viewMode="grid"
        onViewModeChange={onViewModeChange}
        onToggleSelectAll={onToggleSelectAll}
        readyCount={4}
        onDownloadAllZip={onDownloadAllZip}
        onRefresh={vi.fn()}
        totalCount={8}
        filteredCount={8}
      />
    );

    fireEvent.click(screen.getByRole("tab", { name: /^ready$/i }));
    expect(onStatusChange).toHaveBeenCalledWith("COMPLETED");

    fireEvent.click(screen.getByRole("button", { name: /sort photos by name/i }));
    expect(onSortChange).toHaveBeenCalledWith("name");

    fireEvent.click(screen.getByRole("button", { name: /list view/i }));
    expect(onViewModeChange).toHaveBeenCalledWith("list");

    fireEvent.click(screen.getByRole("button", { name: /select all/i }));
    expect(onToggleSelectAll).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /download all zip \(4\)/i }));
    expect(onDownloadAllZip).toHaveBeenCalledTimes(1);
  });

  it("clears all filters when Clear Filters button is clicked", () => {
    const onSearchChange = vi.fn();
    const onStatusChange = vi.fn();

    render(
      <ControlBar
        searchTerm="mountain"
        onSearchChange={onSearchChange}
        statusFilter="COMPLETED"
        onStatusChange={onStatusChange}
        onRefresh={vi.fn()}
        totalCount={8}
        filteredCount={2}
      />
    );

    const clearFiltersBtn = screen.getByRole("button", { name: /clear filters/i });
    fireEvent.click(clearFiltersBtn);

    expect(onSearchChange).toHaveBeenCalledWith("");
    expect(onStatusChange).toHaveBeenCalledWith("ALL");
  });
});
