import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, Suspense } from "react";
import ProjectLayout from "../app/(dashboard)/projects/[slug]/layout";
import ProjectOverviewPage from "../app/(dashboard)/projects/[slug]/page";
import ProjectSettingsPage from "../app/(dashboard)/projects/[slug]/settings/page";
import ProjectReportsPage from "../app/(dashboard)/projects/[slug]/reports/page";
import ProjectRoadmapPage from "../app/(dashboard)/projects/[slug]/roadmap/page";
import IdeaSubmissionPage from "../app/(dashboard)/projects/[slug]/idea/page";
import ProcessingPage from "../app/(dashboard)/projects/[slug]/processing/page";
import ProjectAnalysisPage from "../app/(dashboard)/projects/[slug]/analysis/page";

const mockUseProjects = vi.fn();
const mockUsePathname = vi.fn();
const mockPush = vi.fn();
const mockReplace = vi.fn();
const mockUseQuery = vi.fn();
const mockUseIdeaSubmission = vi.fn();
const mockUseRoadmaps = vi.fn();
const mockUseIdea = vi.fn();
const mockUseSearchParams = vi.fn();
const mockUseEvaluationPolling = vi.fn();
const mockUseEvaluation = vi.fn();
const mockUseInsights = vi.fn();
const mockPost = vi.fn();

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useParams: () => ({ slug: "project-one" }),
  useSearchParams: () => mockUseSearchParams(),
}));

