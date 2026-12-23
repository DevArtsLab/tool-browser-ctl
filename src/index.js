const { chromium } = require("playwright-core");
const fs = require("fs");
const os = require("os");
const path = require("path");

const DEFAULT_CDP = "http://localhost:9222";

class BrowserCtl {
  constructor(browser) {
    this._browser = browser;
    this._activePageIndex = null;
  }

  static async connect(cdpUrl) {
    const endpoint = cdpUrl || process.env.BROWSER_CDP_URL || DEFAULT_CDP;
    const browser = await chromium.connectOverCDP(endpoint, { noDefaults: true });
    return new BrowserCtl(browser);
  }

  get _context() {
    const ctx = this._browser.contexts()[0];
    if (!ctx) throw new Error("no browser context");
    return ctx;
  }

  get _pages() {
    return this._context.pages();
  }

  get _page() {
    const pages = this._pages;
    if (this._activePageIndex !== null && pages[this._activePageIndex]) {
      return pages[this._activePageIndex];
    }
    const page = pages.at(-1);
    if (!page) throw new Error("no open tab");
    return page;
  }

  async tabs() {
    const out = [];
    for (const [index, page] of this._pages.entries()) {
      out.push({ index, url: page.url(), title: await page.title() });
    }
    return out;
  }

  async focus(index) {
    const pages = this._pages;
    const targetIndex = index === undefined || index === null ? pages.length - 1 : Number(index);
    const page = pages[targetIndex];
    if (!page) throw new Error(`tab ${index} not found`);
    this._activePageIndex = targetIndex;
    await page.bringToFront();
    return page.url();
  }

  async nav(url) {
    await this._page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    return this._page.url();
  }

  async url() {
    return this._page.url();
  }

  async title() {
    return this._page.title();
  }

  async text(selector = "body") {
    const el = await this._page.$(selector);
    if (!el) return null;
    return (await el.innerText()).trim();
  }

  async evalJs(expression) {
    if (!/^(1|true)$/i.test(process.env.BROWSER_CTL_EVAL || "")) {
      throw new Error("eval disabled: set BROWSER_CTL_EVAL=1 to enable");
    }
    const origins = (process.env.BROWSER_CTL_EVAL_ORIGINS || "")
      .split(",").map((o) => o.trim()).filter(Boolean);
    const host = new URL(this._page.url()).host;
    if (origins.length && !origins.includes(host)) {
      throw new Error(`eval blocked: ${host} not in BROWSER_CTL_EVAL_ORIGINS`);
    }
    auditEval(this._page.url(), expression);
    return this._page.evaluate(expression);
  }

  async click(selector) {
    await this._page.click(selector, { timeout: 5000 });
    return true;
  }

  async fill(selector, value) {
    await this._page.fill(selector, value, { timeout: 5000 });
    return true;
  }

  async shot(path = "shot.png") {
    await this._page.screenshot({ path, fullPage: false });
    return path;
  }

  async close() {
    await this._browser.close();
  }
}

function auditEval(url, expression) {
  try {
    const dir = path.join(os.homedir(), ".browser-ctl");
    fs.mkdirSync(dir, { recursive: true });
    const line = JSON.stringify({
      ts: new Date().toISOString(),
      url,
      expression: String(expression).slice(0, 4000),
    });
    fs.appendFileSync(path.join(dir, "eval-audit.log"), line + "\n");
  } catch {
    // audit failure must never block or crash the tool
  }
}

module.exports = { BrowserCtl, DEFAULT_CDP };
