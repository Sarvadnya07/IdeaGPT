"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Lightbulb,
  Map,
  Layers,
  Bookmark,
  Settings,
  Plus,
  Cpu,
  UserCheck,
  GitCompare,
  GitBranch,
  TrendingUp,
  Activity,
  FileText,
  Presentation,
  Boxes,
  Target,
  X,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { IdeaGPTLogo } from "../brand/IdeaGPTLogo";

interface SidebarGroup {
  heading: string;
  items: {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const navigationGroups: SidebarGroup[] = [
  {
    heading: "Core Workspace",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Idea Analysis", href: "/ai-analysis", icon: Lightbulb },
      { name: "Compare Ideas", href: "/compare", icon: GitCompare },
      { name: "Saved Reports", href: "/reports", icon: Bookmark },
    ],
  },
  {
    heading: "Evaluation Tools",
    items: [
      { name: "Roadmaps", href: "/roadmap", icon: Map },
      { name: "Tech Stacks", href: "/tech-stack", icon: Layers },
      { name: "PRD Generator", href: "/prd-generator", icon: FileText },
      { name: "Pitch Deck Gen", href: "/pitch-deck", icon: Presentation },
      { name: "Blueprint Studio", href: "/architecture", icon: Boxes },
    ],
  },
  {
    heading: "Simulations & Operations",
    items: [
      { name: "Platform Ops", href: "/analytics", icon: Activity },
      { name: "Investor Analysis", href: "/investor", icon: TrendingUp },
      { name: "AI Mentor", href: "/mentor", icon: Cpu },
      { name: "Recruiter Sim", href: "/recruiter", icon: UserCheck },
      { name: "GitHub Lab", href: "/github-lab", icon: GitBranch },
      { name: "Strategy Lab", href: "/strategy-lab", icon: Target },
    ],
  },
];

interface SidebarContentProps {
  activeHref: string;
  pathname: string;
  onCloseMobile: () => void;
  onNewProject: () => void;
}

function SidebarInner({
  activeHref,
  pathname,
  onCloseMobile,
  onNewProject,
}: SidebarContentProps) {
  return (
    <>
      <div className="p-5 border-b border-border/80 sticky top-0 bg-card/95 backdrop-blur-md z-10">
        <Link href="/dashboard" className="block focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-lg">
          <IdeaGPTLogo size="md" variant="full" />
        </Link>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-6" aria-label="Workspace Navigation">
        {navigationGroups.map((group) => (
          <div key={group.heading} className="space-y-1.5">
            <span className="px-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              {group.heading}
            </span>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  activeHref === item.href ||
                  (item.href === "/dashboard" &&
                    pathname === "/dashboard");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onCloseMobile}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2 text-xs font-semibold rounded-xl transition-colors duration-200 group relative focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      isActive
                        ? "bg-secondary text-foreground border-l-2 border-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 transition-transform duration-200 group-hover:scale-105",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    />
                    <span className="truncate">{item.name}</span>
                    {isActive && (
                      <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(0,194,154,0.6)]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-border/60 space-y-3 bg-card sticky bottom-0 z-10">
        <Link
          href="/settings"
          onClick={onCloseMobile}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl transition-colors duration-200 text-muted-foreground hover:text-foreground hover:bg-secondary/60",
            pathname === "/settings" &&
              "bg-secondary text-foreground border-l-2 border-primary",
          )}
        >
          <Settings className="w-4 h-4 text-muted-foreground" />
          Settings
        </Link>
        <button
          type="button"
          onClick={onNewProject}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-bold text-primary-foreground bg-primary hover:bg-primary/90 active:scale-[0.98] rounded-xl transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4 text-primary-foreground" />
          New Project
        </button>
      </div>
    </>
  );
}

interface SidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export function Sidebar({ mobileMenuOpen, setMobileMenuOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const activeHref = pathname.includes("ai-analysis")
    ? "/ai-analysis"
    : pathname;

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const handleCloseMobile = () => setMobileMenuOpen(false);
  const handleNewProject = () => {
    router.push("/projects/new");
    setMobileMenuOpen(false);
  };

  return (
    <>
      <aside className="hidden lg:flex flex-col w-[260px] bg-card border-r border-border shrink-0 select-none overflow-y-auto">
        <SidebarInner
          activeHref={activeHref}
          pathname={pathname}
          onCloseMobile={handleCloseMobile}
          onNewProject={handleNewProject}
        />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Workspace navigation">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={handleCloseMobile}
          />
          <div className="relative flex flex-col w-[260px] max-w-xs h-full bg-card border-r border-border py-4 shadow-2xl animate-in slide-in-from-left duration-200 overflow-y-auto">
            <div className="absolute top-4 right-4 z-20">
              <button
                type="button"
                onClick={handleCloseMobile}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SidebarInner
              activeHref={activeHref}
              pathname={pathname}
              onCloseMobile={handleCloseMobile}
              onNewProject={handleNewProject}
            />
          </div>
        </div>
      )}
    </>
  );
}
