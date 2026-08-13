<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">The open source AI coding agent.</p>
<p align="center">
  <a href="https://autopilot.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/autopilot-ai"><img alt="npm" src="https://img.shields.io/npm/v/autopilot-ai?style=flat-square" /></a>
  <a href="https://github.com/anomalyco/autopilot/actions/workflows/publish.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/anomalyco/autopilot/publish.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![Autopilot Terminal UI](screenshot-uk.png)](https://autopilot.ai)

---

### Terminal UI

Autopilot's primary interface is the terminal UI (TUI), launched by running `autopilot` with no arguments.

- **Session sidebar** — start new chats, switch between sessions, rename, pin, or delete them
- **Task stream** — follow chat messages and agent steps (bash commands, file edits, diffs) as they stream in
- **Prompt composer** — write prompts with slash commands and @-mentions
- **Agents** — switch between `build`, `plan`, `ask`, `debug`, and `multitask` agents with the `Tab` key
- **Execution modes** — run `/modes` to switch between **Standard**, **Build**, and **Plan**
- **Keybinds** — `Ctrl+X` is the leader key; press it followed by a shortcut such as `n` (new session), `l` (list sessions), or `t` (themes); `Ctrl+P` lists all commands

### Installation

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Package managers
npm i -g autopilot-ai@latest        # or bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS and Linux (recommended, always up to date)
brew install autopilot              # macOS and Linux (official brew formula, updated less)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # Any OS
nix run nixpkgs#autopilot           # or github:anomalyco/autopilot for latest dev branch
```

> [!TIP]
> Remove versions older than 0.1.x before installing.

### Desktop App (BETA)

Autopilot is also available as a desktop application. Download directly from the [releases page](https://github.com/anomalyco/autopilot/releases) or [autopilot.ai/download](https://autopilot.ai/download).

| Platform              | Download                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, or `.AppImage`      |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Installation Directory

The install script respects the following priority order for the installation path:

1. `$AUTOPILOT_INSTALL_DIR` - Custom installation directory
2. `$XDG_BIN_DIR` - XDG Base Directory Specification compliant path
3. `$HOME/bin` - Standard user binary directory (if it exists or can be created)
4. `$HOME/.autopilot/bin` - Default fallback

```bash
# Examples
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot includes five built-in agents you can switch between with the `Tab` key.

- **build** - Default, full-access agent for development work
- **plan** - Read-only agent for analysis and code exploration
  - Denies file edits by default
  - Asks permission before running bash commands
  - Ideal for exploring unfamiliar codebases or planning changes
- **ask** - Answers questions about the codebase and about software concepts. Never edits files and never runs state-changing commands.
- **debug** - Diagnoses failures by reading code and running builds and tests. Never edits files; hands a concrete fix plan to **build**.
- **multitask** - Orchestrates large requests by decomposing them into independent workstreams, executing them in parallel, and integrating the results.

Also included is a **general** subagent for complex searches and multistep tasks.
This is used internally and can be invoked using `@general` in messages.

Learn more about [agents](https://autopilot.ai/docs/agents).

### Documentation

For more info on how to configure Autopilot, [**head over to our docs**](https://autopilot.ai/docs).

### Contributing

If you're interested in contributing to Autopilot, please read our [contributing docs](./CONTRIBUTING.md) before submitting a pull request.

### Building on Autopilot

If you are working on a project that's related to Autopilot and is using "autopilot" as part of its name, for example "autopilot-dashboard" or "autopilot-mobile", please add a note to your README to clarify that it is not built by the Autopilot team and is not affiliated with us in any way.

### Acknowledgements

Autopilot is based on [sst/opencode](https://github.com/sst/opencode).

---

**Join our community** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
