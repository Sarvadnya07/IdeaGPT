import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import ArchitecturePage from "../app/(dashboard)/architecture/page";

const mockUseProjects = vi.fn();
const mockPost = vi.fn();
const { mockToastSuccess } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));

vi.mock("@/lib/api/client", () => ({
  useApiClient: () => ({ post: mockPost }),
}));

vi.mock("sonner", () => ({
  toast: { success: mockToastSuccess, error: vi.fn() },
}));

vi.mock("../components/execution/MermaidViewer", () => ({
  MermaidViewer: ({ title }: { title: string }) => <div>{title}</div>,
}));

vi.mock("../components/execution/CloudCostEstimator", () => ({
  CloudCostEstimator: () => <div>Cloud cost estimator</div>,
}));

const blueprint = {
  title: "Project One",
  category: "B2B SaaS",
  description: "A description",
  topology: { client: "Web client", api: "API gateway" },
  mermaid_diagram: "graph TD; Client-->API;",
  api_endpoints: [
    { method: "GET", path: "/api/projects", description: "List projects" },
  ],
  database_entities: [
    { table: "projects", columns: ["id", "title"], description: "Projects table" },
  ],
  security_specifications: ["Row level security enabled"],
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("ArchitecturePage (Phase 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProjects.mockReturnValue({
      projectsQuery: {
        data: {
          items: [
            { id: "p-1", title: "Project One", category: "B2B SaaS", description: "A description" },
          ],
        },
        isLoading: false,
        isError: false,
      },
    } as never);
    mockPost.mockResolvedValue({ data: blueprint });
  });

  it("renders the heading and accessible project and model selectors", async () => {
    render(<ArchitecturePage />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("heading", { level: 1, name: "Blueprint Studio" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Select project" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "AI model" })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "System Topology & Diagram" })).toBeInTheDocument(),
    );
  });

  it("auto-fetches the blueprint for the active project with preserved payload", async () => {
    render(<ArchitecturePage />, { wrapper: createWrapper() });

    await waitFor(() =>
      expect(mockPost).toHaveBeenCalledWith("/ai/architecture", {
        title: "Project One",
        category: "B2B SaaS",
        description: "A description",
        project_id: "p-1",
        provider: "groq",
        model: "llama-3.3-70b-versatile",
      }),
    );
  });

  it("regenerates with selected model and custom focus", async () => {
    render(<ArchitecturePage />, { wrapper: createWrapper() });
    await waitFor(() => expect(mockPost).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByRole("combobox", { name: "AI model" }), {
      target: { value: "qwen/qwen3.8-27b" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Architecture focus" }), {
      target: { value: "Event-driven services" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Regenerate Blueprint with AI/i }));

    await waitFor(() =>
      expect(mockPost).toHaveBeenLastCalledWith("/ai/architecture", {
        title: "Project One",
        category: "B2B SaaS",
        description: "A description. Focus: Event-driven services",
        project_id: "p-1",
        provider: "groq",
        model: "qwen/qwen3.8-27b",
      }),
    );
    expect(mockToastSuccess).toHaveBeenCalledWith(
      "Architecture Blueprint synthesized with AI!",
    );
  });

  it("switches blueprint sections with aria-pressed state", async () => {
    render(<ArchitecturePage />, { wrapper: createWrapper() });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /API Endpoints/i })).toBeInTheDocument(),
    );

    const apiTab = screen.getByRole("button", { name: /API Endpoints/i });
    expect(apiTab).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(apiTab);

    expect(apiTab).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("RESTful API Endpoint Registry")).toBeInTheDocument();
    expect(screen.getByText("/api/projects")).toBeInTheDocument();
  });

  it("renders database and security sections from real data", async () => {
    render(<ArchitecturePage />, { wrapper: createWrapper() });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Database Entities/i })).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: /Database Entities/i }));
    expect(screen.getByText("projects")).toBeInTheDocument();
    expect(screen.getByText("Projects table")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Security & Isolation/i }));
    expect(screen.getByText("Row level security enabled")).toBeInTheDocument();
  });

  it("shows the empty blueprint state when no blueprint is returned", async () => {
    mockPost.mockResolvedValue({ data: null });
    render(<ArchitecturePage />, { wrapper: createWrapper() });

    await waitFor(() =>
      expect(screen.getByText("No Architecture Blueprint Available")).toBeInTheDocument(),
    );
  });
});
