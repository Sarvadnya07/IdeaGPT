const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(process.cwd(), "node_modules/@playwright/test"));

const OUT = path.resolve(process.cwd(), "../../docs/direction-a-acceptance/screenshots");
fs.mkdirSync(OUT, { recursive: true });

const BASE = "http://127.0.0.1:3000/";
const viewports = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
];

async function collectMetrics(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const scroller = document.documentElement;
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > vw + 1 || r.left < -1) {
        const cs = getComputedStyle(el);
        if (cs.position === "fixed") continue;
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className && String(el.className).slice(0, 80)) || "",
          text: (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40),
          left: Math.round(r.left),
          right: Math.round(r.right),
          w: Math.round(r.width),
        });
      }
    }
    return {
      innerWidth: vw,
      innerHeight: window.innerHeight,
      dpr: window.devicePixelRatio,
      scrollWidth: scroller.scrollWidth,
      clientWidth: scroller.clientWidth,
      scrollHeight: scroller.scrollHeight,
      horizontalOverflow: scroller.scrollWidth > scroller.clientWidth + 1,
      offenders: offenders.slice(0, 15),
      nestedAnchors: document.querySelectorAll("a a").length,
      h1: document.querySelector("h1")?.textContent?.trim(),
      sectionIds: [...document.querySelectorAll("section[id]")].map((s) => s.id),
      sectionTops: [...document.querySelectorAll("section, footer")].map((s) => ({
        id: s.id || null,
        top: Math.round(s.getBoundingClientRect().top + window.scrollY),
        h: Math.round(s.getBoundingClientRect().height),
      })),
      smallTapTargets: [...document.querySelectorAll("a, button")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && (r.width < 32 || r.height < 32);
        })
        .slice(0, 20)
        .map((el) => ({
          tag: el.tagName.toLowerCase(),
          text: (el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
        })),
    };
  });
}

