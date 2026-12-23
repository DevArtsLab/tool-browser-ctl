# REPO_INDEX.md - tool-browser-ctl

> Single source of truth for what lives in this repository.
> Regenerate when files or folders are added, removed, or substantially rewritten.
>
> **Last updated:** 2026-12-11

## Top-level

| Path                | What it is                                                       |
| ------------------- | ---------------------------------------------------------------- |
| `README.md`         | Entry point                                                      |
| `REPO_INDEX.md`     | This index                                                       |
| `AGENTS.md`         | Agent-facing conventions; foundation adoption                    |
| `.gitignore`        | Ignore rules                                                     |
| `LICENSE`           | MIT, DevArts Lab                                                 |
| `SECURITY.md`       | Disclosure contact, supported versions                           |
| `.dev.vars.example` | Local config template; never real secrets                        |
| `scripts/`          | `bootstrap.sh` env-store link, `launch-debug-chrome.sh` CDP launcher |
| `src/`              | `index.js`: importable Node API (`BrowserCtl`)                   |
| `bin/`              | `browser-ctl.js`: CLI over the API (`--json` for machine output) |
| `py/`               | `browser_ctl.py`: dependency-free Python client over the CLI     |
| `package.json`      | Manifest: bin entry, playwright-core dep                         |
| `pnpm-lock.yaml`    | Locked deps                                                      |
| `.npmrc`            | pnpm supply-chain policy                                         |
| `Makefile`          | `make check`: uniform agent verification entry point             |
