import { chromium } from "playwright-core";
try { process.loadEnvFile(); } catch {}
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";

// End-to-end check of the storefront, WhatsApp checkout and admin against a running DEV server
// (dev mode so admin image upload uses local storage). It writes test orders to the database.
//   npm run dev   then   npm run test:e2e
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3000";
const OUT = new URL("../.e2e-output/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const log = (m) => console.log("✔", m);
const errors = [];

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !m.text().includes("caret-color") && errors.push(`${page.url()} console: ${m.text().slice(0, 1500)}`));
  return page;
}

// ---------- 1. Intro ----------
{
  const page = await newPage();
  await page.goto(BASE);
  await page.waitForSelector("#ifoot-intro");
  await page.waitForTimeout(1800);
  await page.screenshot({ path: OUT + "intro-1.png" });
  await page.waitForTimeout(4200);
  await page.screenshot({ path: OUT + "intro-2.png" });
  await page.getByRole("button", { name: "Skip Intro" }).click();
  await page.waitForSelector("#ifoot-intro", { state: "detached" });
  log("intro plays and Skip Intro dismisses it");
  await page.reload();
  await page.waitForTimeout(500);
  assert.equal(await page.locator("#ifoot-intro").isVisible().catch(() => false), false);
  log("intro does not replay in the same session");
  await page.screenshot({ path: OUT + "home-desktop.png", fullPage: true });
  await page.context().close();
}

// reduced motion skips intro
{
  const page = await newPage({ reducedMotion: "reduce" });
  await page.goto(BASE);
  await page.waitForTimeout(400);
  assert.equal(await page.locator("#ifoot-intro").isVisible().catch(() => false), false);
  log("reduced-motion users skip the intro");
  await page.context().close();
}

// ---------- 2. Shopping + WhatsApp checkout ----------
const shopper = await newPage();
await shopper.addInitScript(() => {
  sessionStorage.setItem("ifoot-intro-seen", "1");
  window.open = (url) => {
    window.__opened = url;
    return null;
  };
});
await shopper.goto(BASE + "/product/lace-pointed-mule-noir");
await shopper.getByRole("button", { name: "Add to Cart" }).click();
await shopper.getByRole("alert").filter({ hasText: "Please select your size" }).waitFor();
log("size is required before adding to cart");
await shopper.getByRole("radio", { name: "38" }).click();
await shopper.getByRole("button", { name: "Increase quantity" }).click();
await shopper.getByRole("button", { name: "Add to Cart" }).click();
await shopper.getByRole("dialog", { name: "Shopping bag" }).getByText("Size 38 · Black").waitFor();
log("item added with size/colour, bag drawer opens");

// second product via quick view on shop page
await shopper.goto(BASE + "/shop?q=slingback");
await shopper.locator("#main").getByText("1 style").waitFor();
await shopper.getByRole("button", { name: "Quick view Patent Slingback — Crimson" }).click();
const qv = shopper.getByRole("dialog", { name: /quick view/ });
await qv.getByRole("radio", { name: "37" }).click();
await qv.getByRole("button", { name: "Add to Cart" }).click();
log("search + quick view add to cart works");

await shopper.goto(BASE + "/cart");
await shopper.getByLabel("Size for Lace Pointed Mule — Noir").waitFor();
assert.equal(await shopper.locator("main li").count(), 2);
// change size of first line
await shopper.getByLabel("Size for Lace Pointed Mule — Noir").selectOption("39");
log("cart: size can be changed");

// persistence across reload
await shopper.reload();
await shopper.getByLabel("Size for Lace Pointed Mule — Noir").waitFor();
assert.equal(await shopper.getByLabel("Size for Lace Pointed Mule — Noir").inputValue(), "39");
log("cart persists across reloads");

await shopper.getByLabel("Full name").fill("Test Customer");
await shopper.getByLabel("Mobile number").fill("12345");
await shopper.getByLabel("Delivery address").fill("12 Beach Road, Calicut, Kerala 673001");
await shopper.getByRole("button", { name: "Order on WhatsApp" }).click();
await shopper.getByText("Enter a valid 10-digit Indian mobile number").waitFor();
assert.equal(await shopper.getByLabel("Full name").inputValue(), "Test Customer");
log("invalid phone rejected; typed details preserved");

