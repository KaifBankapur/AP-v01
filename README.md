# Autopilot (Source Code Package)

## What this is
Autopilot is a local AI-assisted development system/workspace (a Bun + TypeScript monorepo). It includes the core CLI/TUI app, web app, desktop app (Electron), SDKs, and supporting packages.

This CD/folder contains the **source code + project config** (no `node_modules`, no build outputs, no `.git` history) to keep the size small.

## Requirements
### Main system
- **Bun** v1.3+ (required/recommended)
- **Node.js** 18+ (recommended for desktop/electron tooling)
- **Git** (optional)
- **Internet connection** (needed once for `bun install`, and for cloud model providers)

### Desktop app (extra, if native modules need building)
- **Python 3** (for node-gyp/native builds, if required)
- **Visual Studio Build Tools** (Windows) with "Desktop development with C++" (only if `bun install` fails on native modules like `node-pty`)

### Optional Python ML template scripts
- **Python** 3.10+
- Packages in `requirements.txt`

## Quick Start (Windows / PowerShell)
> Copy the folder off the CD to a writable location first (example: `C:\Autopilot\`). Do not run directly from the CD.

### 1) Install Bun
```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```
Restart PowerShell, then verify:
```powershell
bun --version
```

### 2) (Optional) Install Node.js
```powershell
winget install OpenJS.NodeJS.LTS
```
Verify:
```powershell
node --version
npm --version
```

### 3) Install dependencies (node_modules)
```powershell
cd C:\Autopilot\AP-v01
bun install
```

## Model / Provider Setup (API keys)
You need **one** working model option before using AI features.

### Option A — Connect a cloud provider (API key)
#### Step 1: Create an API key from your provider
Create a key from the provider you want to use (examples):
- OpenAI -> `OPENAI_API_KEY`
- Anthropic -> `ANTHROPIC_API_KEY`
- OpenRouter -> `OPENROUTER_API_KEY`
- AWS Bedrock bearer token -> `AWS_BEARER_TOKEN_BEDROCK`

#### Step 2: Add the key (choose one method)
**Method 1 (recommended): `.env` file**
```powershell
cd C:\Autopilot\AP-v01
Copy-Item .env.example .env
notepad .env
```
Open `.env` and set your key (example):
```env
OPENAI_API_KEY=your_api_key_here
```
Save the file.

**Method 2: Set for current PowerShell session (temporary)**
```powershell
$env:OPENAI_API_KEY="your_api_key_here"
```
(Use the variable name that matches your provider.)

**Method 3: Save permanently for your Windows user (persistent)**
```powershell
setx OPENAI_API_KEY "your_api_key_here"
```
After `setx`, close and reopen PowerShell.

#### Step 3: Start Autopilot
```powershell
cd C:\Autopilot\AP-v01
bun run dev
```

#### Step 4: Confirm it works
- Start the app and send a test prompt.
- If you get an auth/model error, double-check the key name/value and restart the terminal/app.

### Option B — Local model (no API key)
Install Ollama and pull a model:
```powershell
winget install Ollama.Ollama
ollama pull qwen2.5-coder:14b
```
Make sure Ollama is running, then start Autopilot:
```powershell
cd C:\Autopilot\AP-v01
bun run dev
```

> Notes: Model weights are not included on the CD (large). Cloud models need internet + a valid key. Local models must be downloaded once.

## Run the system
Run from `AP-v01`:

```powershell
# Main CLI/TUI (dev)
bun run dev

# Web app (dev)
bun run dev:web

# Desktop app (Electron, dev)
bun run dev:desktop
```

## Desktop app notes (Windows)
- Desktop source is included in `AP-v01/packages/desktop/`.
- Run dev: `bun run dev:desktop`
- Build/package for Windows (after deps installed):
```powershell
cd C:\Autopilot\AP-v01
bun run --cwd packages/desktop package:win
```
- If native module install fails, install Visual Studio Build Tools (C++ workload) and Python, then run `bun install` again.

## Optional: Type check
```powershell
bun run typecheck
```

## Optional: Python ML template scripts
Templates location: `AP-v01/.autopilot/skills/ml-engineer/templates/`

```powershell
cd C:\Autopilot\AP-v01
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r .\requirements.txt
python .autopilot\skills\ml-engineer\templates\local-backend.py
```

## Notes / Troubleshooting
- `node_modules` are **not included** to keep the CD size small. Run `bun install` after copying.
- `packages/` source code (including desktop/web/app/sdk packages) is included.
- If AI responses do not work, confirm the provider API key is set correctly or Ollama is running with a pulled model.
- For a clean setup, use a local drive path (not the CD) and restart the terminal after installs.
