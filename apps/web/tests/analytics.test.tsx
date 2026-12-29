import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import AnalyticsPage from "../app/(dashboard)/analytics/page";
import type { AnalyticsResponse } from "../hooks/useAnalytics";

const mockUseProjects = vi.fn();
const mockUseApiClient = vi.fn();
const mockUseQuery = vi.fn();

const { mockToastError } = vi.hoisted(() => ({
  mockToastError: vi.fn(),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));

vi.mock("../lib/api/client", () => ({
  useApiClient: () => mockUseApiClient(),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    useQuery: (...args: unknown[]) => mockUseQuery(...args),
  };
});

vi.mock("sonner", () => ({
  toast: {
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

function makeAnalytics(
  overrides: Partial<AnalyticsResponse> = {},
): AnalyticsResponse {
  return {
    time_range: "all",
    summary: {
      total_projects: 11,
      total_ideas: 22,
      total_evaluations: 55,
      total_reports: 9,
      active_projects: 3,
      draft_ideas: 7,
      completed_evaluations: 44,
      average_overall_score: 73,
    },
    projects: { total: 11, by_status: {}, by_category: {} },
    ideas: { total: 22, drafts: 7, published: 15, average_per_project: 2 },
    evaluations: {
      total: 55,
      completed: 44,
      failed: 6,
      cancelled: 5,
      average_score: 73,
      score_distribution: { "0-20": 22, "21-40": 22 },
      dimensional_averages: { clarity: 61, feasibility: 62, viability: 63 },
    },
    reports: { total: 9, by_type: {} },
    trends: [
      { date: "2026-01-01", projects_count: 1, ideas_count: 2, evaluations_count: 3 },
      { date: "2026-01-02", projects_count: 2, ideas_count: 3, evaluations_count: 4 },
    ],
    ...overrides,
  };
}

function setupProjects(projects: { id: string; title: string }[]) {
  mockUseProjects.mockReturnValue({
    projectsQuery: {
      data: { items: projects },
      isLoading: false,
      isError: false,
    },
  } as never);
}

function setupAnalytics(
  data: AnalyticsResponse | null = makeAnalytics(),
  isLoading = false,
  isError = false,
) {
  const refetch = vi.fn();
  mockUseQuery.mockReturnValue({
    data,
    isLoading,
    isError,
    refetch,
  } as never);
  return { refetch };
}

function setupApi() {
  const get = vi.fn().mockResolvedValue({ data: makeAnalytics() });
  mockUseApiClient.mockReturnValue({ get } as never);
  return get;
}

function lastQueryConfig() {
  return mockUseQuery.mock.calls[mockUseQuery.mock.calls.length - 1][0] as {
    queryKey: unknown[];
    queryFn: () => Promise<unknown>;
    staleTime?: number;
    enabled?: boolean;
  };
}

describe("AnalyticsPage (Phase 3.1)", () => {
  beforeAll(() => {
    const proto = Element.prototype as unknown as Record<string, unknown>;
    if (!proto.hasPointerCapture) proto.hasPointerCapture = () => false;
    if (!proto.setPointerCapture) proto.setPointerCapture = () => undefined;
    if (!proto.releasePointerCapture) proto.releasePointerCapture = () => undefined;
    if (!proto.scrollIntoView) proto.scrollIntoView = () => undefined;
  });

  beforeEach(() => {
    vi.clearAllMocks();
    setupProjects([]);
    setupAnalytics();
    setupApi();
  });

  it("renders the page heading and subtitle", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("heading", { level: 1, name: "Analytics & Insights" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Deterministic evaluation metrics, project velocity, score distributions, and creation trends.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Platform Intelligence & Performance"),
    ).toBeInTheDocument();
  });

  it("preserves the analytics query key, endpoint and staleTime", async () => {
    const get = setupApi();
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const config = lastQueryConfig();
    expect(config.queryKey).toEqual(["analytics", "all", undefined]);
    expect(config.staleTime).toBe(60 * 1000);

    await config.queryFn();
    expect(get).toHaveBeenCalledWith("/analytics", {
      params: { range: "all" },
    });
  });

  it("renders all five time ranges and defaults to All Time", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    for (const label of ["7 Days", "30 Days", "90 Days", "1 Year", "All Time"]) {
      expect(screen.getByRole("tab", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("tab", { name: "All Time" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "7 Days" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  const ranges: [string, string][] = [
    ["7 Days", "7d"],
    ["30 Days", "30d"],
    ["90 Days", "90d"],
    ["1 Year", "1y"],
    ["All Time", "all"],
  ];

  for (const [label, value] of ranges) {
    it(`selects ${label} and updates the analytics range`, () => {
      render(<AnalyticsPage />, { wrapper: createWrapper() });

      const tab = screen.getByRole("tab", { name: label });
      fireEvent.mouseDown(tab, { button: 0 });
      fireEvent.click(tab);

      expect(tab).toHaveAttribute("aria-selected", "true");
      if (value !== "all") {
        expect(lastQueryConfig().queryKey).toEqual([
          "analytics",
          value,
          undefined,
        ]);
      }
    });
  }

  it("uses the correct API params for a selected range", async () => {
    const get = setupApi();
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const tab = screen.getByRole("tab", { name: "30 Days" });
    fireEvent.mouseDown(tab, { button: 0 });
    fireEvent.click(tab);

    await lastQueryConfig().queryFn();
    expect(get).toHaveBeenLastCalledWith("/analytics", {
      params: { range: "30d" },
    });
  });

  it("hides the project selector when no projects exist", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("gives the project selector an explicit accessible name and defaults to All Projects", () => {
    setupProjects([{ id: "p-1", title: "Test Project" }]);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const trigger = screen.getByRole("combobox", { name: "Project filter" });
    expect(trigger).toHaveAttribute("aria-label", "Project filter");
    expect(trigger).toHaveTextContent("All Projects");
  });

  it("does not pass project_id to the API when All Projects is selected", async () => {
    setupProjects([{ id: "p-1", title: "Test Project" }]);
    const get = setupApi();
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    await lastQueryConfig().queryFn();
    expect(get).toHaveBeenCalledWith("/analytics", {
      params: { range: "all" },
    });
  });

  it("selects a specific project and passes its ID to the query and API", async () => {
    setupProjects([
      { id: "p-1", title: "Test Project" },
      { id: "p-2", title: "Second Project" },
    ]);
    const get = setupApi();
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const trigger = screen.getByRole("combobox", { name: "Project filter" });
    fireEvent.pointerDown(trigger, {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    });

    const option = await screen.findByRole("option", { name: "Test Project" });
    fireEvent.pointerUp(option, { pointerType: "mouse" });
    fireEvent.click(option);

    expect(lastQueryConfig().queryKey).toEqual(["analytics", "all", "p-1"]);

    await lastQueryConfig().queryFn();
    expect(get).toHaveBeenLastCalledWith("/analytics", {
      params: { range: "all", project_id: "p-1" },
    });
  });

  it("removes the project filter when switching back to All Projects", async () => {
    setupProjects([{ id: "p-1", title: "Test Project" }]);
    const get = setupApi();
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const open = async () => {
      const trigger = screen.getByRole("combobox", { name: "Project filter" });
      fireEvent.pointerDown(trigger, {
        button: 0,
        ctrlKey: false,
        pointerType: "mouse",
      });
    };

    await open();
    const projectOption = await screen.findByRole("option", {
      name: "Test Project",
    });
    fireEvent.pointerUp(projectOption, { pointerType: "mouse" });
    fireEvent.click(projectOption);
    expect(lastQueryConfig().queryKey).toEqual(["analytics", "all", "p-1"]);

    await open();
    const allOption = await screen.findByRole("option", {
      name: "All Projects",
    });
    fireEvent.pointerUp(allOption, { pointerType: "mouse" });
    fireEvent.click(allOption);

    expect(lastQueryConfig().queryKey).toEqual(["analytics", "all", undefined]);
    await lastQueryConfig().queryFn();
    expect(get).toHaveBeenLastCalledWith("/analytics", {
      params: { range: "all" },
    });
  });

  it("focuses the active tab when the tab list receives keyboard focus", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const tablist = screen.getByRole("tablist");
    expect(tablist).toHaveAttribute("tabindex", "0");
    fireEvent.focus(tablist);
    expect(screen.getByRole("tab", { name: "All Time" })).toHaveFocus();
  });

  it("renders summary KPIs from real data", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("Total Projects")).toBeInTheDocument();
    expect(screen.getByText("11")).toBeInTheDocument();
    expect(screen.getByText("3 active")).toBeInTheDocument();
    expect(screen.getByText("Total Ideas")).toBeInTheDocument();
    expect(screen.getByText("22")).toBeInTheDocument();
    expect(screen.getByText("15 / 7")).toBeInTheDocument();
    expect(screen.getByText("Completed Evaluations")).toBeInTheDocument();
    expect(screen.getByText("44")).toBeInTheDocument();
    expect(screen.getByText("Average Evaluation Score")).toBeInTheDocument();
    expect(
      screen.getByText((_, element) =>
        typeof element?.className === "string" &&
        element.className.includes("text-3xl") &&
        element.textContent?.replace(/\s+/g, " ").trim() === "73 / 100",
      ),
    ).toBeInTheDocument();
  });

  it("renders N/A when average score is null", () => {
    const data = makeAnalytics();
    data.summary.average_overall_score = null;
    setupAnalytics(data);

    render(<AnalyticsPage />, { wrapper: createWrapper() });

    const scoreValue = screen.getByText((_, element) =>
      typeof element?.className === "string" &&
      element.className.includes("text-3xl") &&
      element.textContent?.replace(/\s+/g, " ").trim() === "N/A",
    );
    expect(scoreValue).toBeInTheDocument();
    expect(scoreValue.textContent).not.toContain("/ 100");
  });

  it("renders trend bars, tooltips and axis labels from data.trends", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("Projects: 1")).toBeInTheDocument();
    expect(screen.getByText("Ideas: 2")).toBeInTheDocument();
    expect(screen.getByText("Evaluations: 3")).toBeInTheDocument();
    expect(screen.getByText("Projects: 2")).toBeInTheDocument();
    expect(screen.getByText("Ideas: 3")).toBeInTheDocument();
    expect(screen.getByText("Evaluations: 4")).toBeInTheDocument();
    expect(screen.getAllByText("2026-01-02").length).toBeGreaterThan(0);
    expect(screen.getAllByText("2026-01-01").length).toBeGreaterThan(0);
  });

  it("renders the trend legend with text, not color alone", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("Ideas")).toBeInTheDocument();
    expect(screen.getByText("Evaluations")).toBeInTheDocument();
  });

  it("shows the empty trend message when trends is empty", () => {
    setupAnalytics(makeAnalytics({ trends: [] }));
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText("No activity trend records in selected date range."),
    ).toBeInTheDocument();
  });

  it("computes score distribution counts and percentages", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("Score Range 0-20")).toBeInTheDocument();
    expect(screen.getByText("Score Range 21-40")).toBeInTheDocument();
    expect(screen.getAllByText("22 evaluations (50%)")).toHaveLength(2);
  });

  it("renders dimensional averages and scores", () => {
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("clarity")).toBeInTheDocument();
    expect(screen.getByText("61 / 100")).toBeInTheDocument();
    expect(screen.getByText("feasibility")).toBeInTheDocument();
    expect(screen.getByText("62 / 100")).toBeInTheDocument();
    expect(screen.getByText("viability")).toBeInTheDocument();
    expect(screen.getByText("63 / 100")).toBeInTheDocument();
  });

  it("shows the empty dimensional averages message when none exist", () => {
    const data = makeAnalytics();
    data.evaluations.dimensional_averages = {};
    setupAnalytics(data);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText(
        "Run evaluations to calculate criteria averages across dimensions.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the loading state", () => {
    setupAnalytics(null, true, false);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText("Aggregating workspace analytics..."),
    ).toBeInTheDocument();
  });

  it("shows the error state with retry", () => {
    setupAnalytics(null, false, true);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("Failed to Load Analytics")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Retry Query" }),
    ).toBeInTheDocument();
  });

  it("calls refetch when Retry Query is clicked", () => {
    const { refetch } = setupAnalytics(null, false, true);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: "Retry Query" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state when there is no data", () => {
    setupAnalytics(null);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("No Analytics Data Yet")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Create First Project" });
    expect(link).toHaveAttribute("href", "/projects/new");
  });

  it("shows the empty state when total_projects is zero", () => {
    const data = makeAnalytics();
    data.summary.total_projects = 0;
    setupAnalytics(data);
    render(<AnalyticsPage />, { wrapper: createWrapper() });

    expect(screen.getByText("No Analytics Data Yet")).toBeInTheDocument();
  });
});
