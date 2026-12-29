import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import InvestorLabPage from "../app/(dashboard)/investor/page";
import MentorLabPage from "../app/(dashboard)/mentor/page";
import PitchDeckPage from "../app/(dashboard)/pitch-deck/page";
import RecruiterLabPage from "../app/(dashboard)/recruiter/page";
import GithubLabPage from "../app/(dashboard)/github-lab/page";
import SettingsPage from "../app/(dashboard)/settings/page";

const mockUseProjects = vi.fn();
const mockUseLabArtifact = vi.fn();
const mockUseAICredentials = vi.fn();
const mockUseAIProviders = vi.fn();
const mockPost = vi.fn();
const mockGet = vi.fn();
const mockPatch = vi.fn();

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock("../hooks/useProjects", () => ({
  useProjects: (...args: unknown[]) => mockUseProjects(...args),
}));
vi.mock("../hooks/useLabArtifact", () => ({
  useLabArtifact: (...args: unknown[]) => mockUseLabArtifact(...args),
}));
vi.mock("../hooks/useAICredentials", () => ({
  useAICredentials: (...args: unknown[]) => mockUseAICredentials(...args),
}));
vi.mock("../hooks/useAIProviders", () => ({
  useAIProviders: (...args: unknown[]) => mockUseAIProviders(...args),
}));
vi.mock("../lib/api/client", () => ({
  useApiClient: () => ({ post: mockPost, get: mockGet, patch: mockPatch }),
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
  description: "Project description",
};

function setupArtifact(payload: unknown = null) {
  const invalidate = vi.fn().mockResolvedValue(undefined);
  mockUseLabArtifact.mockReturnValue({
    payload,
    artifact: null,
    isLoading: false,
    invalidate,
  });
  return invalidate;
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  mockUseProjects.mockReturnValue({
    projectsQuery: { data: { items: [project] }, isLoading: false, isError: false },
  });
  setupArtifact();
});

describe("Business and presentation tools (Batch D)", () => {
  it("runs the investor analysis with the active project and shows the restored result", async () => {
    mockPost.mockResolvedValue({
      data: {
        valuation_range: {
          pre_money_min_usd: 4000000,
          pre_money_max_usd: 6000000,
          target_raise_usd: 1500000,
          dilution_pct: 20,
          methodology: "Comparable deals",
        },
        investor_scorecard: {
          market_opportunity: 80,
          team_and_execution: 75,
          defensibility_moat: 70,
          unit_economics: 65,
          overall_investability: 72,
        },
        funding_stages: [],
        cap_table_simulation: [],
        risk_matrix: [],
        elevator_pitch: "A concise investor pitch.",
      },
    });

    render(<InvestorLabPage />, { wrapper: createWrapper() });
    fireEvent.click(screen.getByRole("button", { name: /Generate VC Report/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/labs/investor",
        expect.objectContaining({
          project_id: "p-1",
          title: "Project One",
          category: "B2B SaaS",
          target_raise: "$1.5M Seed",
        }),
      );
    });
    expect(await screen.findByText(/A concise investor pitch/i)).toBeDefined();
    expect(mockToastSuccess).toHaveBeenCalledWith(
      "Institutional Investor Analysis generated successfully!",
    );
  });

  it("starts a mentor advisory session for the active project", async () => {
    mockPost.mockResolvedValue({ data: null });

    render(<MentorLabPage />, { wrapper: createWrapper() });
    fireEvent.click(screen.getByRole("button", { name: /Start Advisory Session/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/labs/mentor",
        expect.objectContaining({
          project_id: "p-1",
          title: "Project One",
          category: "B2B SaaS",
        }),
      );
    });
    expect(mockToastSuccess).toHaveBeenCalledWith(
      "Founder Mentoring Session synthesized successfully!",
    );
  });

  it("navigates pitch deck slides, copies a slide and exports Markdown with tuning values", async () => {
    const deck = {
      title: "Project One Deck",
      category: "B2B SaaS",
      slides: [
        { slide_number: 1, title: "Problem", headline: "The pain", bullet_points: ["Bullet A"] },
        { slide_number: 2, title: "Solution", headline: "The fix", bullet_points: ["Bullet B"] },
      ],
    };
    mockPost.mockResolvedValue({ data: deck });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    let capturedBlob: Blob | null = null;
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn((blob: Blob) => {
        capturedBlob = blob;
        return "blob:deck";
      }),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });

    render(<PitchDeckPage />, { wrapper: createWrapper() });

    expect(
      await screen.findByRole("heading", { level: 2, name: "Problem" }),
    ).toBeDefined();
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/pitch-deck",
        expect.objectContaining({
          title: "Project One",
          project_id: "p-1",
          provider: "groq",
          model: "llama-3.3-70b-versatile",
        }),
      );
    });

    const slideOne = screen.getByRole("button", { name: /1 Problem The pain/i });
    const slideTwo = screen.getByRole("button", { name: /2 Solution The fix/i });
    expect(slideOne.getAttribute("aria-pressed")).toBe("true");
    expect(slideTwo.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(screen.getByRole("heading", { level: 2, name: "Solution" })).toBeDefined();
    expect(slideTwo.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: /Previous/ }));
    expect(screen.getByRole("heading", { level: 2, name: "Problem" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /Copy Slide/i }));
    expect(writeText).toHaveBeenCalledWith(
      "Slide 1: Problem\nThe pain\n\nBullet A",
    );

    fireEvent.click(screen.getByRole("button", { name: /Export MD/i }));
    expect(capturedBlob).not.toBeNull();
    const markdown = await (capturedBlob as unknown as Blob).text();
    expect(markdown).toContain("# Project One Deck — 10-Slide Investor Pitch Deck");
    expect(markdown).toContain("## Slide 2: Solution");
    expect(markdown).toContain("- Bullet B");

    mockPost.mockClear();
    fireEvent.change(screen.getByLabelText("Target raise amount"), {
      target: { value: "$3M Seed Plus" },
    });
    fireEvent.change(screen.getByLabelText("Custom pitch angle"), {
      target: { value: "Enterprise expansion" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Re-tune/i }));
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/pitch-deck",
        expect.objectContaining({
          problem: expect.stringContaining(
            "Target raise: $3M Seed Plus, angle: Enterprise expansion",
          ),
        }),
      );
    });
  });

  it("plans hiring and switches between job descriptions", async () => {
    const result = {
      hiring_roadmap: [
        {
          phase: "Phase 1",
          headcount: 2,
          roles: ["Founding Engineer"],
          key_milestone_trigger: "MVP launch",
        },
      ],
      job_descriptions: [
        {
          role_title: "Founding Engineer",
          level: "Senior",
          mission: "Build the product",
          responsibilities: ["Ship features"],
          required_skills: ["React"],
          compensation_range: { salary_usd: "$150k", equity_pct: "1.0%" },
        },
        {
          role_title: "Head of Growth",
          level: "Lead",
          mission: "Own acquisition",
          responsibilities: ["Run experiments"],
          required_skills: ["Analytics"],
          compensation_range: { salary_usd: "$140k", equity_pct: "0.8%" },
        },
      ],
      interview_scorecard: {
        cultural_values: ["Ownership"],
        technical_evaluation_probes: ["System design"],
        red_flags_to_reject: ["Poor communication"],
      },
      talent_acquisition_strategy: "Hire from founder networks first.",
    };
    mockPost.mockResolvedValue({ data: result });

    render(<RecruiterLabPage />, { wrapper: createWrapper() });
    fireEvent.click(screen.getByRole("button", { name: /Plan Hiring Blueprint/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/labs/recruiter",
        expect.objectContaining({
          project_id: "p-1",
          title: "Project One",
          category: "B2B SaaS",
        }),
      );
    });

    expect(await screen.findByText("Hire from founder networks first.")).toBeDefined();
    const group = screen.getByRole("group", { name: "Job descriptions" });
    expect(group).toBeDefined();
    const engineer = screen.getByRole("button", { name: "Founding Engineer" });
    const growth = screen.getByRole("button", { name: "Head of Growth" });
    expect(engineer.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Build the product")).toBeDefined();

    fireEvent.click(growth);
    expect(growth.getAttribute("aria-pressed")).toBe("true");
    expect(engineer.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByText("Own acquisition")).toBeDefined();
  });

  it("scaffolds a repository blueprint and switches accessible file tabs", async () => {
    const result = {
      repository_name: "project-one",
      description: "Generated repository layout",
      license: "MIT",
      directory_tree: [{ path: "src", type: "dir", description: "Source files" }],
      ci_cd_workflow: "name: CI\non: [push]",
      dockerfile: "FROM node:20-alpine",
      readme_content: "# Project One\nReadme body",
      recommended_open_source_libs: [
        { name: "Next.js", purpose: "React framework", url: "https://nextjs.org" },
      ],
    };
    mockPost.mockResolvedValue({ data: result });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<GithubLabPage />, { wrapper: createWrapper() });
    fireEvent.click(screen.getByRole("button", { name: /Scaffold Codebase/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        "/ai/labs/github",
        expect.objectContaining({
          project_id: "p-1",
          title: "Project One",
          category: "B2B SaaS",
        }),
      );
    });

    expect(await screen.findByText("Generated repository layout")).toBeDefined();
    const group = screen.getByRole("group", { name: "Repository blueprint views" });
    expect(group).toBeDefined();
    const treeTab = screen.getByRole("button", { name: /Directory Structure/i });
    const dockerTab = screen.getByRole("button", { name: /Dockerfile/i });
    const readmeTab = screen.getByRole("button", { name: /README Preview/i });
    expect(treeTab.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(dockerTab);
    expect(dockerTab.getAttribute("aria-pressed")).toBe("true");
    expect(treeTab.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByText("FROM node:20-alpine")).toBeDefined();

    fireEvent.click(readmeTab);
    expect(readmeTab.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/Readme body/)).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Copy README preview" }));
    expect(writeText).toHaveBeenCalledWith("# Project One\nReadme body");
  });

  it("saves profile and provider defaults, then saves, verifies and revokes BYOK keys", async () => {
    mockGet.mockResolvedValue({
      data: {
        id: 1,
        clerk_id: "clerk-1",
        email: "alice@example.com",
        name: "Alice",
        full_name: "Alice Doe",
        avatar: null,
        role: "user",
        timezone: "UTC",
        locale: null,
      },
    });
    mockPatch.mockResolvedValue({ data: {} });
    const saveCredential = vi.fn().mockResolvedValue({});
    const verifyCredential = vi.fn().mockResolvedValue({
      valid: true,
      message: "Connection verified",
    });
    const deleteCredential = vi.fn().mockResolvedValue({});
    const refetchProviders = vi.fn();
    mockUseAICredentials.mockReturnValue({
      credentials: [{ id: 1, provider: "groq", key_hint: "gsk_...123" }],
      saveCredential,
      verifyCredential,
      deleteCredential,
      isSaving: false,
    });
    mockUseAIProviders.mockReturnValue({ refetchProviders });

    render(<SettingsPage />, { wrapper: createWrapper() });

    const displayName = (await screen.findByLabelText("Display Name")) as HTMLInputElement;
    await waitFor(() => expect(displayName.value).toBe("Alice"));
    expect((screen.getByLabelText("Email Address (Clerk Verified)") as HTMLInputElement).value).toBe(
      "alice@example.com",
    );

    fireEvent.change(displayName, { target: { value: "Alice Updated" } });
    fireEvent.change(screen.getByLabelText("Default AI provider"), {
      target: { value: "openai" },
    });
    expect((screen.getByLabelText("Default AI model") as HTMLSelectElement).value).toBe(
      "gpt-4o",
    );
    fireEvent.click(screen.getByRole("button", { name: /Save Profile Settings/i }));

    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith("/users/me", {
        name: "Alice Updated",
        full_name: "Alice Doe",
        timezone: "UTC",
      });
    });
    expect(localStorage.getItem("ideagpt_default_provider")).toBe("openai");
    expect(localStorage.getItem("ideagpt_default_model")).toBe("gpt-4o");
    expect(mockToastSuccess).toHaveBeenCalledWith("Settings saved successfully");

    fireEvent.change(screen.getByLabelText("BYOK provider"), {
      target: { value: "gemini" },
    });
    fireEvent.change(screen.getByLabelText("API Key"), {
      target: { value: "  gemini_test_key  " },
    });
    fireEvent.click(screen.getByRole("button", { name: /Add Key/i }));
    await waitFor(() => {
      expect(saveCredential).toHaveBeenCalledWith({
        provider: "gemini",
        apiKey: "gemini_test_key",
      });
    });
    expect(refetchProviders).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Test Connectivity/i }));
    await waitFor(() => {
      expect(verifyCredential).toHaveBeenCalledWith("groq");
    });
    expect(mockToastSuccess).toHaveBeenCalledWith("Connection verified");

    fireEvent.click(screen.getByRole("button", { name: "Revoke groq API key" }));
    const revokeDialog = await screen.findByRole("dialog");
    expect(revokeDialog).toHaveTextContent(/Revoke your stored GROQ API key\?/i);
    fireEvent.click(screen.getByRole("button", { name: /Revoke Key/i }));
    await waitFor(() => {
      expect(deleteCredential).toHaveBeenCalledWith("groq");
    });
    expect(refetchProviders).toHaveBeenCalledTimes(2);
  });
});