vi.mock("../hooks/useEvaluationPolling", () => ({
  useEvaluationPolling: (...args: unknown[]) => mockUseEvaluationPolling(...args),
}));
vi.mock("../hooks/useEvaluation", () => ({
  useEvaluation: (...args: unknown[]) => mockUseEvaluation(...args),
  useIdeaEvaluations: () => ({ data: [], isLoading: false, isError: false }),
}));
vi.mock("../hooks/useInsights", () => ({
  useInsights: (...args: unknown[]) => mockUseInsights(...args),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));

vi.mock("../hooks/useIdeaSubmission", () => ({
  useIdeaSubmission: (...args: unknown[]) => mockUseIdeaSubmission(...args),
}));

vi.mock("../hooks/useRoadmaps", () => ({
  useRoadmaps: (...args: unknown[]) => mockUseRoadmaps(...args),
}));

vi.mock("../hooks/useIdea", () => ({
  useIdea: (...args: unknown[]) => mockUseIdea(...args),
}));

vi.mock("../lib/api/client", () => ({
  useApiClient: () => ({ post: mockPost, get: vi.fn() }),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    useQuery: (...args: unknown[]) => mockUseQuery(...args),
  };
});

vi.mock("sonner", () => ({
  toast: { success: mockToastSuccess, error: mockToastError },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function renderWithSuspense(ui: ReactNode) {
  return render(
    <Suspense fallback={<div>Suspense fallback</div>}>{ui}</Suspense>,
    { wrapper: createWrapper() },
  );
}

const stableParams = Promise.resolve({ slug: "project-one" });
function params() {
  return stableParams;
}

const project = {
  id: "p-1",
  title: "Project One",
  slug: "project-one",
  description: "A description",
  category: "B2B SaaS",
  status: "active",
  visibility: "private",
  updated_at: "2026-01-15T00:00:00Z",
};

function setupProjects(extra: Record<string, unknown> = {}) {
  mockUseProjects.mockReturnValue({
    projectsQuery: {
      data: { items: [project] },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    },
    deleteProject: { mutateAsync: vi.fn().mockResolvedValue({}), isPending: false },
    updateProject: { mutateAsync: vi.fn().mockResolvedValue({}), isPending: false },
    ...extra,
  } as never);
}

describe("Project workspace (Batch B)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue("/projects/project-one");
    mockUseSearchParams.mockReturnValue(new URLSearchParams());
    mockUseEvaluationPolling.mockReturnValue({
      statusQuery: { data: null, isLoading: false, isError: false },
      retryMutation: { mutate: vi.fn(), isPending: false },
    });
    mockUseEvaluation.mockReturnValue({
      triggerEvaluation: { mutateAsync: vi.fn(), isPending: false },
      evaluationQuery: { data: null, isLoading: false },
    });
    mockUseInsights.mockReturnValue({ data: null, isLoading: false });
    setupProjects();
    mockUseQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);
    mockUseIdea.mockReturnValue({
      ideasQuery: { data: [], isLoading: false },
      saveIdea: { mutateAsync: vi.fn(), isPending: false },
    } as never);
    mockUseIdeaSubmission.mockReturnValue({
      ideasListQuery: { data: [], isLoading: false },
      ideaQuery: { data: null, isLoading: false },
      saveIdeaMutation: {
        mutateAsync: vi.fn().mockResolvedValue({ id: "idea-1" }),
        isPending: false,
      },
      triggerEvaluationMutation: {
        mutateAsync: vi.fn().mockResolvedValue({ id: "job-9" }),
        isPending: false,
      },
    } as never);
    mockUseRoadmaps.mockReturnValue({
      roadmapsQuery: { data: [], isLoading: false, isError: false },
      createRoadmap: { mutateAsync: vi.fn(), isPending: false },
      updateRoadmap: { mutateAsync: vi.fn().mockResolvedValue({}), isPending: false },
    } as never);
    mockPost.mockResolvedValue({
      data: {
        milestones: [
          {
            title: "Generated Phase",
            objective: "Objective",
            tasks: [{ title: "Generated Task", status: "pending" }],
          },
        ],
      },
    });
  });

  // ── Layout ──────────────────────────────────────────────────────────

  it("renders project navigation with accessible current-page state", async () => {
    await act(async () => {
      renderWithSuspense(
        <ProjectLayout params={params()}>
          <div>Child content</div>
        </ProjectLayout>,
      );
    });

    const nav = await screen.findByRole("navigation", { name: "Project navigation" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "History" })).toHaveAttribute(
      "href",
      "/projects/project-one/history",
    );
    expect(screen.getByText("Child content")).toBeInTheDocument();
  });

  // ── Overview ────────────────────────────────────────────────────────

  it("renders the project overview and deletes after confirmation", async () => {
    const deleteProject = {
      mutateAsync: vi.fn().mockResolvedValue({}),
      isPending: false,
    };
    setupProjects({ deleteProject });
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);

    renderWithSuspense(<ProjectOverviewPage params={params()} />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Project One" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Delete Project/i }));
    const deleteDialog = await screen.findByRole("dialog");
    expect(deleteDialog).toHaveTextContent(/Delete project permanently\?/i);
    fireEvent.click(
      deleteDialog.querySelector("button.bg-destructive") ||
        screen.getAllByRole("button", { name: /^Delete Project$/i })[1],
    );

    await waitFor(() => expect(deleteProject.mutateAsync).toHaveBeenCalledWith("p-1"));
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
    confirm.mockRestore();
  });

  it("shows not-found state for unknown project slugs", async () => {
    setupProjects();
    mockUseProjects.mockReturnValue({
      projectsQuery: {
        data: { items: [] },
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      },
      deleteProject: { mutateAsync: vi.fn(), isPending: false },
    } as never);

    renderWithSuspense(<ProjectOverviewPage params={params()} />);

    expect(await screen.findByText("Project Not Found.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Dashboard" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  // ── Idea submission ────────────────────────────────────────────────

  it("associates labels with idea form fields and starts evaluation", async () => {
    const saveIdeaMutation = {
      mutateAsync: vi.fn().mockResolvedValue({ id: "idea-1" }),
      isPending: false,
    };
    const triggerEvaluationMutation = {
      mutateAsync: vi.fn().mockResolvedValue({ id: "job-9" }),
      isPending: false,
    };
    mockUseIdeaSubmission.mockReturnValue({
      ideasListQuery: { data: [], isLoading: false },
      ideaQuery: { data: null, isLoading: false },
      saveIdeaMutation,
      triggerEvaluationMutation,
    } as never);

    renderWithSuspense(<IdeaSubmissionPage />);

    const problemField = await screen.findByLabelText("Problem Statement");
    expect(problemField).toBeInTheDocument();
    expect(screen.getByLabelText("Target Audience")).toBeInTheDocument();
    expect(screen.getByLabelText("Timeline / Launch Goal")).toBeInTheDocument();

    fireEvent.change(problemField, { target: { value: "A real problem" } });
    fireEvent.click(screen.getByRole("button", { name: /Analyze Idea/i }));

    await waitFor(() =>
      expect(saveIdeaMutation.mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ problem_statement: "A real problem" }),
      ),
    );
    expect(triggerEvaluationMutation.mutateAsync).toHaveBeenCalledWith("idea-1");
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(
        "/projects/project-one/processing?jobId=job-9",
      ),
    );
  });

  // ── Project settings ───────────────────────────────────────────────

  it("saves project settings with the preserved update payload", async () => {
    const updateProject = {
      mutateAsync: vi.fn().mockResolvedValue({}),
      isPending: false,
    };
    setupProjects({ updateProject });

    renderWithSuspense(<ProjectSettingsPage params={params()} />);

    const titleInput = await screen.findByLabelText("Project Title");
    expect(titleInput).toHaveValue("Project One");
    fireEvent.change(titleInput, { target: { value: "Updated Project" } });

    fireEvent.click(screen.getByRole("button", { name: /Save Settings/i }));

    await waitFor(() =>
      expect(updateProject.mutateAsync).toHaveBeenCalledWith({
        id: "p-1",
        data: {
          title: "Updated Project",
          description: "A description",
          category: "B2B SaaS",
          status: "active",
          visibility: "private",
        },
      }),
    );
    expect(
      await screen.findByText("Project settings updated successfully!"),
    ).toBeInTheDocument();
  });

  // ── Project reports ────────────────────────────────────────────────

  it("shows N/A instead of fabricating a missing evaluation score", async () => {
    mockUseQuery.mockImplementation((opts: { queryKey: unknown[] }) => {
      if (opts.queryKey[0] === "projectSpecificEvaluations") {
        return {
          data: [
            {
              id: "e-1",
              project_id: "p-1",
              idea_id: "i-1",
              status: "COMPLETED",
              created_at: "2026-01-15T00:00:00Z",
              result_payload: { summary: "Evaluation without a score." },
            },
          ],
          isLoading: false,
          isError: false,
          refetch: vi.fn(),
        };
      }
      return { data: [], isLoading: false, isError: false, refetch: vi.fn() };
    });

    renderWithSuspense(<ProjectReportsPage params={params()} />);

    expect(
      await screen.findByText("Evaluation without a score."),
    ).toBeInTheDocument();
    expect(screen.getByText("N/A")).toBeInTheDocument();
    expect(screen.queryByText("75 / 100")).not.toBeInTheDocument();
  });

  it("downloads markdown without fabricated fallback content", async () => {
    const captured: Blob[] = [];
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob: Blob | MediaSource) => {
      if (blob instanceof Blob) captured.push(blob);
      return "blob:report";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    mockUseQuery.mockImplementation((opts: { queryKey: unknown[] }) => {
      if (opts.queryKey[0] === "projectSpecificEvaluations") {
        return {
          data: [
            {
              id: "e-2",
              project_id: "p-1",
              idea_id: "i-1",
              status: "COMPLETED",
              created_at: "2026-01-15T00:00:00Z",
              result_payload: { summary: "Summary only." },
            },
          ],
          isLoading: false,
          isError: false,
          refetch: vi.fn(),
        };
      }
      return { data: [], isLoading: false, isError: false, refetch: vi.fn() };
    });

    renderWithSuspense(<ProjectReportsPage params={params()} />);

    const mdButton = await screen.findByRole("button", { name: /\.MD/i });
    fireEvent.click(mdButton);

    await waitFor(() => expect(captured.length).toBe(1));
    const md = await captured[0].text();
    expect(captured[0].type).toBe("text/markdown");
    expect(md).toContain("**Overall Score**: N/A / 100");
    expect(md).toContain("- None recorded");
    expect(md).toContain("No architecture breakdown recorded.");
  });

  it("shows the project reports error state and retries queries", async () => {
    const refetchEvaluations = vi.fn();
    mockUseQuery.mockImplementation((opts: { queryKey: unknown[] }) => {
      if (opts.queryKey[0] === "projectSpecificEvaluations") {
        return {
          data: undefined,
          isLoading: false,
          isError: true,
          refetch: refetchEvaluations,
        };
      }
      return { data: [], isLoading: false, isError: false, refetch: vi.fn() };
    });

    renderWithSuspense(<ProjectReportsPage params={params()} />);

    expect(
      await screen.findByText("Unable to load project reports."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));
    expect(refetchEvaluations).toHaveBeenCalledTimes(1);
  });

  // ── Project roadmap ────────────────────────────────────────────────

  it("toggles task status and preserves the updateRoadmap payload", async () => {
    const updateRoadmap = {
      mutateAsync: vi.fn().mockResolvedValue({}),
      isPending: false,
    };
    mockUseRoadmaps.mockReturnValue({
      roadmapsQuery: {
        data: [
          {
            id: "r-1",
            milestones: [
              {
                title: "Phase One",
                objective: "Ship MVP",
                tasks: [
                  { title: "Task A", status: "pending", estimated_days: 2 },
                ],
              },
            ],
          },
        ],
        isLoading: false,
        isError: false,
      },
      createRoadmap: { mutateAsync: vi.fn(), isPending: false },
      updateRoadmap,
    } as never);

    renderWithSuspense(<ProjectRoadmapPage params={params()} />);

    const progress = await screen.findByRole("progressbar", {
      name: "Phase One progress",
    });
    expect(progress).toHaveAttribute("aria-valuenow", "0");

    fireEvent.click(
      screen.getByRole("button", { name: /Task A: pending/i }),
    );

    await waitFor(() =>
      expect(updateRoadmap.mutateAsync).toHaveBeenCalledWith({
        roadmapId: "r-1",
        data: {
          milestones: [
            {
              title: "Phase One",
              objective: "Ship MVP",
              tasks: [
                { title: "Task A", status: "in_progress", estimated_days: 2 },
              ],
            },
          ],
        },
      }),
    );
    expect(mockToastSuccess).toHaveBeenCalledWith("Task marked as In Progress");
  });

  it("generates an AI roadmap with the preserved API payload", async () => {
    const updateRoadmap = {
      mutateAsync: vi.fn().mockResolvedValue({}),
      isPending: false,
    };
    mockUseIdea.mockReturnValue({
      ideasQuery: {
        data: [
          {
            id: "i-1",
            title: "Idea One",
            industry: "SaaS",
            problem_statement: "Problem",
            solution_description: "Solution",
            target_users: "Founders",
          },
        ],
        isLoading: false,
      },
    } as never);
    mockUseRoadmaps.mockReturnValue({
      roadmapsQuery: {
        data: [{ id: "r-1", milestones: [{ title: "Phase", objective: "Obj", tasks: [] }] }],
        isLoading: false,
        isError: false,
      },
      createRoadmap: { mutateAsync: vi.fn(), isPending: false },
      updateRoadmap,
    } as never);

    renderWithSuspense(<ProjectRoadmapPage params={params()} />);

    fireEvent.click(
      await screen.findByRole("button", { name: /Regenerate with Groq/i }),
    );

    await waitFor(() =>
      expect(mockPost).toHaveBeenCalledWith("/ai/roadmap", {
        project_id: "p-1",
        idea_id: "i-1",
        title: "Idea One",
        category: "SaaS",
        problem_statement: "Problem",
        solution_description: "Solution",
        target_users: "Founders",
        provider: "groq",
        model: "llama-3.3-70b-versatile",
      }),
    );
    expect(updateRoadmap.mutateAsync).toHaveBeenCalledWith({
      roadmapId: "r-1",
      data: {
        milestones: [
          {
            title: "Generated Phase",
            objective: "Objective",
            tasks: [{ title: "Generated Task", status: "pending" }],
          },
        ],
      },
    });
  });

  it("shows a clear message when the processing page has no job id", () => {
    renderWithSuspense(<ProcessingPage />);
    expect(
      screen.getByRole("heading", { name: "No Job ID provided" }),
    ).toBeInTheDocument();
  });

  it("renders completed evaluation results without inventing missing dimension scores", async () => {
    mockUseQuery.mockReturnValue({
      data: [
        {
          id: "eval-1",
          status: "COMPLETED",
          result_payload: {
            dimensions: { innovation: 80 },
            strengths: ["Clear niche"],
            weaknesses: ["Small team"],
            architecture_breakdown: "Modular monolith",
          },
        },
      ],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    renderWithSuspense(<ProjectAnalysisPage params={params()} />);

    expect(
      await screen.findByRole("heading", { name: "Evaluation Complete" }),
    ).toBeInTheDocument();
    expect(screen.getByText("80/100")).toBeInTheDocument();
    expect(screen.queryByText("75/100")).toBeNull();
    expect(screen.getAllByText("N/A").length).toBeGreaterThan(0);
  });

  it("shows the failed processing state and retries the evaluation", () => {
    mockUseSearchParams.mockReturnValue(new URLSearchParams("jobId=job-1"));
    const retry = vi.fn();
    mockUseEvaluationPolling.mockReturnValue({
      statusQuery: {
        data: { status: "failed", error_message: "Worker crashed" },
        isLoading: false,
        isError: false,
      },
      retryMutation: { mutate: retry, isPending: false },
    });

    renderWithSuspense(<ProcessingPage />);

    expect(screen.getByRole("status")).toHaveTextContent("Evaluation Failed");
    expect(screen.getByText("Worker crashed")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Retry Evaluation/i }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