await shopper.getByLabel("Mobile number").fill("+91 98765 43210");
await shopper.getByRole("button", { name: "Order on WhatsApp" }).click();
await shopper.getByText(/Order reference #\d+/).waitFor();
const waUrl = await shopper.evaluate(() => window.__opened);
const u = new URL(waUrl);
assert.equal(u.hostname, "wa.me");
assert.equal(u.pathname, "/918891648870");
const msg = u.searchParams.get("text");
for (const s of ["Hello iFoot Team!", "Product: Lace Pointed Mule — Noir", "Size: 39", "Quantity: 2", "Product: Patent Slingback — Crimson", "Total Amount: Rs. 2,997", "Phone: 9876543210", "Please confirm my order."])
  assert.ok(msg.includes(s), "message missing: " + s);
writeFileSync(OUT + "whatsapp-message.txt", msg);
const orderNo = Number(msg.match(/#(\d+)/)[1]);
log(`WhatsApp checkout: order #${orderNo} saved, wa.me link correct, totals from DB`);
await shopper.screenshot({ path: OUT + "checkout-success.png", fullPage: true });

// ---------- 2b. Homepage reference sections ----------
{
  const page = await newPage();
  await page.addInitScript(() => sessionStorage.setItem("ifoot-intro-seen", "1"));
  await page.goto(BASE + "/");
  const spot = page.locator("section", { has: page.locator("#deliver-title") });
  await spot.getByRole("radio", { name: "Noir" }).click();
  await spot.getByRole("button", { name: "Tap to Shop", exact: true }).click();
  await spot.getByRole("alert").filter({ hasText: "Please select your size" }).waitFor();
  await spot.getByRole("button", { name: "38", exact: true }).click();
  await spot.getByRole("button", { name: "Tap to Shop", exact: true }).click();
  await page.getByRole("dialog", { name: "Shopping bag" }).getByText("Lace Pointed Mule — Noir").waitFor();
  log("We Deliver spotlight: colour switch, size required, Tap to Shop adds to bag");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "View Collection", exact: true }).click();
  await page.waitForURL("**/collections");
  await page.goBack();
  // the wheel turns on its own; hovering it pauses it (as for a real visitor), then the wedge is clickable
  const wheel = page.locator("section", { has: page.locator("#view-collection-title") });
  await wheel.getByLabel("Collections").hover();
  await wheel.getByRole("link", { name: "High Heel Sandals" }).click();
  await page.waitForURL("**/collections/high-heel-sandals");
  await page.goBack();
  await page.getByRole("link", { name: "Out Now — Shop New" }).click();
  await page.waitForURL("**/shop?flag=new");
  log("View Collection, wheel wedges and Out Now CTAs navigate");
  await page.context().close();
}

// ---------- 3. Admin ----------
const admin = await newPage();
await admin.goto(BASE + "/admin");
await admin.waitForURL("**/admin/login");
log("admin is protected (redirects to login)");
await admin.getByLabel("Email").fill(process.env.ADMIN_EMAIL);
await admin.getByLabel("Password").fill("wrong-password");
await admin.getByRole("button", { name: "Sign in" }).click();
await admin.getByText("Incorrect email or password").waitFor();
await admin.getByLabel("Email").fill(process.env.ADMIN_EMAIL);
await admin.getByLabel("Password").fill(process.env.ADMIN_PASSWORD);
await admin.getByRole("button", { name: "Sign in" }).click();
await admin.waitForURL(BASE + "/admin");
await admin.getByText(`#${orderNo}`).first().waitFor();
log("admin login works; new order visible on dashboard");
await admin.screenshot({ path: OUT + "admin-dashboard.png", fullPage: true });

await admin.goto(BASE + "/admin/orders");
await admin.getByText(`#${orderNo}`).click();
const orderCard = admin.locator("details", { hasText: `#${orderNo}` });
await orderCard.getByLabel("Order status").selectOption("CONFIRMED");
await orderCard.getByRole("button", { name: "Update" }).click();
await orderCard.locator("summary").getByText("CONFIRMED").waitFor();
log("order status updated to CONFIRMED");

// quick price/discount update -> storefront cache invalidated
await admin.goto(BASE + "/admin/products");
const row = admin.locator("tr", { hasText: "SAMPLE-002" });
await row.getByLabel("Price", { exact: true }).fill("1499");
await row.getByLabel("Original price (discount)").fill("1999");
await row.getByRole("button", { name: "Save" }).click();
await admin.waitForTimeout(800);
const pdp = await (await fetch(BASE + "/product/lace-pointed-mule-noir")).text();
assert.ok(pdp.includes("1,499") && pdp.includes("1,999"), "storefront did not pick up new price");
log("price/discount update reflected on storefront");

// create product with image upload
await admin.goto(BASE + "/admin/products/new");
await admin.getByLabel("Product name").fill("E2E Test Sandal");
await admin.getByLabel("SKU").fill("E2E-001");
await admin.getByLabel("Main collection").selectOption({ label: "High Heel Sandals" });
await admin.getByLabel("Selling price (₹)").fill("2199");
await admin.getByLabel("Stock (pairs)").fill("3");
await admin.getByLabel("Colours (comma-separated)").fill("Crimson, Black");
await admin.getByLabel("Material & craftsmanship").fill("E2E patent leather upper, hand-stitched");
await admin.locator('input[name="newImages"]').setInputFiles(new URL("../assets/original-photos/slingback-red-patent.jpg", import.meta.url).pathname);
await admin.getByRole("button", { name: "Create product" }).click();
await admin.waitForURL("**/admin/products?saved=1");
log("product created with uploaded image");
const shopHtml = await (await fetch(BASE + "/shop?q=E2E")).text();
assert.ok(shopHtml.includes("E2E Test Sandal"), "new product not on storefront");
log("new product visible on storefront");
const e2ePdp = await (await fetch(BASE + "/product/e2e-test-sandal")).text();
assert.ok(e2ePdp.includes("Material &amp; craftsmanship") && e2ePdp.includes("E2E patent leather upper"), "material not shown on product page");
log("material & craftsmanship shown on product page");

// validation error keeps values
await admin.goto(BASE + "/admin/products/new");
await admin.getByLabel("Product name").fill("Dup");
await admin.getByLabel("SKU").fill("E2E-001");
await admin.getByLabel("Main collection").selectOption({ label: "High Heel Sandals" });
await admin.getByLabel("Selling price (₹)").fill("100");
await admin.getByLabel("Stock (pairs)").fill("1"); // "In stock" is ticked by default and needs a count
await admin.locator('input[name="newImages"]').setInputFiles(new URL("../assets/original-photos/slingback-red-patent.jpg", import.meta.url).pathname);
await admin.getByRole("button", { name: "Create product" }).click();
await admin.getByText("Another product already uses this SKU or URL slug").waitFor();
assert.equal(await admin.getByLabel("Product name").inputValue(), "Dup");
log("duplicate code rejected; form keeps values");

// delete the test product
await admin.goto(BASE + "/admin/products");
admin.once("dialog", (d) => d.accept());
await admin.getByRole("button", { name: "Delete E2E Test Sandal" }).click();
await admin.locator("tr", { hasText: "E2E-001" }).waitFor({ state: "detached" });
log("product deleted");

// review -> homepage
await admin.goto(BASE + "/admin/reviews");
await admin.getByLabel("Customer name").fill("E2E Reviewer");
await admin.getByLabel("Review", { exact: true }).fill("Test review body for e2e.");
await admin.getByRole("button", { name: "Publish review" }).click();
await admin.getByText("Review published").waitFor();
assert.ok((await (await fetch(BASE + "/")).text()).includes("Test review body for e2e."));
log("review published and shown on homepage");
await admin.locator("li", { hasText: "E2E Reviewer" }).getByRole("button", { name: "Delete" }).click();
await admin.locator("li", { hasText: "E2E Reviewer" }).waitFor({ state: "detached" });

// category create/delete
await admin.goto(BASE + "/admin/categories");
const add = admin.locator(".card").first();
await add.locator('input[name="name"]').fill("E2E Category");
await add.getByRole("button", { name: "Add" }).click();
await admin.getByText("Collection created").waitFor();
const catCard = admin.locator(".card", { has: admin.locator('input[value="E2E Category"]') });
admin.once("dialog", (d) => d.accept());
await catCard.getByRole("button", { name: "Delete" }).click();
await catCard.waitFor({ state: "detached" });
log("collection created and deleted");

// restore sample price
await admin.goto(BASE + "/admin/products");
const r2 = admin.locator("tr", { hasText: "SAMPLE-002" });
await r2.getByLabel("Price", { exact: true }).fill("999");
await r2.getByLabel("Original price (discount)").fill("");
await r2.getByRole("button", { name: "Save" }).click();
await admin.waitForTimeout(500);

// ---------- 4. Mobile layout ----------
const mobile = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await mobile.addInitScript(() => sessionStorage.setItem("ifoot-intro-seen", "1"));
for (const path of ["/", "/shop", "/collections", "/product/lace-pointed-mule-ivory", "/cart", "/about", "/contact", "/admin/login"]) {
  await mobile.goto(BASE + path);
  await mobile.waitForTimeout(300);
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 0, `horizontal overflow on ${path}: ${overflow}px`);
}
log("no horizontal overflow on mobile pages");
await mobile.goto(BASE + "/");
await mobile.screenshot({ path: OUT + "home-mobile.png", fullPage: true });
await mobile.getByRole("button", { name: "Open menu" }).click();
await mobile.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Shop" }).click();
await mobile.waitForURL("**/shop");
log("mobile menu navigates");
await mobile.goto(BASE + "/product/lace-pointed-mule-ivory");
await mobile.screenshot({ path: OUT + "pdp-mobile.png", fullPage: true });

await browser.close();
if (errors.length) {
  console.log("\nBrowser errors:\n" + [...new Set(errors)].join("\n"));
  process.exitCode = 1;
} else console.log("\nNo browser errors.");
