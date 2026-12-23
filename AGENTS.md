# Agent Guide

tool-browser-ctl - drive a local Chrome over the DevTools protocol; Node API, Python client, and CLI.

## Project context

- Foundation: `../foundation` (`DevArtsLab/foundation`), adopted revision 3a (2026-10-26)

## Verification

- `make check`: syntax-checks Node + Python sources and the CLI help path.
- `node bin/browser-ctl.js tabs` returns `ERR: connect ECONNREFUSED` when no Chrome debug session runs; that is the correct failure shape, not a bug.
- On ECONNREFUSED, run `scripts/launch-debug-chrome.sh`; launch setup and profile details live in the README.
