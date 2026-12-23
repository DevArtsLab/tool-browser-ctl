.PHONY: check install test validate

# Uniform verification entry point for lab agents (`make check`).
check:
	node --check src/index.js
	node --check bin/browser-ctl.js
	python3 -m py_compile py/browser_ctl.py
	node bin/browser-ctl.js --help >/dev/null
	@echo "check OK"


