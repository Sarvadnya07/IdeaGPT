import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import AIAnalysisPage from "../app/(dashboard)/ai-analysis/page";

const mockUseProjects = vi.fn();
const mockUseIdeaSubmission = vi.fn();
const mockUseAIProviders = vi.fn();
const mockUseAITask = vi.fn();
const mockUseCreateAITask = vi.fn();
const mockUseQuery = vi.fn();
const mockGet = vi.fn();
const mockPost = vi.fn();
const mockSearchParams = vi.fn();

const { mockToastSuccess } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));
vi.mock("../hooks/useIdeaSubmission", () => ({
  useIdeaSubmission: (...args: unknown[]) => mockUseIdeaSubmission(...args),
}));
vi.mock("../hooks/useAIProviders", () => ({
  useAIProviders: (...args: unknown[]) => mockUseAIProviders(...args),
}));
vi.mock("../hooks/useAITask", () => ({
  useAITask: (...args: unknown[]) => mockUseAITask(...args),
  useCreateAITask: (...args: unknown[]) => mockUseCreateAITask(...args),
}));
vi.mock("../lib/api/client", () => ({
  useApiClient: () => ({ get: mockGet, post: mockPost }),
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams(),
}));
vi.mock("sonner", () => ({
  toast: { success: mockToastSuccess, error: vi.fn() },
}));
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    useQuery: (...args: unknown[]) => mockUseQuery(...args),
  };
});
vi.mock("../components/research/EvidenceBadge", () => ({
  EvidenceBadge: () => null,
}));
vi.mock("../components/research/ConfidenceIndicator", () => ({
  ConfidenceIndicator: () => null,
}));
vi.mock("../components/research/CitationsDrawer", () => ({
  CitationsDrawer: () => null,
}));
vi.mock("../components/research/ResearchStatusBanner", () => ({
  ResearchStatusBanner: () => null,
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
  slug: "project-one",
  title: "Project One",
};
const idea = {
  id: "i-1",
  title: "Idea One",
  industry: "Fintech",
  problem_statement: "Problem",
  solution_description: "Solution",
  target_users: "Founders",
};

beforeEach(() => {
  vi.clearAllMocks();
  mockSearchParams.mockReturnValue(new URLSearchParams());
  mockUseProjects.mockReturnValue({
    projectsQuery: {
      data: { items: [project] },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    },
  });
  mockUseIdeaSubmission.mockReturnValue({
    ideasListQuery: { data: [idea], isLoading: false },
  });
  mockUseAIProviders.mockReturnValue({
    providers: [{ id: "groq", name: "Groq", configured: true }],
    models: [
      { id: "llama-3.3-70b-versatile", name: "Llama", provider: "groq" },
    ],
    isLoading: false,
    isError: false,
    refetchProviders: vi.fn(),
  });
  mockUseAITask.mockReturnValue({
    task: null,
    status: null,
    isLoading: false,
    isError: false,
  });
  mockUseCreateAITask.mockReturnValue({
    mutateAsync: vi.fn().mockResolvedValue({ id: "task-1" }),
    isPending: false,
  });
  mockUseQuery.mockReturnValue({
    data: [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  });
});

describe("AI Analysis route (final verification)", () => {
  it("keeps the evaluations query contract and renders missing scores as N/A", async () => {
    const evaluations = [
      {
        id: "eval-1",
        status: "COMPLETED",
        result_payload: {
          strengths: ["Strong niche focus"],
          weaknesses: [],
          architecture_breakdown: "Modular monolith",
        },
      },
    ];
    mockGet.mockResolvedValue({ data: evaluations });
    mockUseQuery.mockReturnValue({
      data: evaluations,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<AIAnalysisPage />, { wrapper: createWrapper() });

    expect(
      await screen.findByRole("heading", {
        name: /AI Research & Intelligence Hub/i,
      }),
    ).toBeInTheDocument();

    const call = mockUseQuery.mock.calls.find(
      (args: any[]) =>
        Array.isArray(args[0]?.queryKey) &&
        args[0].queryKey[0] === "projectEvaluations",
    );
    expect(call).toBeDefined();
    expect(call![0].queryKey).toEqual(["projectEvaluations", "p-1"]);
    expect(call![0].enabled).toBe(true);
    await expect(call![0].queryFn()).resolves.toEqual(evaluations);
    expect(mockGet).toHaveBeenCalledWith("/projects/p-1/evaluations");

    expect(screen.getByText("Strong niche focus")).toBeInTheDocument();
    expect(screen.getAllByText("N/A").length).toBeGreaterThan(0);
    expect(screen.queryByText("85")).toBeNull();
  });

  it("shows project load errors with retry and evaluation errors with retry", async () => {
    const refetchProjects = vi.fn();
    mockUseProjects.mockReturnValue({
      projectsQuery: {
        data: undefined,
        isLoading: false,
        isError: true,
        refetch: refetchProjects,
      },
    });

    const { unmount } = render(<AIAnalysisPage />, { wrapper: createWrapper() });
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Unable to load projects");
    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));
    expect(refetchProjects).toHaveBeenCalledTimes(1);
    unmount();

    const refetchEvals = vi.fn();
    mockUseProjects.mockReturnValue({
      projectsQuery: {
        data: { items: [project] },
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      },
    });
    mockUseQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      refetch: refetchEvals,
    });

    render(<AIAnalysisPage />, { wrapper: createWrapper() });
    expect(
      screen.getByRole("alert"),
    ).toHaveTextContent("Unable to load evaluation results.");
    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));
    expect(refetchEvals).toHaveBeenCalledTimes(1);
  });

  it("runs grounded market research with the preserved payload and renders the result", async () => {
    mockPost.mockResolvedValue({
      data: {
        status: "GROUNDED",
        market_definition: "Growing compliance automation market",
        overall_confidence: "HIGH",
        tam_estimate: "$10B",
        target_segment: "SMB lenders",
        growth_cagr: "12%",
        key_market_drivers: ["Regulatory pressure"],
        citations: [],
      },
    });

    render(<AIAnalysisPage />, { wrapper: createWrapper() });
    await screen.findByRole("heading", {
      name: /AI Research & Intelligence Hub/i,
    });

    fireEvent.click(screen.getByRole("tab", { name: /Grounded Market/i }));
    expect(mockPost).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: /Re-run Market Research/i }),
    );

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith("/ai/market-grounded", {
        title: "Idea One",
        industry: "Fintech",
        problem_statement: "Problem",
        target_audience: "Founders",
        provider: "auto",
        model: "default",
      });
    });
    expect(
      await screen.findByText("Growing compliance automation market"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /Grounded Market/i }),
    ).toHaveAttribute("aria-selected", "true");
  });

  it("shows an inline alert when starting an async AI task fails", async () => {
    mockUseCreateAITask.mockReturnValue({
      mutateAsync: vi.fn().mockRejectedValue(new Error("queue unavailable")),
      isPending: false,
    });

    render(<AIAnalysisPage />, { wrapper: createWrapper() });
    fireEvent.click(
      await screen.findByRole("button", { name: /Dispatch Async AI Task/i }),
    );

    expect(
      await screen.findByText("Failed to start the AI task. Please retry."),
    ).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to start the AI task",
    );
  });
});
