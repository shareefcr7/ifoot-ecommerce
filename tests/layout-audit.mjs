// Layout audit: every storefront page at 6 widths. Fails on horizontal overflow, stretched images,
// or text overlapping other text/images (except deliberate overlays marked data-overlay).
//   npm run dev   then   npm run test:layout
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const OUT = new URL("../.e2e-output/layout/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const widths = [360, 390, 430, 768, 1024, 1440];
const pages = ["/", "/shop", "/collections", "/collections/high-heel-sandals", "/product/patent-slingback-crimson", "/cart", "/wishlist", "/about", "/contact", "/policies/shipping", "/admin/login"];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const problems = [];

for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  await page.addInitScript(() => sessionStorage.setItem("ifoot-intro-seen", "1"));
  for (const path of pages) {
    await page.goto(BASE + path);
    await page.waitForTimeout(400);
    // scroll through so scroll-triggered reveals finish before measuring
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 500) {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1300);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    const found = await page.evaluate(() => {
      const out = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > doc.clientWidth) out.push(`horizontal overflow ${doc.scrollWidth - doc.clientWidth}px`);

      const visible = (el) => {
        if (el.closest("header, dialog, [role=dialog], #ifoot-intro, [aria-hidden=true], [data-overlay], nextjs-portal")) return false;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return cs.visibility !== "hidden" && Number(cs.opacity) > 0.05 && r.width > 2 && r.height > 2;
      };
      const imgs = [...document.querySelectorAll("main img")].filter(visible);
      for (const img of imgs) {
        if (!img.naturalWidth) continue;
        const cs = getComputedStyle(img);
        const fit = cs.objectFit;
        // layout size (unaffected by rotation), not the on-screen bounding box
        const drift = Math.abs(parseFloat(cs.width) / parseFloat(cs.height) - img.naturalWidth / img.naturalHeight) / (img.naturalWidth / img.naturalHeight);
        if (fit === "fill" && drift > 0.03) out.push(`stretched image ${img.getAttribute("src")?.slice(0, 60)} (${(drift * 100).toFixed(0)}%)`);
      }
      const texts = [...document.querySelectorAll("main :is(h1,h2,h3,p,a,button,label,dt,dd,li,figcaption,blockquote)")]
        .filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
      // what is actually painted: clip each box by ancestors with overflow other than visible
      const clipped = (el) => {
        const r = el.getBoundingClientRect();
        let { left, top, right, bottom } = r;
        for (let a = el.parentElement; a; a = a.parentElement) {
          if (getComputedStyle(a).overflow === "visible") continue;
          const c = a.getBoundingClientRect();
          left = Math.max(left, c.left);
          top = Math.max(top, c.top);
          right = Math.min(right, c.right);
          bottom = Math.min(bottom, c.bottom);
        }
        return { left, top, right, bottom };
      };
      const boxes = [...texts.map((el) => ({ el, kind: "text" })), ...imgs.map((el) => ({ el, kind: "img" }))].map((b) => ({ ...b, r: clipped(b.el) }));
      const rotated = (el) => {
        for (let a = el; a; a = a.parentElement) {
          const t = getComputedStyle(a).transform;
          if (t.startsWith("matrix(") && Math.abs(Number(t.slice(7).split(",")[1])) > 0.01) return true;
        }
        return false;
      };
      const label = (el) => (el.tagName.toLowerCase() + ":" + (el.textContent || el.getAttribute("alt") || el.getAttribute("src") || "").trim().slice(0, 30));
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          // bounding boxes of rotated elements overstate their shape; check those images visually instead
          if (a.kind === "img" && b.kind === "img" && (rotated(a.el) || rotated(b.el))) continue;
          const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (ix > 4 && iy > 4) out.push(`overlap ${label(a.el)} ⟷ ${label(b.el)}`);
        }
      return [...new Set(out)];
    });
    for (const f of found) problems.push(`${w}px ${path}: ${f}`);
    if (["/", "/product/patent-slingback-crimson", "/shop"].includes(path) && [360, 768, 1440].includes(w))
      await page.screenshot({ path: `${OUT}${path === "/" ? "home" : path.slice(1).replaceAll("/", "_")}-${w}.png`, fullPage: true });
  }
  await page.close();
}
await browser.close();
console.log(problems.length ? problems.join("\n") : `No layout problems across ${widths.length} widths × ${pages.length} pages.`);
process.exitCode = problems.length ? 1 : 0;
