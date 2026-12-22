# Requirements (Run From Source)

This is a source backup. Do **not** copy `node_modules/` (large, OS/arch-specific). Install dependencies with the commands below.

## Prerequisites
- Git
- **Bun 1.3.14** (matches `packageManager` in `package.json`) — https://bun.sh
- Build tools for native packages (Windows: Visual Studio Build Tools / Python as needed by node-gyp toolchains; macOS: Xcode CLT; Linux: build-essential)
- Optional (desktop): platform toolchain required by Electron desktop build
- Optional (Python AirLLM server): Python 3.10+

## Install (downloads node_modules/packages)
From the repo root (`AP-v01`):

```bash
# verify bun
bun --version

# install all workspace dependencies (downloads node_modules)
bun install
```

## Configure
```bash
# Windows
copy .env.example .env
# macOS/Linux
# cp .env.example .env
```
Fill required values in `.env` for the features/providers you use.

## Run
```bash
# TUI (main dev entry)
bun dev

# Web app
bun run dev:web

# Desktop app
bun run dev:desktop
```

## Python AirLLM server (optional component)
This component is separate from the Bun workspace.

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r python/airllm/requirements.txt
python python/airllm/airllm_server.py
```

## Notes
- Keep the `packages/` source folders (local workspaces). They are not downloaded separately.
- After `bun install`, the `postinstall` script runs the `node-pty` fix for the core package.
- If native modules fail on a different OS/CPU, delete `node_modules` and run `bun install` again on that machine.
