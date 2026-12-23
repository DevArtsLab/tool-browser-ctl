"""Dependency-free Python client for the browser-ctl CLI.

Resolution order for the binary: BROWSER_CTL_BIN (a full command, e.g.
"node /path/to/bin/browser-ctl.js") > browser-ctl on PATH > repo-local
bin via node. All output parses through the CLI's --json mode.
"""

import json
import os
import shlex
import shutil
import subprocess
from pathlib import Path
from typing import Any

_REPO = Path(__file__).resolve().parent.parent


class BrowserCtlError(RuntimeError):
    """CLI exited non-zero; message carries stderr."""


def _base() -> list[str]:
    override = os.environ.get("BROWSER_CTL_BIN")
    if override:
        return shlex.split(override)
    if shutil.which("browser-ctl"):
        return ["browser-ctl"]
    return ["node", str(_REPO / "bin" / "browser-ctl.js")]


def _run(*args: str) -> Any:
    r = subprocess.run([*_base(), "--json", *args], capture_output=True, text=True)
    if r.returncode != 0:
        raise BrowserCtlError((r.stderr or r.stdout).strip())
    return json.loads(r.stdout)


def tabs() -> list[dict]:
    return _run("tabs")


def focus(index: int | None = None) -> str:
    return _run("focus", *([] if index is None else [str(index)]))


def nav(url: str) -> str:
    return _run("nav", url)


def current_url() -> str:
    return _run("url")


def title() -> str:
    return _run("title")


def text(selector: str = "body") -> str | None:
    return _run("text", selector)


def eval_js(expression: str) -> Any:
    return _run("eval", expression)


def click(selector: str) -> bool:
    return _run("click", selector)


def fill(selector: str, value: str) -> bool:
    return _run("fill", selector, value)


def shot(path: str = "shot.png") -> str:
    return _run("shot", path)
