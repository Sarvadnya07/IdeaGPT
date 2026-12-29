import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import RoadmapPage from "../app/(dashboard)/roadmap/page";
import TechStackPage from "../app/(dashboard)/tech-stack/page";
import PRDGeneratorPage from "../app/(dashboard)/prd-generator/page";
import StrategyLabPage from "../app/(dashboard)/strategy-lab/page";

const mockUseProjects = vi.fn();
const mockUseIdea = vi.fn();
const mockUseRoadmaps = vi.fn();
const mockUseIdeaSubmission = vi.fn();
const mockUseLabArtifact = vi.fn();
const mockPost = vi.fn();

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));
vi.mock("../hooks/useIdea", () => ({
  useIdea: (...args: unknown[]) => mockUseIdea(...args),
}));
vi.mock("../hooks/useRoadmaps", () => ({
  useRoadmaps: (...args: unknown[]) => mockUseRoadmaps(...args),
}));
vi.mock("../hooks/useIdeaSubmission", () => ({
  useIdeaSubmission: (...args: unknown[]) => mockUseIdeaSubmission(...args),
}));
vi.mock("../hooks/useLabArtifact", () => ({
  useLabArtifact: (...args: unknown[]) => mockUseLabArtifact(...args),
}));
vi.mock("../lib/api/client", () => ({
  useApiClient: () => ({ post: mockPost, get: vi.fn() }),
}));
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

const project = {
  id: "p-1",
  title: "Project One",
  category: "B2B SaaS",
  description: "Founders need faster validation",
};

const idea = {
  id: "i-1",
  title: "Idea One",
  industry: "Fintech",
  problem_statement: "Problem statement",
  solution_description: "Solution description",
};

function setupProjects() {
  mockUseProjects.mockReturnValue({
    projectsQuery: { data: { items: [project] }, isLoading: false, isError: false },
  });
}

const prdResponse = {
  title: "Test PRD",
  version: "v1.0.0",
  status: "APPROVED",
  category: "B2B SaaS",
  target_users: "Founders",
  executive_summary: "Summary text",
  problem_definition: {
    core_problem: "Core problem",
    current_alternatives: ["Spreadsheets"],
    why_now: "Because now",
  },
  user_personas: [{ persona: "Founder", need: "Speed" }],
  functional_requirements: [
    { id: "FR-1", feature: "Login", priority: "P0", description: "Sign in" },
  ],
  non_functional_requirements: [
    { id: "NFR-1", category: "Security", target: "<100ms" },
  ],
  success_metrics: [{ metric: "Activation", target: "40%" }],
};

beforeEach(() => {
  vi.clearAllMocks();
  setupProjects();
});

