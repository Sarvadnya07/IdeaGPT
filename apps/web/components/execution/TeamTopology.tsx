"use client";

import React from "react";
import { Users, GitBranch } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Person = {
  name: string;
  role: string;
  status: "accountable" | "support" | "consulted" | "informed";
  load: number;
};

interface TeamTopologyProps {
  team?: Person[];
}

const placeholderTeam: Person[] = [
  { name: "Dana R.", role: "Product Lead", status: "accountable", load: 95 },
  { name: "Marcus C.", role: "Design Lead", status: "accountable", load: 88 },
  { name: "Priya T.", role: "FE Engineer", status: "support", load: 70 },
  { name: "Jonas K.", role: "BE Engineer", status: "support", load: 92 },
  { name: "Lena W.", role: "QA Lead", status: "support", load: 60 },
  { name: "Liam N.", role: "Data Analyst", status: "consulted", load: 45 },
  { name: "Sofia M.", role: "Support Lead", status: "informed", load: 20 },
];

export function TeamTopology({ team = placeholderTeam }: TeamTopologyProps) {
  const counts: Record<string, number> = {
    accountable: 0,
    support: 0,
    consulted: 0,
    informed: 0,
  };
  for (const person of team) {
    counts[person.status]++;
  }

  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#00C29A]" />
            <CardTitle className="text-base font-bold text-zinc-100">Team Topology</CardTitle>
          </div>
          <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px] font-mono">
            {team.length} members
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-center">
            <div className="text-xs text-zinc-400 font-medium">Accountable</div>
            <div className="text-xl font-bold text-emerald-400">{counts.accountable}</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-center">
            <div className="text-xs text-zinc-400 font-medium">Support</div>
            <div className="text-xl font-bold text-sky-400">{counts.support}</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-center">
            <div className="text-xs text-zinc-400 font-medium">Consulted</div>
            <div className="text-xl font-bold text-amber-400">{counts.consulted}</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-center">
            <div className="text-xs text-zinc-400 font-medium">Informed</div>
            <div className="text-xl font-bold text-zinc-500">{counts.informed}</div>
          </div>
        </div>

        {/* Members table */}
        <div className="space-y-2">
          {team.map((person) => {
            const statusColor =
              person.status === "accountable"
                ? "border-l-emerald-500 border-emerald-500/80 bg-emerald-950/10"
                : person.status === "support"
                  ? "border-l-sky-500 border-sky-500/80 bg-sky-950/10"
                  : person.status === "consulted"
                    ? "border-l-amber-500 border-amber-500/80 bg-amber-950/10"
                    : "border-l-zinc-600 bg-zinc-900/40";

            return (
              <div
                key={person.name}
                className={`p-3 rounded-lg border-l-[4px] ${statusColor}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-7 w-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 shrink-0">
                      {person.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-200 truncate">{person.name}</div>
                      <div className="text-xs text-zinc-400">{person.role}</div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] shrink-0 ${
                      person.status === "accountable"
                        ? "border-emerald-500/30 text-emerald-400 bg-emerald-950/20"
                        : person.status === "support"
                          ? "border-sky-500/30 text-sky-400 bg-sky-950/20"
                          : person.status === "consulted"
                            ? "border-amber-500/30 text-amber-400 bg-amber-950/20"
                            : "border-zinc-700 text-zinc-400 bg-zinc-800/40"
                    }`}
                  >
                    {person.status}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">Load</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 rounded-full bg-zinc-700/60 w-20 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          person.load > 85
                            ? "bg-rose-500"
                            : person.load > 65
                              ? "bg-amber-500"
                              : "bg-sky-500"
                        }`}
                        style={{ width: `${person.load}%` }}
                      />
                    </div>
                    <span className="font-mono text-zinc-300">{person.load}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <Button variant="outline" size="sm" className="border-zinc-700 hover:border-zinc-600">
            <GitBranch className="h-3.5 w-3.5 mr-1" />
            View Geography
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
