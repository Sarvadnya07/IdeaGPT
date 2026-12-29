#!/usr/bin/env node
/**
 * Landing-page JS bundle budget regression guard.
 * Reads apps/web/.next/server/app/index.html after `pnpm --filter web build`.
 *
 * Baseline (2026-12-29): 19 chunks, 1034.5 KB uncompressed, Mermaid excluded.
 */

import fs from "node:fs";
import path from "node:path";

const WARN_KB = 1150;
const FAIL_KB = 1400;

const indexHtmlPath = path.resolve("apps/web/.next/server/app/index.html");
const chunksDir = path.resolve("apps/web/.next/static/chunks");

if (!fs.existsSync(indexHtmlPath)) {
  console.error(`Missing ${indexHtmlPath}. Run 'pnpm --filter web build' first.`);
  process.exit(1);
}

const html = fs.readFileSync(indexHtmlPath, "utf8");
const matches = [...new Set(html.match(/\/_next\/static\/chunks\/[^"]+\.js/g) || [])];

let totalBytes = 0;
let hasMermaid = false;

for (const ref of matches) {
  const filename = ref.split("/").pop();
  const fullPath = path.join(chunksDir, filename);
  if (!fs.existsSync(fullPath)) continue;
  const stat = fs.statSync(fullPath);
  totalBytes += stat.size;
  const content = fs.readFileSync(fullPath, "utf8");
  if (content.includes("mermaid")) {
    hasMermaid = true;
  }
}

const totalKb = Number((totalBytes / 1024).toFixed(1));
console.log(`Landing page '/': ${matches.length} JS chunks, ${totalKb} KB uncompressed, mermaid=${hasMermaid}`);

if (hasMermaid) {
  console.error("FAIL: Mermaid bundle leaked into landing page '/'. Keep Mermaid dynamically imported.");
  process.exit(1);
}

if (totalKb > FAIL_KB) {
  console.error(`FAIL: Landing JS (${totalKb} KB) exceeds hard budget (${FAIL_KB} KB).`);
  process.exit(1);
}

if (totalKb > WARN_KB) {
  console.warn(`WARN: Landing JS (${totalKb} KB) exceeds warning budget (${WARN_KB} KB).`);
} else {
  console.log(`PASS: Landing JS within budget (warn=${WARN_KB} KB, fail=${FAIL_KB} KB).`);
}
