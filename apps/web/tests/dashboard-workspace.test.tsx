import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DashboardPage from "../app/(dashboard)/dashboard/page";
import NewProjectPage from "../app/(dashboard)/projects/new/page";

const mockUseProjects = vi.fn();
const mockPush = vi.fn();

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: { success: mockToastSuccess, error: mockToastError },
}));

const project = {
  id: "p-1",
  slug: "project-one",
  title: "Project One",
  description: "Project description",
  is_pinned: false,
  updated_at: "2026-01-15T00:00:00Z",
};

function setupDashboard(overrides: Record<string, unknown> = {}) {
  const actions = {
    projectsQuery: {
      data: { items: [project] },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    },
    togglePin: { mutate: vi.fn(), isPending: false },
    toggleArchive: { mutate: vi.fn(), isPending: false },
    deleteProject: { mutate: vi.fn(), isPending: false },
    duplicateProject: { mutate: vi.fn(), isPending: false },
    ...overrides,
  };
  mockUseProjects.mockReturnValue(actions);
  return actions;
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  setupDashboard();
});

describe("Dashboard workspace route (final verification)", () => {
  it("shows a live loading state, then an alert error state with working retry", async () => {
    mockUseProjects.mockReturnValue({
      projectsQuery: { data: undefined, isLoading: true, isError: false, refetch: vi.fn() },
      togglePin: { mutate: vi.fn(), isPending: false },
      toggleArchive: { mutate: vi.fn(), isPending: false },
      deleteProject: { mutate: vi.fn(), isPending: false },
      duplicateProject: { mutate: vi.fn(), isPending: false },
    });

    const { rerender } = render(<DashboardPage />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading your projects...");

    const refetch = vi.fn();
    mockUseProjects.mockReturnValue({
      projectsQuery: { data: undefined, isLoading: false, isError: true, refetch },
      togglePin: { mutate: vi.fn(), isPending: false },
      toggleArchive: { mutate: vi.fn(), isPending: false },
      deleteProject: { mutate: vi.fn(), isPending: false },
      duplicateProject: { mutate: vi.fn(), isPending: false },
    });
    rerender(<DashboardPage />);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Unable to load projects");
    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("switches view mode, updates sort parameters, pins and confirms delete", async () => {
    const actions = setupDashboard();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<DashboardPage />);

    expect(screen.getByText("Project One")).toBeInTheDocument();
    const gridButton = screen.getByRole("button", { name: "Grid view" });
    const listButton = screen.getByRole("button", { name: "List view" });
    expect(gridButton).toHaveAttribute("aria-pressed", "true");
    expect(listButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(listButton);
    expect(listButton).toHaveAttribute("aria-pressed", "true");
    expect(gridButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.change(screen.getByLabelText("Sort projects"), {
      target: { value: "alphabetical" },
    });
    await waitFor(() => {
      const lastCall = mockUseProjects.mock.calls[mockUseProjects.mock.calls.length - 1][0];
      expect(lastCall).toEqual(
        expect.objectContaining({
          search: "",
          sort_by: "alphabetical",
          is_archived: false,
        }),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Pin Project One" }));
    expect(actions.togglePin.mutate).toHaveBeenCalledWith("p-1");

    fireEvent.click(screen.getByRole("button", { name: "Delete Project One" }));
    const deleteDialog = await screen.findByRole("dialog");
    expect(deleteDialog).toHaveTextContent('Delete "Project One"');
    fireEvent.click(
      screen.getByRole("button", { name: "Delete Project" }),
    );
    await waitFor(() =>
      expect(actions.deleteProject.mutate).toHaveBeenCalledWith(
        "p-1",
        expect.any(Object),
      ),
    );
    confirm.mockRestore();
  });
});

describe("New project route (final verification)", () => {
  it("restores a saved draft and submits a trimmed project payload", async () => {
    localStorage.setItem(
      "project_draft",
      JSON.stringify({
        title: "Saved Draft",
        description: "Saved description",
        category: "Fintech",
      }),
    );
    const createProject = {
      mutateAsync: vi.fn().mockResolvedValue({ id: "new-1" }),
      isPending: false,
    };
    mockUseProjects.mockReturnValue({ createProject });

    render(<NewProjectPage />);

    const title = screen.getByLabelText("Project Title") as HTMLInputElement;
    await waitFor(() => expect(title.value).toBe("Saved Draft"));
    const description = screen.getByLabelText("Description") as HTMLTextAreaElement;
    const category = screen.getByLabelText("Category") as HTMLSelectElement;
    expect(description.value).toBe("Saved description");
    expect(category.value).toBe("Fintech");

    fireEvent.change(title, { target: { value: "  New Project  " } });
    fireEvent.change(description, { target: { value: "  New description  " } });
    fireEvent.change(category, { target: { value: "Healthtech" } });
    fireEvent.click(screen.getByRole("button", { name: /Initialize Workspace/i }));

    await waitFor(() => {
      expect(createProject.mutateAsync).toHaveBeenCalledWith({
        title: "New Project",
        description: "New description",
        category: "Healthtech",
      });
    });
    expect(localStorage.getItem("project_draft")).toBeNull();
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
    expect(mockToastSuccess).not.toHaveBeenCalledWith("Please provide a project title.");
  });

  it("keeps submit disabled without a title and shows API error feedback", async () => {
    const createProject = {
      mutateAsync: vi.fn().mockRejectedValue(new Error("Create failed")),
      isPending: false,
    };
    mockUseProjects.mockReturnValue({ createProject });

    render(<NewProjectPage />);

    const submit = screen.getByRole("button", { name: /Initialize Workspace/i });
    expect(submit).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Project Title"), {
      target: { value: "Valid title" },
    });
    expect(submit).not.toBeDisabled();
    fireEvent.click(submit);

    await waitFor(() => {
      expect(createProject.mutateAsync).toHaveBeenCalledTimes(1);
    });
    expect(mockToastError).toHaveBeenCalledWith("Create failed");
    expect(mockPush).not.toHaveBeenCalled();
  });
});
