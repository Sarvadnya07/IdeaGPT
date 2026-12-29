import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import { useProjects } from "../hooks/useProjects";

const mockApi = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
};

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock("../lib/api/client", () => ({
  useApiClient: () => mockApi,
}));

vi.mock("sonner", () => ({
  toast: {
    success: mockToastSuccess,
    error: mockToastError,
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("useProjects mutations (CQ-02)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Correct project IDs ──────────────────────────────────────────────

  it("passes the correct project id to togglePin", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_pinned: true } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-42");

    await waitFor(() =>
      expect(mockApi.patch).toHaveBeenCalledWith("/projects/p-42/pin")
    );
  });

  it("passes the correct project id to toggleArchive", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_archived: true } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.toggleArchive.mutate("p-99");

    await waitFor(() =>
      expect(mockApi.patch).toHaveBeenCalledWith("/projects/p-99/archive")
    );
  });

  it("passes the correct project id to deleteProject", async () => {
    mockApi.delete.mockResolvedValue({ data: {} });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.deleteProject.mutate("p-delete-me");

    await waitFor(() =>
      expect(mockApi.delete).toHaveBeenCalledWith("/projects/p-delete-me")
    );
  });

  it("passes the correct project id to duplicateProject", async () => {
    mockApi.post.mockResolvedValue({ data: { id: "p-new", is_pinned: false } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.duplicateProject.mutate("p-original");

    await waitFor(() =>
      expect(mockApi.post).toHaveBeenCalledWith("/projects/p-original/duplicate")
    );
  });

  // ── Pending states ────────────────────────────────────────────────────

  it("shows pending state during duplicateProject mutation", async () => {
    let resolve: ((value: { data: { id: string } }) => void) | null = null;
    const promise = new Promise<{ data: { id: string } }>((r) => {
      resolve = r;
    });
    mockApi.post.mockReturnValue(promise);

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.duplicateProject.mutate("p-1");

    await waitFor(() => expect(result.current.duplicateProject.isPending).toBe(true), {
      timeout: 1000,
    });

    (resolve as unknown as ((value: { data: { id: string } }) => void))!({ data: { id: "p-new" } });
    await waitFor(() => expect(result.current.duplicateProject.isPending).toBe(false));
    expect(result.current.duplicateProject.isPending).toBe(false);
  });

  it("shows pending state during togglePin mutation", async () => {
    let resolve: ((value: { data: { id: string; is_pinned: boolean } }) => void) | null =
      null;
    const promise = new Promise<{ data: { id: string; is_pinned: boolean } }>((r) => {
      resolve = r;
    });
    mockApi.patch.mockReturnValue(promise);
    mockApi.patch.mockReturnValue(promise);

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");

    await waitFor(() => expect(result.current.togglePin.isPending).toBe(true), {
      timeout: 1000,
    });

    (resolve as unknown as ((value: { data: { id: string; is_pinned: boolean } }) => void))!({ data: { id: "p-1", is_pinned: true } });
    await waitFor(() => expect(result.current.togglePin.isPending).toBe(false));
  });

  it("shows pending state during toggleArchive mutation", async () => {
    let resolve: ((value: { data: { id: string; is_archived: boolean } }) => void) | null =
      null;
    const promise = new Promise<{ data: { id: string; is_archived: boolean } }>((r) => {
      resolve = r;
    });
    mockApi.patch.mockReturnValue(promise);
    mockApi.patch.mockReturnValue(promise);

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.toggleArchive.mutate("p-1");

    await waitFor(() => expect(result.current.toggleArchive.isPending).toBe(true), {
      timeout: 1000,
    });

    (resolve as unknown as ((value: { data: { id: string; is_archived: boolean } }) => void))!({ data: { id: "p-1", is_archived: true } });
    await waitFor(() => expect(result.current.toggleArchive.isPending).toBe(false));
  });

  it("shows pending state during deleteProject mutation", async () => {
    let resolve: ((value: { data: {} }) => void) | null = null;
    const promise = new Promise<{ data: {} }>((r) => {
      resolve = r;
    });
    mockApi.delete.mockReturnValue(promise);

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.deleteProject.mutate("p-1");

    await waitFor(() => expect(result.current.deleteProject.isPending).toBe(true), {
      timeout: 1000,
    });

    (resolve as unknown as (() => void))!();
    await waitFor(() => expect(result.current.deleteProject.isPending).toBe(false));
  });

  // ── Query invalidation ────────────────────────────────────────────────

  it("invalidates the projects query key after a successful pin toggle", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_pinned: true } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");

    await waitFor(() => expect(result.current.projectsQuery.isStale).toBe(true), {
      timeout: 2000,
    });
    expect(mockApi.patch).toHaveBeenCalledWith("/projects/p-1/pin");
  });

  it("invalidates the projects query key after a successful deletion", async () => {
    mockApi.delete.mockResolvedValue({ data: {} });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.deleteProject.mutate("p-to-delete");

    await waitFor(() => expect(result.current.projectsQuery.isStale).toBe(true), {
      timeout: 2000,
    });
    expect(mockApi.delete).toHaveBeenCalledWith("/projects/p-to-delete");
  });

  it("invalidates the projects query key after a successful duplicate", async () => {
    mockApi.post.mockResolvedValue({ data: { id: "p-new", is_pinned: false } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.duplicateProject.mutate("p-original");

    await waitFor(() => expect(result.current.projectsQuery.isStale).toBe(true), {
      timeout: 2000,
    });
    expect(mockApi.post).toHaveBeenCalledWith("/projects/p-original/duplicate");
  });

  // ── Success/error feedback ─────────────────────────────────────────────

  it("shows success toast after successful pin toggle", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_pinned: true } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");

    await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledWith("Project pinned."));
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
    expect(mockToastError).not.toHaveBeenCalled();
  });

  it("shows success toast after successful unpin", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_pinned: false } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");

    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Project unpinned.")
    );
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
  });

  it("shows success toast after successful archive", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_archived: true } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.toggleArchive.mutate("p-1");

    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Project archived.")
    );
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
  });

  it("shows success toast after successful unarchive", async () => {
    mockApi.patch.mockResolvedValue({ data: { id: "p-1", is_archived: false } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.toggleArchive.mutate("p-1");

    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Project unarchived.")
    );
  });

  it("shows success toast after successful deletion", async () => {
    mockApi.delete.mockResolvedValue({ data: {} });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.deleteProject.mutate("p-1");

    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Project deleted.")
    );
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
  });

  it("shows success toast after successful duplication", async () => {
    mockApi.post.mockResolvedValue({ data: { id: "p-new", is_pinned: false } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.duplicateProject.mutate("p-original");

    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Project duplicated.")
    );
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
  });

  it("does not show success toast when mutation fails", async () => {
    mockApi.patch.mockRejectedValue(new Error("Server error"));

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");

    await waitFor(() => expect(result.current.togglePin.isError).toBe(true), {
      timeout: 2000,
    });

    expect(mockToastSuccess).not.toHaveBeenCalled();
    // Error toast is handled by the API interceptor, not by the hook
    expect(mockToastError).not.toHaveBeenCalled();
  });

  it("does not show success toast when deletion fails", async () => {
    mockApi.delete.mockRejectedValue(new Error("Server error"));

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.deleteProject.mutate("p-1");

    await waitFor(() => expect(result.current.deleteProject.isError).toBe(true), {
      timeout: 2000,
    });

    expect(mockToastSuccess).not.toHaveBeenCalled();
  });

  // ── No duplicate error notifications ──────────────────────────────────

  it("does not produce duplicate error toasts from the hook on failure", async () => {
    mockApi.patch.mockRejectedValue(new Error("Server error"));

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");

    await waitFor(() => expect(result.current.togglePin.isError).toBe(true), {
      timeout: 2000,
    });

    // The hook does not call toast.error — that is the API interceptor's job.
    expect(mockToastError).not.toHaveBeenCalled();
  });

  // ── Project creation success ────────────────────────────────────────────

  it("creates a project with the correct payload", async () => {
    const createdProject = { id: "p-new", title: "Test Project", slug: "test-project" };
    mockApi.post.mockResolvedValue({ data: createdProject });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.createProject.mutate({
      title: "Test Project",
      description: "A test description",
      category: "B2B SaaS",
    });

    await waitFor(() =>
      expect(mockApi.post).toHaveBeenCalledWith("/projects/", {
        title: "Test Project",
        description: "A test description",
        category: "B2B SaaS",
      })
    );
    expect(mockApi.post).toHaveBeenCalledTimes(1);
  });

  it("shows success toast after successful project creation", async () => {
    mockApi.post.mockResolvedValue({ data: { id: "p-new" } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.createProject.mutate({ title: "New Project" });

    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Project created successfully.")
    );
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
    expect(mockToastError).not.toHaveBeenCalled();
  });

  it("invalidates the projects query after successful creation", async () => {
    mockApi.post.mockResolvedValue({ data: { id: "p-new" } });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.createProject.mutate({ title: "New Project" });

    await waitFor(() => expect(result.current.projectsQuery.isStale).toBe(true), {
      timeout: 2000,
    });
    expect(mockApi.post).toHaveBeenCalledWith("/projects/", expect.any(Object));
  });

  // ── Project creation failure ────────────────────────────────────────────

  it("does not show success toast when project creation fails", async () => {
    mockApi.post.mockRejectedValue(new Error("Server error"));

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.createProject.mutate({ title: "Failed Project" });

    await waitFor(() => expect(result.current.createProject.isError).toBe(true), {
      timeout: 2000,
    });

    expect(mockToastSuccess).not.toHaveBeenCalled();
    expect(result.current.createProject.isSuccess).toBe(false);
  });

  it("triggers API interceptor error handling on project creation failure", async () => {
    mockApi.post.mockRejectedValue(new Error("Server error"));

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.createProject.mutate({ title: "Failed Project" });

    await waitFor(() => expect(result.current.createProject.isError).toBe(true), {
      timeout: 2000,
    });

    // The hook's onSuccess does NOT fire on failure, so no success toast.
    // Error toast is handled by the API interceptor in client.ts (tested in api-client.test.ts).
    // Here we verify only that the hook itself does not produce a success toast.
    expect(mockToastSuccess).not.toHaveBeenCalled();
    expect(result.current.createProject.isSuccess).toBe(false);
  });

  // ── Pending states: createProject ───────────────────────────────────────

  it("shows pending state during createProject mutation", async () => {
    let resolve: ((value: { data: { id: string } }) => void) | null = null;
    const promise = new Promise<{ data: { id: string } }>((r) => {
      resolve = r;
    });
    mockApi.post.mockReturnValue(promise);

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.createProject.mutate({ title: "Pending Project" });

    await waitFor(() => expect(result.current.createProject.isPending).toBe(true), {
      timeout: 1000,
    });

    (resolve as unknown as ((value: { data: { id: string } }) => void))!({ data: { id: "p-new" } });
    await waitFor(() => expect(result.current.createProject.isPending).toBe(false));
    expect(result.current.createProject.isPending).toBe(false);
  });

  // ── Repeated submission protection ────────────────────────────────────

  it("allows calling mutate while pending without throwing (UI guards via disabled button)", async () => {
    let resolve: ((value: { data: { id: string } }) => void) | null = null;
    const promise = new Promise<{ data: { id: string } }>((r) => {
      resolve = r;
    });
    mockApi.post.mockReturnValue(promise);

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.duplicateProject.mutate("p-1");

    await waitFor(() => expect(result.current.duplicateProject.isPending).toBe(true), {
      timeout: 1000,
    });

    // Calling mutate again while pending does not throw.
    // React Query allows this; the guard is the button's disabled={isPending}.
    act(() => {
      result.current.duplicateProject.mutate("p-1");
    });
    expect(result.current.duplicateProject.isPending).toBe(true);

    (resolve as unknown as ((value: { data: { id: string } }) => void))!({ data: { id: "p-new" } });
    await waitFor(() => expect(result.current.duplicateProject.isPending).toBe(false));
    // Two mutate calls resulted in two API calls — the hook does not deduplicate.
    expect(mockApi.post).toHaveBeenCalledTimes(2);
  });

  it("independent actions on different projects can proceed concurrently", async () => {
    let pinResolve: ((value: { data: { id: string; is_pinned: boolean } }) => void) | null = null;
    let archiveResolve: ((value: { data: { id: string; is_archived: boolean } }) => void) | null = null;
    const pinPromise = new Promise<{ data: { id: string; is_pinned: boolean } }>((r) => {
      pinResolve = r;
    });
    const archivePromise = new Promise<{ data: { id: string; is_archived: boolean } }>(
      (r) => {
        archiveResolve = r;
      }
    );
    mockApi.patch.mockImplementation((url) => {
      if (url.includes("/pin")) return pinPromise;
      if (url.includes("/archive")) return archivePromise;
      return Promise.resolve({ data: {} });
    });

    const wrapper = createWrapper();
    const { result } = renderHook(() => useProjects({}), { wrapper });

    result.current.togglePin.mutate("p-1");
    result.current.toggleArchive.mutate("p-2");

    // Wait for both mutations to enter pending state
    await waitFor(() => expect(result.current.togglePin.isPending).toBe(true), {
      timeout: 1000,
    });
    await waitFor(() => expect(result.current.toggleArchive.isPending).toBe(true), {
      timeout: 1000,
    });

    (pinResolve as unknown as (() => void))!();
    (archiveResolve as unknown as (() => void))!();

    await waitFor(() => expect(result.current.togglePin.isPending).toBe(false));
    await waitFor(() => expect(result.current.toggleArchive.isPending).toBe(false));

    expect(mockApi.patch).toHaveBeenCalledWith("/projects/p-1/pin");
    expect(mockApi.patch).toHaveBeenCalledWith("/projects/p-2/archive");
  });
});
