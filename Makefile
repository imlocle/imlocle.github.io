.PHONY: help install run dev format format-check lint test check build preview clean release update-medium

export V

NVM = source $$HOME/.nvm/nvm.sh && nvm use 24

NPM ?= npm
NODE ?= node
PYTHON ?= python3
PORT ?= 4173

help:
	@echo "imlocle.com | Build and Development"
	@echo ""
	@echo "Setup"
	@echo "  make install         Install locked dependencies"
	@echo ""
	@echo "Development"
	@echo "  make run             Start the Vite dev server (also make dev)"
	@echo "  make format          Format source files"
	@echo "  make format-check    Check formatting"
	@echo "  make lint            Run lint checks"
	@echo "  make test            Build and test the static site"
	@echo "  make check           Run lint, formatting, and site tests"
	@echo ""
	@echo "Build and release"
	@echo "  make update-medium   Refresh the saved Medium posts"
	@echo "  make build           Generate the production site"
	@echo "  make preview         Build and serve the static site on localhost"
	@echo "  make preview PORT=8080"
	@echo "  make release V=X.Y.Z   Bump version, merge, tag, and push (triggers Pages CI)"
	@echo "  make clean           Remove generated site output"

install:
	$(NVM) && $(NPM) ci

run:
	$(NVM) && $(NPM) run dev

dev: run

format:
	$(NVM) && $(NPM) run format

format-check:
	$(NVM) && $(NPM) run format:check

lint:
	$(NVM) && $(NPM) run lint:check

test: build
	$(NVM) && $(NPM) run test:site

check: lint format-check test

update-medium:
	$(NVM) && $(NODE) scripts/fetchMediumPosts.mjs --strict

build:
	$(NVM) && $(NPM) run build

preview: build
	$(PYTHON) -m http.server $(PORT) --bind 127.0.0.1 --directory dist

clean:
	rm -rf dist dist-ssr

release:
	sh scripts/release.sh "$${V:-}" "$(NPM)"