(async () => {
  const chromePath = path.join(process.env.LOCALAPPDATA || "", "ms-playwright", "chromium-1248", "chrome-win64", "chrome.exe");
  const browser = await chromium.launch(fs.existsSync(chromePath) ? { executablePath: chromePath } : {});
  const report = {
    timestamp: new Date().toISOString(),
    base: BASE,
    viewports: {},
    interactions: {},
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
  };

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") report.consoleErrors.push(`[${vp.name}] ${msg.text().slice(0, 300)}`);
    });
    page.on("pageerror", (err) => report.pageErrors.push(`[${vp.name}] ${String(err).slice(0, 300)}`));
    page.on("requestfailed", (req) => {
      const u = req.url();
      if (!u.includes("_next/hmr") && !u.includes("clerk")) {
        report.failedRequests.push(`[${vp.name}] ${u.slice(0, 160)} ${req.failure()?.errorText || ""}`);
      }
    });

    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1800);

    report.viewports[vp.name] = await collectMetrics(page);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-full.png`), fullPage: true });

    if (vp.name === "1440x900" || vp.name === "390x844") {
      const sections = [
        ["hero", "#product"],
        ["capabilities", "#capabilities"],
        ["how-it-works", "#how-it-works"],
        ["showcase", 'section:has(h2:has-text("Precision views"))'],
        ["why", 'section:has(h2:has-text("Built for founders"))'],
        ["use-cases", 'section:has(h2:has-text("Designed for builders"))'],
        ["tech-stack", 'div:has(> div > h3:has-text("Built with Modern Technology"))'],
        ["pricing", "#pricing"],
        ["faq", "#faq"],
        ["final-cta", 'section:has(h2:has-text("Stop Guessing"))'],
        ["footer", "footer"],
      ];
      for (const [name, sel] of sections) {
        const loc = page.locator(sel).first();
        try {
          await loc.scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
          await page.screenshot({ path: path.join(OUT, `${vp.name}-section-${name}.png`) });
        } catch (e) {
          report.viewports[vp.name][`sectionError-${name}`] = String(e).slice(0, 160);
        }
      }
      await page.evaluate(() => window.scrollTo(0, 0));
    }

    await context.close();
  }

  // Interaction checks at desktop
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);

    // Tabs
    const tabs = page.locator('[role="tab"]');
    const tabResults = [];
    const tabLabels = await tabs.allTextContents();
    for (let i = 0; i < tabLabels.length; i++) {
      await tabs.nth(i).click();
      await page.waitForTimeout(200);
      tabResults.push({
        label: tabLabels[i].trim(),
        selected: await tabs.nth(i).getAttribute("aria-selected"),
        panelText: (await page.locator('section:has(h2:has-text("Precision views")) > div:last-child').innerText()).replace(/\s+/g, " ").slice(0, 90),
      });
    }
    report.interactions.tabs = tabResults;

    // FAQ
    const faqButtons = page.locator("#faq button");
    await faqButtons.nth(1).click();
    await page.waitForTimeout(200);
    report.interactions.faq = {
      count: await faqButtons.count(),
      expandedAfterSecondClick: await faqButtons.nth(1).getAttribute("aria-expanded"),
      firstExpanded: await faqButtons.nth(0).getAttribute("aria-expanded"),
      visibleAnswer: (await page.locator("#faq").innerText()).includes("structured rubrics"),
    };

    // CTA / nav destinations
    report.interactions.links = await page.evaluate(() => ({
      nav: [...document.querySelectorAll("header a")].map((a) => ({
        text: a.textContent.trim().replace(/\s+/g, " ").slice(0, 30),
        href: a.getAttribute("href"),
      })),
      hero: [...document.querySelectorAll("#product a")].map((a) => ({
        text: a.textContent.trim().replace(/\s+/g, " ").slice(0, 30),
        href: a.getAttribute("href"),
      })),
      pricing: [...document.querySelectorAll("#pricing a")].map((a) => ({
        text: a.textContent.trim().replace(/\s+/g, " ").slice(0, 30),
        href: a.getAttribute("href"),
      })),
      footer: [...document.querySelectorAll("footer a")].map((a) => ({
        text: a.textContent.trim().replace(/\s+/g, " ").slice(0, 30),
        href: a.getAttribute("href"),
      })),
    }));

    // Pricing sourced check
    report.interactions.pricing = await page.evaluate(() => {
      const cards = [...document.querySelectorAll("#pricing .grid > div")];
      return cards.map((c) => c.innerText.replace(/\s+/g, " ").slice(0, 220));
    });

    // See How It Works anchor scroll
    const seeHow = page.locator('#product a:has-text("See How It Works")').first();
    if (await seeHow.count()) {
      await seeHow.click();
      await page.waitForTimeout(400);
      report.interactions.seeHowScrolls = page.url().endsWith("#how-it-works");
    }

    await context.close();
  }

  // Keyboard focus order on a fresh page
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
    const chain = [];
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Tab");
      chain.push(
        await page.evaluate(() => {
          const el = document.activeElement;
          if (!el) return null;
          const cs = getComputedStyle(el);
          return `${el.tagName}:${(el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 24)}|outline=${cs.outlineStyle}/${cs.outlineWidth}|shadow=${cs.boxShadow === "none" ? "none" : "yes"}`;
        })
      );
    }
    report.interactions.focusChain = chain;
    await context.close();
  }

  // Mobile menu interaction at 390
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    const toggle = page.locator('button[aria-label="Toggle mobile menu"]');
    const drawerLink = page.locator('header a[href="/#how-it-works"]').last();
    const before = await drawerLink.isVisible();
    await toggle.click();
    await page.waitForTimeout(400);
    const after = await drawerLink.isVisible();
    await page.screenshot({ path: path.join(OUT, "390x844-mobile-menu-open.png") });
    report.interactions.mobileMenu = {
      toggleVisible: await toggle.isVisible(),
      toggleBox: await toggle.boundingBox(),
      toggleExpanded: await toggle.getAttribute("aria-expanded"),
      drawerBefore: before,
      drawerAfter: after,
      drawerLinks: await page.evaluate(() =>
        [...document.querySelectorAll("header a")]
          .filter((a) => a.getBoundingClientRect().height > 0)
          .map((a) => ({ text: a.textContent.trim().replace(/\s+/g, " ").slice(0, 35), href: a.getAttribute("href") }))
      ),
    };
    await context.close();
  }

  // Reduced motion
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(900);
    report.interactions.reducedMotion = await page.evaluate(() => {
      const el = document.querySelector("#capabilities a");
      const cs = el ? getComputedStyle(el) : null;
      return {
        transitionDuration: cs?.transitionDuration,
        scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
        heroHeadlineVisible: !!document.querySelector("h1")?.getBoundingClientRect().height,
      };
    });
    await context.close();
  }

  await browser.close();
  fs.writeFileSync(path.resolve(process.cwd(), "../../docs/direction-a-acceptance/audit-direction-a-results.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ viewports: Object.fromEntries(Object.entries(report.viewports).map(([k, v]) => [k, { innerWidth: v.innerWidth, scrollWidth: v.scrollWidth, clientWidth: v.clientWidth, scrollHeight: v.scrollHeight, horizontalOverflow: v.horizontalOverflow, nestedAnchors: v.nestedAnchors, offenders: v.offenders.length, smallTapTargets: v.smallTapTargets }])), interactions: report.interactions, consoleErrors: report.consoleErrors.slice(0, 10), pageErrors: report.pageErrors.slice(0, 10), failedRequests: report.failedRequests.slice(0, 10) }, null, 2));
})();
