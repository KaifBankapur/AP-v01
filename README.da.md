<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">Den open source AI-kodeagent.</p>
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

### Terminalgrænseflade

Autopilots primære grænseflade er terminalgrænsefladen (TUI), som startes ved at køre `autopilot` uden argumenter.

- **Sessions-sidepanel** — start nye chats, skift mellem sessioner, omdøb, fastgør eller slet
- **Opgavestrøm** — følg chatbeskeder og agenttrin (bash-kommandoer, filredigeringer, diffs) i realtid
- **Promptkomponist** — skriv prompts med slash-kommandoer og @-omtaler
- **Agenter** — skift mellem `build`, `plan`, `ask`, `debug` og `multitask`-agenter med `Tab`-tasten
- **Udførelsestilstande** — kør `/modes` for at skifte mellem **Standard**, **Build** og **Plan**
- **Tastaturgenveje** — `Ctrl+X` er ledertasten; tryk på den efterfulgt af en genvej som `n` (ny session), `l` (sessionliste) eller `t` (temaer); `Ctrl+P` viser alle kommandoer

### Installation

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Pakkehåndteringer
npm i -g autopilot-ai@latest        # eller bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS og Linux (anbefalet, altid up to date)
brew install autopilot              # macOS og Linux (officiel brew formula, opdateres sjældnere)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # alle OS
nix run nixpkgs#autopilot           # eller github:anomalyco/autopilot for nyeste dev-branch
```

> [!TIP]
> Fjern versioner ældre end 0.1.x før installation.

### Desktop-app (BETA)

Autopilot findes også som desktop-app. Download direkte fra [releases-siden](https://github.com/anomalyco/autopilot/releases) eller [autopilot.ai/download](https://autopilot.ai/download).

| Platform              | Download                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, eller AppImage      |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Installationsmappe

Installationsscriptet bruger følgende prioriteringsrækkefølge for installationsstien:

1. `$AUTOPILOT_INSTALL_DIR` - Tilpasset installationsmappe
2. `$XDG_BIN_DIR` - Sti der følger XDG Base Directory Specification
3. `$HOME/bin` - Standard bruger-bin-mappe (hvis den findes eller kan oprettes)
4. `$HOME/.autopilot/bin` - Standard fallback

```bash
# Eksempler
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot har fem indbyggede agents, som du kan skifte mellem med `Tab`-tasten.

- **build** - Standard, agent med fuld adgang til udviklingsarbejde
- **plan** - Skrivebeskyttet agent til analyse og kodeudforskning
  - Afviser filredigering som standard
  - Spørger om tilladelse før bash-kommandoer
  - Ideel til at udforske ukendte kodebaser eller planlægge ændringer
- **ask** - Besvarer spørgsmål om kodebasen og softwarekoncepter. Redigerer aldrig filer og kører aldrig kommandoer, der ændrer tilstanden.
- **debug** - Diagnosticerer fejl ved at læse kode og køre builds og tests. Redigerer aldrig filer; overdrager en konkret rettelsesplan til **build**.
- **multitask** - Orkestrerer store anmodninger ved at opdele dem i uafhængige arbejdsstrømme, udføre dem parallelt og integrere resultaterne.

Derudover findes der en **general**-subagent til komplekse søgninger og flertrinsopgaver.
Den bruges internt og kan kaldes via `@general` i beskeder.

Læs mere om [agents](https://autopilot.ai/docs/agents).

### Dokumentation

For mere info om konfiguration af Autopilot, [**se vores docs**](https://autopilot.ai/docs).

### Bidrag

Hvis du vil bidrage til Autopilot, så læs vores [contributing docs](./CONTRIBUTING.md) før du sender en pull request.

### Bygget på Autopilot

Hvis du arbejder på et projekt der er relateret til Autopilot og bruger "autopilot" som en del af navnet; f.eks. "autopilot-dashboard" eller "autopilot-mobile", så tilføj en note i din README, der tydeliggør at projektet ikke er bygget af Autopilot-teamet og ikke er tilknyttet os på nogen måde.

---

**Bliv en del af vores community** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
