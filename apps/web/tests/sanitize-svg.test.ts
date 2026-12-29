import { describe, it, expect } from "vitest";
import { sanitizeSvg } from "@/lib/sanitize-svg";

describe("sanitizeSvg", () => {
  it("preserves safe SVG geometry and text", () => {
    const input = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="80" fill="#00c29a"/><text x="50" y="55">IdeaGPT</text></svg>`;
    const output = sanitizeSvg(input);
    expect(output).toContain("<svg");
    expect(output).toContain("<rect");
    expect(output).toContain("IdeaGPT");
  });

  it("strips script and foreignObject elements", () => {
    const input = `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><foreignObject><div>xss</div></foreignObject><circle cx="10" cy="10" r="5"/></svg>`;
    const output = sanitizeSvg(input);
    expect(output).not.toMatch(/<script/i);
    expect(output).not.toMatch(/<foreignObject/i);
    expect(output).not.toContain("alert(1)");
    expect(output).toContain("<circle");
  });

  it("strips inline event handlers on root and child nodes", () => {
    const input = `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><g onclick="alert(2)"><rect width="10" height="10" onmouseover="alert(3)"/></g></svg>`;
    const output = sanitizeSvg(input);
    expect(output).not.toMatch(/\bonload=/i);
    expect(output).not.toMatch(/\bonclick=/i);
    expect(output).not.toMatch(/\bonmouseover=/i);
    expect(output).toContain("<rect");
  });

  it("removes javascript:, vbscript:, and data: URLs while keeping https links", () => {
    const input = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><a href="javascript:alert(1)"><text>js</text></a><a xlink:href="data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;"><text>data</text></a><a href="vbscript:msgbox(1)"><text>vb</text></a><a href="https://idea-gpt-web.vercel.app"><text>ok</text></a></svg>`;
    const output = sanitizeSvg(input);
    expect(output).not.toMatch(/javascript:/i);
    expect(output).not.toMatch(/vbscript:/i);
    expect(output).not.toMatch(/data:/i);
    expect(output).toContain("https://idea-gpt-web.vercel.app");
  });

  it("rejects empty and non-SVG markup", () => {
    expect(sanitizeSvg("")).toBe("");
    expect(sanitizeSvg("<div>not svg</div>")).toBe("");
    expect(sanitizeSvg("<svg><unclosed")).toBe("");
  });
});
