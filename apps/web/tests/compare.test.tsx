import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import ComparePage from "../app/(dashboard)/compare/page";

const mockUseProjects = vi.fn();
const mockUseIdea = vi.fn();
const mockPost = vi.fn();

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));

vi.mock("../hooks/useIdea", () => ({
  useIdea: (...args: unknown[]) => mockUseIdea(...args),
}));

vi.mock("../lib/api/client", () => ({
  useApiClient: () => ({ post: mockPost }),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function idea(id: string, title: string) {
  return {
    id,
    title,
    problem_statement: `Problem ${id}`,
    stage: "idea",
    project_id: "p-1",
  };
}

const comparisonResponse = {
  compared_count: 2,
  highest_score_idea_id: "i-1",
  dimension_labels: {
    innovation: "Innovation",
    market_potential: "Market Potential",
  },
  ideas: [
    {
      idea_id: "i-1",
      project_id: "p-1",
      title: "Idea One",
      completeness_score: 80,
      evaluation_status: "evaluated",
      overall_score: 88,
      score_delta: 0,
      rank: 1,
      dimensions: { innovation: 90, market_potential: 86 },
    },
    {
      idea_id: "i-2",
      project_id: "p-1",
      title: "Idea Two",
      completeness_score: 60,
      evaluation_status: "unevaluated",
      dimensions: {},
    },
  ],
};

describe("ComparePage (Phase 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProjects.mockReturnValue({
      projectsQuery: {
        data: { items: [{ id: "p-1", title: "Project One", slug: "project-one" }] },
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      },
    } as never);
    mockUseIdea.mockReturnValue({
      ideasQuery: {
        data: [idea("i-1", "Idea One"), idea("i-2", "Idea Two"), idea("i-3", "Idea Three")],
        isLoading: false,
        isError: false,
      },
    } as never);
    mockPost.mockResolvedValue({ data: comparisonResponse });
  });

  it("renders the heading and idea selection controls", () => {
    render(<ComparePage />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("heading", { level: 1, name: "Compare Startup Ideas" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Idea One/i })).toBeInTheDocument();
    expect(screen.getByText("0 / 5 Selected")).toBeInTheDocument();
  });

  it("gives the model and project selectors accessible names", () => {
    render(<ComparePage />, { wrapper: createWrapper() });

    expect(screen.getByRole("combobox", { name: "Comparison model" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Select project" })).toBeInTheDocument();
  });

  it("toggles idea selection with aria-pressed", () => {
    render(<ComparePage />, { wrapper: createWrapper() });

    const first = screen.getByRole("button", { name: /Idea One/i });
    fireEvent.click(first);
    expect(first).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1 / 5 Selected")).toBeInTheDocument();

    fireEvent.click(first);
    expect(first).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("0 / 5 Selected")).toBeInTheDocument();
  });

  it("limits selection to five ideas", () => {
    mockUseIdea.mockReturnValue({
      ideasQuery: {
        data: [1, 2, 3, 4, 5, 6].map((n) => idea(`i-${n}`, `Idea ${n}`)),
        isLoading: false,
        isError: false,
      },
    } as never);
    render(<ComparePage />, { wrapper: createWrapper() });

    for (const n of [1, 2, 3, 4, 5]) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`Idea ${n}`, "i") }));
    }
    expect(screen.getByText("5 / 5 Selected")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Idea 6/i }));
    expect(
      screen.getByText("Maximum 5 ideas can be compared at once."),
    ).toBeInTheDocument();
    expect(screen.getByText("5 / 5 Selected")).toBeInTheDocument();
  });

  it("requires at least two ideas before comparing", () => {
    render(<ComparePage />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: /Idea One/i }));
    const compareButton = screen.getByRole("button", { name: /Compare.*Ideas/i });
    expect(compareButton).toBeDisabled();

    fireEvent.click(compareButton);
    expect(mockPost).not.toHaveBeenCalled();
  });

  it("posts selected idea ids and model to /evaluations/compare", async () => {
    render(<ComparePage />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: /Idea One/i }));
    fireEvent.click(screen.getByRole("button", { name: /Idea Two/i }));
    fireEvent.click(screen.getByRole("button", { name: /Compare.*Ideas/i }));

    await waitFor(() =>
      expect(mockPost).toHaveBeenCalledWith("/evaluations/compare", {
        idea_ids: ["i-1", "i-2"],
        model: "llama-3.3-70b-versatile",
      }),
    );
  });

  it("renders comparison results and highest score winner", async () => {
    render(<ComparePage />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: /Idea One/i }));
    fireEvent.click(screen.getByRole("button", { name: /Idea Two/i }));
    fireEvent.click(screen.getByRole("button", { name: /Compare.*Ideas/i }));

    await waitFor(() =>
      expect(screen.getByText("Highest Evaluated Score")).toBeInTheDocument(),
    );
    expect(screen.getAllByText("Idea One").length).toBeGreaterThan(0);
    expect(screen.getByText("88")).toBeInTheDocument();
    expect(screen.getByText("Unevaluated")).toBeInTheDocument();
    expect(screen.getByText("Innovation")).toBeInTheDocument();
    expect(screen.getByText("Market Potential")).toBeInTheDocument();
    expect(screen.getAllByText("90").length).toBeGreaterThan(0);
  });

  it("shows the error message when comparison fails", async () => {
    mockPost.mockRejectedValue({
      response: { data: { detail: "Comparison service unavailable." } },
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ComparePage />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: /Idea One/i }));
    fireEvent.click(screen.getByRole("button", { name: /Idea Two/i }));
    fireEvent.click(screen.getByRole("button", { name: /Compare.*Ideas/i }));

    await waitFor(() =>
      expect(screen.getByText("Comparison service unavailable.")).toBeInTheDocument(),
    );
    consoleError.mockRestore();
  });

  it("shows the projects loading state", () => {
    mockUseProjects.mockReturnValue({
      projectsQuery: { data: undefined, isLoading: true, isError: false, refetch: vi.fn() },
    } as never);
    render(<ComparePage />, { wrapper: createWrapper() });

    expect(screen.getByText("Loading workspace projects...")).toBeInTheDocument();
  });

  it("shows the projects error state and retries", () => {
    const refetch = vi.fn();
    mockUseProjects.mockReturnValue({
      projectsQuery: { data: undefined, isLoading: false, isError: true, refetch },
    } as never);
    render(<ComparePage />, { wrapper: createWrapper() });

    expect(screen.getByText("Unable to load projects")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows the empty ideas state with a link to add ideas", () => {
    mockUseIdea.mockReturnValue({
      ideasQuery: { data: [], isLoading: false, isError: false },
    } as never);
    render(<ComparePage />, { wrapper: createWrapper() });

    const container = screen.getByText("No Ideas in Selected Project").closest("div")
      ?.parentElement as HTMLElement;
    expect(within(container).getByRole("link", { name: /Add New Idea/i })).toHaveAttribute(
      "href",
      "/projects/project-one/idea",
    );
  });
});