describe("Planning tools (Batch C)", () => {
  it("generates an AI roadmap and creates it when none exists", async () => {
    const createRoadmap = { mutateAsync: vi.fn().mockResolvedValue({}) };
    const updateRoadmap = { mutateAsync: vi.fn().mockResolvedValue({}), isPending: false };
    const deleteRoadmap = { mutateAsync: vi.fn() };
    mockUseRoadmaps.mockReturnValue({
      roadmapsQuery: { data: [], isLoading: false },
      createRoadmap,
      updateRoadmap,
      deleteRoadmap,
    });
    mockUseIdea.mockReturnValue({ ideasQuery: { data: [idea] } });
    const generated = [
      { title: "Phase 1", objective: "Validate", tasks: [] },
    ];
    mockPost.mockResolvedValue({ data: { milestones: generated } });

    render(<RoadmapPage />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: /Generate AI Roadmap/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/roadmap",
        expect.objectContaining({
          project_id: "p-1",
          idea_id: "i-1",
          title: "Idea One",
          category: "Fintech",
          provider: "groq",
          model: "llama-3.3-70b-versatile",
        }),
      );
    });
    await waitFor(() => {
      expect(createRoadmap.mutateAsync).toHaveBeenCalledWith({
        milestones: generated,
        status: "active",
      });
    });
    expect(updateRoadmap.mutateAsync).not.toHaveBeenCalled();
  });

  it("toggles roadmap task status and adds a milestone with labeled dialog fields", async () => {
    const roadmap = {
      id: "r-1",
      project_id: "p-1",
      status: "active",
      milestones: [
        {
          title: "Phase 1",
          objective: "Validate",
          tasks: [{ title: "Run interviews", estimated_days: 5, status: "pending" }],
        },
      ],
    };
    const updateRoadmap = { mutateAsync: vi.fn().mockResolvedValue({}), isPending: false };
    mockUseRoadmaps.mockReturnValue({
      roadmapsQuery: { data: [roadmap], isLoading: false },
      createRoadmap: { mutateAsync: vi.fn() },
      updateRoadmap,
      deleteRoadmap: { mutateAsync: vi.fn() },
    });
    mockUseIdea.mockReturnValue({ ideasQuery: { data: [idea] } });

    render(<RoadmapPage />, { wrapper: createWrapper() });

    fireEvent.click(
      screen.getByRole("button", { name: /Run interviews: pending/i }),
    );
    await waitFor(() => {
      expect(updateRoadmap.mutateAsync).toHaveBeenCalledWith({
        roadmapId: "r-1",
        data: {
          milestones: [
            expect.objectContaining({
              tasks: [expect.objectContaining({ status: "in_progress" })],
            }),
          ],
        },
      });
    });

    fireEvent.click(screen.getByRole("button", { name: /Add Milestone/i }));
    const dialog = screen.getByRole("dialog", { name: "Add Milestone" });
    expect(dialog).toBeDefined();
    fireEvent.change(screen.getByLabelText(/Milestone Title/i), {
      target: { value: "Phase 2" },
    });
    fireEvent.change(screen.getByLabelText(/^Initial Task$/i), {
      target: { value: "Launch beta" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save Milestone/i }));

    await waitFor(() => {
      expect(updateRoadmap.mutateAsync).toHaveBeenLastCalledWith({
        roadmapId: "r-1",
        data: {
          milestones: [
            expect.objectContaining({ title: "Phase 1" }),
            expect.objectContaining({
              title: "Phase 2",
              tasks: [
                expect.objectContaining({
                  title: "Launch beta",
                  status: "pending",
                }),
              ],
            }),
          ],
        },
      });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("fetches the tech stack for the active project and regenerates on focus change", async () => {
    mockPost.mockResolvedValue({
      data: {
        title: "Project One Stack",
        category: "B2B SaaS",
        focus: "balanced",
        frontend: { framework: "Next.js" },
        backend: { api: "FastAPI" },
        database_and_caching: { primary: "Postgres" },
        ai_and_ml: { gateway: "LiteLLM" },
        devops_and_security: { ci: "GitHub Actions" },
        architectural_tradeoffs: [
          { decision: "Monolith", pros: "Fast", cons: "Coupling" },
        ],
      },
    });

    render(<TechStackPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/tech-stack",
        expect.objectContaining({
          title: "Project One",
          category: "B2B SaaS",
          focus: "balanced",
          project_id: "p-1",
          provider: "groq",
          model: "llama-3.3-70b-versatile",
        }),
      );
    });

    expect(await screen.findByText("Frontend Layer")).toBeDefined();
    expect(screen.getByText("Next.js")).toBeDefined();

    const group = screen.getByRole("group", { name: "Optimization focus" });
    expect(group).toBeDefined();
    expect(
      screen.getByRole("button", { name: /balanced/i }).getAttribute("aria-pressed"),
    ).toBe("true");
    const rapid = screen.getByRole("button", { name: /rapid mvp/i });
    expect(rapid.getAttribute("aria-pressed")).toBe("false");

    mockPost.mockClear();
    fireEvent.click(rapid);
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/tech-stack",
        expect.objectContaining({ focus: "rapid_mvp" }),
      );
    });
    expect(rapid.getAttribute("aria-pressed")).toBe("true");
  });

  it("generates a PRD, applies refinement instructions, copies JSON and downloads Markdown", async () => {
    mockPost.mockResolvedValue({ data: prdResponse });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    let capturedBlob: Blob | null = null;
    const createObjectURL = vi.fn((blob: Blob) => {
      capturedBlob = blob;
      return "blob:prd";
    });
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });

    render(<PRDGeneratorPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/prd",
        expect.objectContaining({
          title: "Project One",
          category: "B2B SaaS",
          project_id: "p-1",
          provider: "groq",
          model: "llama-3.3-70b-versatile",
        }),
      );
    });

    expect(await screen.findByText("Test PRD")).toBeDefined();
    expect(screen.getByText("Core problem")).toBeDefined();

    mockPost.mockClear();
    fireEvent.change(screen.getByLabelText("Refinement instruction"), {
      target: { value: "Add SSO support" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Apply & Re-run/i }));
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/prd",
        expect.objectContaining({
          problem_statement: expect.stringContaining("Additional focus: Add SSO support"),
        }),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Copy PRD JSON" }));
    expect(writeText).toHaveBeenCalledWith(JSON.stringify(prdResponse, null, 2));

    fireEvent.click(screen.getByRole("button", { name: /Download MD/i }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(capturedBlob).not.toBeNull();
    const text = await (capturedBlob as unknown as Blob).text();
    expect(text).toContain("# Test PRD");
    expect(text).toContain("## Functional Requirements");
    expect(text).toContain("| FR-1 | Login | P0 | Sign in |");
  });

  it("runs the Strategy Lab decision engine and exposes accessible view toggles", async () => {
    mockUseIdeaSubmission.mockReturnValue({
      ideasListQuery: { data: [idea], isLoading: false },
    });
    mockUseLabArtifact.mockReturnValue({
      payload: null,
      artifact: null,
      isLoading: false,
      invalidate: vi.fn().mockResolvedValue(undefined),
    });
    mockPost.mockResolvedValue({ data: null });

    render(<StrategyLabPage />, { wrapper: createWrapper() });

    const group = screen.getByRole("group", { name: "Strategy lab views" });
    expect(group).toBeDefined();
    const decisionsTab = screen.getByRole("button", { name: /Decision Overview/i });
    const actionsTab = screen.getByRole("button", { name: /Actionable Roadmap Linkage/i });
    expect(decisionsTab.getAttribute("aria-pressed")).toBe("true");
    expect(actionsTab.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(actionsTab);
    expect(actionsTab.getAttribute("aria-pressed")).toBe("true");
    expect(decisionsTab.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(
      screen.getByRole("button", { name: /Execute Decision Engine/i }),
    );
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/strategy/analyze",
        expect.objectContaining({
          project_id: "p-1",
          idea_id: "i-1",
          title: "Idea One",
          industry: "Fintech",
          problem_statement: "Problem statement",
          solution_description: "Solution description",
        }),
      );
    });
    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalled();
    });
  });
});
