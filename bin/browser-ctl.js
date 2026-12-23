#!/usr/bin/env node
const { BrowserCtl } = require("../src/index.js");

const USAGE = [
  "usage: browser-ctl [--cdp <url>] [--json] <command> [args]",
  "commands: tabs focus nav url title text eval click fill shot",
].join("\n");

const TEXT_LIMIT = 6000;

async function run(ctl, cmd, args) {
  switch (cmd) {
    case "tabs": return ctl.tabs();
    case "focus": return ctl.focus(args[0]);
    case "nav": return ctl.nav(args[0]);
    case "url": return ctl.url();
    case "title": return ctl.title();
    case "text": return ctl.text(args[0]);
    case "eval": return ctl.evalJs(args[0]);
    case "click": return ctl.click(args[0]);
    case "fill": return ctl.fill(args[0], args[1]);
    case "shot": return ctl.shot(args[0]);
    default: return undefined;
  }
}

function print(cmd, out, args) {
  switch (cmd) {
    case "tabs":
      out.forEach((t) => console.log(`${t.index}: ${t.url}`));
      break;
    case "focus":
      console.log("focused:", out);
      break;
    case "nav":
      console.log("OK", out);
      break;
    case "url":
    case "title":
      console.log(out);
      break;
    case "text":
      console.log(out === null ? `(no element: ${args[0] || "body"})` : out.slice(0, TEXT_LIMIT));
      break;
    case "eval":
      console.log(JSON.stringify(out, null, 1)?.slice(0, TEXT_LIMIT));
      break;
    case "click":
      console.log("clicked", args[0]);
      break;
    case "fill":
      console.log("filled", args[0]);
      break;
    case "shot":
      console.log("saved", out);
      break;
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const args = [];
  let cdp, json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") json = true;
    else if (a === "--cdp") cdp = argv[++i];
    else if (a === "-h" || a === "--help") { console.log(USAGE); return; }
    else args.push(a);
  }
  const [cmd, ...rest] = args;
  if (!cmd) { console.log(USAGE); return; }

  const ctl = await BrowserCtl.connect(cdp);
  try {
    const out = await run(ctl, cmd, rest);
    if (out === undefined) { console.log(USAGE); return; }
    if (json) console.log(JSON.stringify(out ?? null));
    else print(cmd, out, rest);
  } finally {
    await ctl.close();
  }
}

main().catch((e) => { console.error("ERR:", e.message); process.exit(1); });
