"use client";

import React, { useState } from "react";
import { Play, Download, RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const DEFAULT_DIAGRAM = `sequenceDiagram
  participant User
  participant IdeaGPT as IdeaGPT
  participant Research as Research Agent
  participant Evaluator as Evaluator Agent
  participant Router as AI Router

  User->>IdeaGPT: Submit startup idea
  IdeaGPT->>Router: Route to best reasoning provider
  Router-->>IdeaGPT: Provider confirmed (latency budget set)
  IdeaGPT->>Research: Collect market & competitor evidence
  Research-->>Evaluator: Structured evidence batch
  Evaluator->>Evaluator: Compute deterministic scores
  Evaluator-->>IdeaGPT: Verdict + confidence
  IdeaGPT-->>User: Present report & export`;

export function SequenceDiagramCreator() {
  const [code, setCode] = useState(DEFAULT_DIAGRAM);
  const [copied, setCopied] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "idea-sequence.mmd";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = () => {
    setGenerated(true);
    setTimeout(() => {
      setGenerated(false);
      setCode(DEFAULT_DIAGRAM);
    }, 800);
  };

  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00E5FF]" />
            <CardTitle className="text-base font-bold text-zinc-100">Sequence Diagram Creator</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-zinc-700 hover:border-zinc-600 text-zinc-300"
              onClick={handleGenerate}
              disabled={generated}
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1 ${generated ? "animate-spin" : ""}`} />
              Re-draw
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Editor */}
        <div className="relative">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full min-h-[240px] rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none focus:border-[#0284C7] transition-colors resize-y"
            spellCheck={false}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] text-zinc-500">
            <span className="text-zinc-400">Mermaid syntax —</span> renderable by any Mermaid viewer
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-zinc-200" onClick={handleCopy}>
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-zinc-200" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5 mr-1" />
              Download
            </Button>
            <Button variant="outline" size="sm" className="border-zinc-700 hover:border-zinc-600" onClick={handleGenerate} disabled={generated}>
              <Play className="h-3.5 w-3.5 mr-1" />
              Generate
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
