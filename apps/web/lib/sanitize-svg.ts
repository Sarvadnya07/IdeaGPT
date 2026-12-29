/**
 * Client-side SVG sanitizer for rendered Mermaid diagrams.
 * Strips executable elements, event-handler attributes, and unsafe URL schemes
 * while preserving safe vector geometry and labels.
 */

const FORBIDDEN_TAGS = new Set([
  "script",
  "foreignobject",
  "iframe",
  "object",
  "embed",
  "applet",
  "meta",
  "link",
  "base",
]);

const URL_ATTRIBUTES = new Set(["href", "xlink:href", "src", "action", "formaction"]);

function isSafeUrl(value: string): boolean {
  const normalized = value.replace(/[\u0000-\u0020\u007f]+/g, "").toLowerCase();
  if (!normalized || normalized.startsWith("#")) return true;
  if (normalized.startsWith("http://") || normalized.startsWith("https://")) return true;
  if (normalized.startsWith("/") && !normalized.startsWith("//")) return true;
  if (
    normalized.startsWith("javascript:") ||
    normalized.startsWith("vbscript:") ||
    normalized.startsWith("data:")
  ) {
    return false;
  }
  return !normalized.includes(":");
}

export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== "string") return "";
  if (typeof DOMParser === "undefined") return "";

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, "image/svg+xml");
  const root = doc.documentElement;

  if (!root || root.tagName.toLowerCase() !== "svg") return "";
  if (doc.querySelector("parsererror")) return "";

  const elements = Array.from(root.querySelectorAll("*"));
  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    if (FORBIDDEN_TAGS.has(tag)) {
      el.remove();
      continue;
    }

    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (URL_ATTRIBUTES.has(name) && !isSafeUrl(attr.value)) {
        el.removeAttribute(attr.name);
      }
    }
  }

  for (const attr of Array.from(root.attributes)) {
    const name = attr.name.toLowerCase();
    if (name.startsWith("on") || (URL_ATTRIBUTES.has(name) && !isSafeUrl(attr.value))) {
      root.removeAttribute(attr.name);
    }
  }

  return new XMLSerializer().serializeToString(root);
}
