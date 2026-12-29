# IdeaGPT — Phase 1 Remediation Report (Local Only)

**Date:** 2026-12-26  
**Scope:** Local remediation of `BUG-06` + defense-in-depth SVG sanitization on `MermaidViewer.tsx`. Zero commits, pushes, merges, or deployments.

## Exact Files Created / Modified
1. **`apps/web/lib/sanitize-svg.ts` (new, zero new dependencies):**
   - Pure `DOMParser` SVG sanitizer stripping `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, `<applet>`, `<meta>`, `<link>`, `<base>`, all `on*` inline event handlers (on root and descendants), and unsafe URL schemes (`javascript:`, `vbscript:`, `data:`) across `href`, `xlink:href`, `src`, `action`, and `formaction`.
   - Rejects empty, non-SVG, and malformed XML (`parsererror`) inputs.
2. **`apps/web/components/execution/mermaid-diagrams/mermaid-diagrams.tsx` (`+34 / -16`):**
   - Removed missing `import "mermaid/dist/mermaid.css";` (verified absent in `mermaid@12`).
   - Added `securityLevel: "strict"` and `flowchart: { htmlLabels: false }`.
   - Passed rendered SVG through `sanitizeSvg(rendered)`.
   - Added `isMounted` guard and `try/catch` error handling.
3. **`apps/web/components/execution/MermaidViewer.tsx` (`+2 / -1`):**
   - Passed rendered Mermaid SVG through `sanitizeSvg(svg)` before `setSvgContent(...)` as belt-and-suspenders defense-in-depth alongside existing `securityLevel: "strict"`.
4. **`apps/web/tests/sanitize-svg.test.ts` (new, 5 regression tests):**
   - Safe SVG geometry/text preserved.
   - `<script>` & `<foreignObject>` stripped.
   - `onload`, `onclick`, `onmouseover` stripped on root & child nodes.
   - `javascript:`, `vbscript:`, and `data:text/html` URLs removed while preserving `https://` links.
   - Empty, non-SVG, and malformed XML rejected.

## Production Status Note
- **Production is NOT changed yet** (no commits, pushes, merges, or deployments performed).
- `BUG-05` pages remain untracked locally until separately approved for commit/PR.
- `BUG-04` (Clerk Production keys) remains deferred to Gate B.
