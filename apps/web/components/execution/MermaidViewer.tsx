"use client";

import React, { useState, useEffect, useRef } from "react";
import { Copy, Check, Download, ZoomIn, ZoomOut, RotateCcw, Code2, Eye, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { sanitizeSvg } from "@/lib/sanitize-svg";

interface MermaidViewerProps {
  chart: string;
  title?: string;
}

export const MermaidViewer: React.FC<MermaidViewerProps> = ({
  chart,
  title = "Architecture & Execution Diagram",
}) => {
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [viewMode, setViewMode] = useState<"diagram" | "code">("diagram");
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Render Mermaid diagram to SVG client-side
  useEffect(() => {
    let isMounted = true;

    async function renderChart() {
      if (!chart || typeof window === "undefined") return;

      try {
        setRenderError(null);
        const mermaid = (await import("mermaid")).default;

        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          themeVariables: {
            // Mirrors design tokens in app/globals.css for Mermaid's JS theming API.
            darkMode: true,
            background: "#101012",
            primaryColor: "#00c29a",
            primaryTextColor: "#fafafa",
            primaryBorderColor: "#00c29a",
            lineColor: "#a1a1aa",
            secondaryColor: "#18181b",
            tertiaryColor: "#101012",
          },
          securityLevel: "strict",
          flowchart: {
            curve: "basis",
            htmlLabels: false,
          },
        });

        // Clean chart string
        const cleanChart = chart.trim();
        const id = `mermaid-svg-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(id, cleanChart);

        if (isMounted) {
          setSvgContent(sanitizeSvg(svg));
        }
      } catch (err: any) {
        console.warn("Mermaid rendering warning (falling back to code viewer):", err);
        if (isMounted) {
          setRenderError(err?.message || "Diagram syntax could not be rendered as SVG");
        }
      }
    }

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  const handleCopy = () => {
    navigator.clipboard.writeText(chart);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (svgContent) {
      const blob = new Blob([svgContent], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const blob = new Blob([chart], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.mmd`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Card className="border border-border bg-card text-foreground shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/80 bg-card/40 py-3 px-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
          <CardTitle className="text-sm font-semibold text-foreground">{title}</CardTitle>
          <span className="text-[10px] font-mono uppercase bg-secondary text-primary px-2 py-0.5 rounded border border-primary/20">
            Interactive Visual Diagram
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Mode Switcher */}
          <div className="flex items-center bg-background rounded-lg p-0.5 border border-border mr-1">
            <button
              type="button"
              aria-pressed={viewMode === "diagram"}
              onClick={() => setViewMode("diagram")}
              className={`px-2 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                viewMode === "diagram" ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Diagram</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "code"}
              onClick={() => setViewMode("code")}
              className={`px-2 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                viewMode === "code" ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Code2 className="h-3 w-3" />
              <span>Source</span>
            </button>
          </div>

          {/* Zoom Controls (Diagram Mode) */}
          {viewMode === "diagram" && (
            <div className="flex items-center gap-1 border-l border-border pl-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}
                title="Zoom Out"
                aria-label="Zoom out diagram"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-[11px] font-mono text-muted-foreground px-1 min-w-9 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => setZoom((z) => Math.min(2.0, z + 0.15))}
                title="Zoom In"
                aria-label="Zoom in diagram"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => setZoom(1)}
                title="Reset Zoom"
                aria-label="Reset diagram zoom"
              >
                <RotateCcw className="h-3 w-3" />
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground ml-1"
            onClick={handleCopy}
            title="Copy Mermaid Code"
            aria-label={copied ? "Mermaid code copied" : "Copy Mermaid code"}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            onClick={handleDownloadSvg}
            title="Download Diagram (SVG/MMD)"
            aria-label="Download diagram"
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6 bg-background min-h-80 flex items-center justify-center overflow-auto relative">
        {viewMode === "code" || (renderError && !svgContent) ? (
          <div className="w-full space-y-3">
            {renderError && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-950/30 border border-amber-500/20 text-amber-300 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Showing formatted Mermaid source code representation.</span>
              </div>
            )}
            <pre className="p-5 rounded-xl bg-background border border-border text-xs font-mono text-primary w-full overflow-x-auto leading-relaxed shadow-inner">
              {chart}
            </pre>
          </div>
        ) : svgContent ? (
          <div
            ref={containerRef}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
              transition: "transform 0.15s ease-out",
            }}
            className="w-full flex justify-center py-4 [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:rounded-xl [&_svg]:filter [&_svg]:drop-shadow-md"
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />
        ) : (
          <pre className="p-5 rounded-xl bg-background border border-border text-xs font-mono text-primary w-full overflow-x-auto leading-relaxed shadow-inner">
            {chart}
          </pre>
        )}
      </CardContent>
    </Card>
  );
};
