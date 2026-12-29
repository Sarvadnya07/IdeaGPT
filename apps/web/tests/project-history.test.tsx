import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EvaluationHistoryPage from "../app/(dashboard)/projects/[slug]/history/page";

const mockUseProjects = vi.fn();
const mockUseIdea = vi.fn();
const mockUseEvaluationHistory = vi.fn();
const mockUseEvaluationComparison = vi.fn();
const mockReplace = vi.fn();
const mockSearchParams = vi.fn();

vi.mock("next/navigation", () => ({
  useParams: () => ({ slug: "project-one" }),
  useSearchParams: () => mockSearchParams(),
  useRouter: () => ({ replace: mockReplace, push: vi.fn() }),
}));
vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));
vi.mock("../hooks/useIdea", () => ({
  useIdea: (...args: unknown[]) => mockUseIdea(...args),
}));
vi.mock("../hooks/useEvaluationHistory", () => ({
  useEvaluationHistory: (...args: unknown[]) => mockUseEvaluationHistory(...args),
}));
vi.mock("../hooks/useEvaluationComparison", () => ({
  useEvaluationComparison: (...args: unknown[]) =>
    mockUseEvaluationComparison(...args),
}));

const project = { id: "p-1", slug: "project-one", title: "Project One" };
const runs = [
  {
    id: "run-1",
    status: "COMPLETED",
    score: 72,
    created_at: "2026-01-01T10:00:00Z",
    provider: "groq",
    duration_ms: 1200,
  },
  {
    id: "run-2",
    status: "COMPLETED",
    score: 85,
    created_at: "2026-01-02T10:00:00Z",
    provider: "groq",
    duration_ms: 950,
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockSearchParams.mockReturnValue(new URLSearchParams());
  mockUseProjects.mockReturnValue({
    projectsQuery: {
      data: { items: [project] },
      isLoading: false,
      isError: false,
    },
  });
  mockUseIdea.mockReturnValue({
    ideasQuery: { data: [{ id: "idea-1" }], isLoading: false },
  });
  mockUseEvaluationHistory.mockReturnValue({
    data: [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  });
  mockUseEvaluationComparison.mockReturnValue({
    data: null,
    isLoading: false,
    isError: false,
    error: null,
  });
});

describe("Project evaluation history route (final verification)", () => {
  it("shows loading status and an alert error state with retry", () => {
    mockUseEvaluationHistory.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch: vi.fn(),
    });

    const { rerender } = render(<EvaluationHistoryPage />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading evaluation history...",
    );

    const refetch = vi.fn();
    mockUseEvaluationHistory.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch,
    });
    rerender(<EvaluationHistoryPage />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to load evaluation history.",
    );
    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows an empty state that links back to project analysis", () => {
    render(<EvaluationHistoryPage />);

    expect(
      screen.getByRole("heading", { name: "Evaluation History" }),
    ).toBeInTheDocument();
    expect(screen.getByText("No Evaluation History")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start Analysis" })).toHaveAttribute(
      "href",
      "/projects/project-one/analysis",
    );
  });

  it("renders timeline runs and quick-compares into the URL-backed compare view", () => {
    mockUseEvaluationHistory.mockReturnValue({
      data: runs,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<EvaluationHistoryPage />);

    expect(screen.getByText("72")).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(screen.getAllByText("Completed").length).toBe(2);

    const timelineTab = screen.getByTestId("tab-timeline");
    const compareTab = screen.getByTestId("tab-compare");
    expect(timelineTab).toHaveAttribute("aria-pressed", "true");
    expect(compareTab).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(screen.getAllByRole("button", { name: "Compare" })[0]);

    expect(compareTab).toHaveAttribute("aria-pressed", "true");
    expect(timelineTab).toHaveAttribute("aria-pressed", "false");
    expect(mockUseEvaluationComparison).toHaveBeenLastCalledWith(
      "idea-1",
      "run-1",
      "run-2",
    );
    expect(mockReplace).toHaveBeenCalledWith(
      "/projects/project-one/history?tab=compare&a=run-1&b=run-2",
      { scroll: false },
    );
    expect(
      screen.getByTestId("evaluation-version-comparison-view"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("selector-evaluation-a")).toHaveValue("run-1");
    expect(screen.getByTestId("selector-evaluation-b")).toHaveValue("run-2");
  });

  it("restores the compare tab and selected runs from URL parameters", () => {
    mockSearchParams.mockReturnValue(
      new URLSearchParams("tab=compare&a=run-1&b=run-2"),
    );
    mockUseEvaluationHistory.mockReturnValue({
      data: runs,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<EvaluationHistoryPage />);

    expect(screen.getByTestId("tab-compare")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(mockUseEvaluationComparison).toHaveBeenLastCalledWith(
      "idea-1",
      "run-1",
      "run-2",
    );
  });
});
