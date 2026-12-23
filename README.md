# tool-browser-ctl

Browser control for lab agents: attach to a locally running Chrome over the DevTools protocol and drive it from Node, Python, or the CLI.
Use it for the user's real browser session and already-logged-in pages; for fresh headless automation use a project-local Playwright install.
Agent conventions: [AGENTS.md](AGENTS.md).

## Layout

- `src/index.js` — importable Node API (`BrowserCtl`)
- `bin/browser-ctl.js` — CLI over the same API
- `py/browser_ctl.py` — dependency-free Python client over the CLI

## Setup

```bash
pnpm install
pnpm link --global
```

Chrome must run with `--remote-debugging-port=9222`.
Modern Chrome ignores that flag on the default profile, so run `scripts/launch-debug-chrome.sh`: it starts a separate Chrome instance on the dedicated persistent profile `~/.chrome-cdp-profile` (override with `BROWSER_CDP_PROFILE`), is safe to re-run, and keeps logins across sessions because the profile is reused.
The CDP endpoint defaults to localhost; override per call with `--cdp` or globally via `BROWSER_CDP_URL`.

## CLI

```bash
browser-ctl tabs
browser-ctl nav <url>
browser-ctl text [sel]
browser-ctl eval <js> [--json]
browser-ctl click <sel> | fill <sel> <value> | shot [path] | focus [i] | url | title
```

`--json` emits machine-readable output on every command; `py/browser_ctl.py` consumes it.

## Node

```js
const { BrowserCtl } = require("tool-browser-ctl");

const ctl = await BrowserCtl.connect();
await ctl.nav("https://example.com");
console.log(await ctl.text());
await ctl.close();
```

## Python

```python
from browser_ctl import tabs, nav, text

nav("https://example.com")
print(text())
```

Binary resolution: `BROWSER_CTL_BIN` > `browser-ctl` on PATH > repo-local `bin/` via node.

## Trust boundary

`eval` executes JavaScript inside the user's browser with that session's privileges, so it is gated off by default.

- Enable it explicitly with `BROWSER_CTL_EVAL=1`.
- Restrict it to specific pages with `BROWSER_CTL_EVAL_ORIGINS` (comma-separated hosts, e.g. `localhost:4180,example.com`); empty means any page once enabled.
- Every executed expression is appended to `~/.browser-ctl/eval-audit.log` with timestamp and page URL.
- `click` and `fill` act with the session's privileges too: drive only pages you control.

## Support

[Open an issue](https://github.com/DevArtsLab/tool-browser-ctl/issues).

## License

MIT. See [LICENSE](LICENSE).

## Credits

Built by [DevArts Lab](https://github.com/DevArtsLab).
