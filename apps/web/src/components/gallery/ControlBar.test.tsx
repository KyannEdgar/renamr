import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ControlBar } from "./ControlBar";

describe("ControlBar Component", () => {
  it("renders search input, status dropdown, and refresh button", () => {
    const onSearchChange = vi.fn();
    const onStatusChange = vi.fn();
    const onRefresh = vi.fn();

    render(
      <ControlBar
        searchTerm=""
        onSearchChange={onSearchChange}
        statusFilter="ALL"
        onStatusChange={onStatusChange}
        onRefresh={onRefresh}
        totalCount={5}
        filteredCount={5}
      />
    );

    expect(screen.getByRole("searchbox")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /refresh image gallery/i })).toBeInTheDocument();
    expect(screen.getByText("Processed Images (5)")).toBeInTheDocument();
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

    expect(screen.getByText("(Showing 3 filtered)")).toBeInTheDocument();

    const searchInput = screen.getByRole("searchbox");
    expect(searchInput).toHaveValue("golden");

    fireEvent.change(searchInput, { target: { value: "retriever" } });
    expect(onSearchChange).toHaveBeenCalledWith("retriever");

    // Click clear search button
    const clearBtn = screen.getByRole("button", { name: /clear search input/i });
    fireEvent.click(clearBtn);
    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("changes status filter and calls onStatusChange", () => {
    const onStatusChange = vi.fn();

    render(
      <ControlBar
        searchTerm=""
        onSearchChange={vi.fn()}
        statusFilter="ALL"
        onStatusChange={onStatusChange}
        onRefresh={vi.fn()}
        totalCount={8}
        filteredCount={8}
      />
    );

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "COMPLETED" } });

    expect(onStatusChange).toHaveBeenCalledWith("COMPLETED");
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
