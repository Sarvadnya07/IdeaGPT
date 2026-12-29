"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search as SearchIcon,
  LayoutDashboard,
  Lightbulb,
  GitCompare,
  Bookmark,
  Map,
  Layers,
  FileText,
  Presentation,
  Boxes,
  Target,
  Activity,
  TrendingUp,
  Cpu,
  UserCheck,
  GitBranch,
  Settings,
  Plus,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { useModal } from "@/providers/ModalProvider";

const QUICK_ROUTES = [
  { label: "Dashboard", href: "/dashboard", group: "Workspace", icon: LayoutDashboard },
  { label: "New Project", href: "/projects/new", group: "Actions", icon: Plus },
  { label: "Idea Analysis", href: "/ai-analysis", group: "Workspace", icon: Lightbulb },
  { label: "Compare Ideas", href: "/compare", group: "Workspace", icon: GitCompare },
  { label: "Saved Reports", href: "/reports", group: "Workspace", icon: Bookmark },
  { label: "Roadmaps", href: "/roadmap", group: "Planning", icon: Map },
  { label: "Tech Stacks", href: "/tech-stack", group: "Planning", icon: Layers },
  { label: "PRD Generator", href: "/prd-generator", group: "Planning", icon: FileText },
  { label: "Pitch Deck Generator", href: "/pitch-deck", group: "Planning", icon: Presentation },
  { label: "Blueprint Studio", href: "/architecture", group: "Planning", icon: Boxes },
  { label: "Platform Ops", href: "/analytics", group: "Operations", icon: Activity },
  { label: "Investor Analysis", href: "/investor", group: "Simulations", icon: TrendingUp },
  { label: "AI Mentor", href: "/mentor", group: "Simulations", icon: Cpu },
  { label: "Recruiter Sim", href: "/recruiter", group: "Simulations", icon: UserCheck },
  { label: "GitHub Lab", href: "/github-lab", group: "Labs", icon: GitBranch },
  { label: "Strategy Lab", href: "/strategy-lab", group: "Labs", icon: Target },
  { label: "Settings & BYOK", href: "/settings", group: "System", icon: Settings },
  { label: "Documentation", href: "/docs", group: "System", icon: BookOpen },
];

function CommandPaletteBody({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) || r.group.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  const activeItem = filtered[activeIndex];

  return (
    <div className="pt-2 space-y-3 text-foreground w-full">
      <div className="relative">
        <SearchIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="command-palette-listbox"
          aria-activedescendant={
            activeItem ? `command-option-${activeIndex}` : undefined
          }
          aria-label="Quick navigation search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((prev) =>
                filtered.length > 0 ? (prev + 1) % filtered.length : 0,
              );
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((prev) =>
                filtered.length > 0
                  ? (prev - 1 + filtered.length) % filtered.length
                  : 0,
              );
            } else if (e.key === "Enter" && activeItem) {
              e.preventDefault();
              navigate(activeItem.href);
            }
          }}
          className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          placeholder="Jump to a workspace, tool, or action..."
        />
      </div>

      <div
        id="command-palette-listbox"
        role="listbox"
        aria-label="Navigation destinations"
        className="max-h-72 overflow-y-auto space-y-1"
      >
        {filtered.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">
            No matching pages or actions.
          </p>
        ) : (
          filtered.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                id={`command-option-${idx}`}
                role="option"
                aria-selected={isActive}
                key={item.href}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => navigate(item.href)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-xs transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive
                    ? "bg-secondary text-foreground"
                    : "hover:bg-secondary/70 text-foreground/90"
                }`}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <Icon className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground">
                  {item.group}
                  <ArrowRight
                    className={`w-3 h-3 transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export function CommandPalette() {
  const { openModal, closeModal } = useModal();

  const open = React.useCallback(() => {
    openModal(<CommandPaletteBody onClose={closeModal} />);
  }, [openModal, closeModal]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        open();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Open quick navigation command palette"
        className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-background/60 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors cursor-pointer w-64 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SearchIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Search pages...</span>
        <kbd className="ml-auto inline-flex h-5 items-center gap-1 rounded border border-border bg-secondary px-1.5 font-mono text-[10px] font-medium text-foreground/85">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <button
        type="button"
        onClick={open}
        aria-label="Open quick navigation search"
        title="Search pages (⌘K)"
        className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SearchIcon className="w-4 h-4" aria-hidden="true" />
      </button>
    </>
  );
}
