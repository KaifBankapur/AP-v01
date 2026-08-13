<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">Autopilot je open source AI agent za programiranje.</p>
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

### Terminalni interfejs

Autopilotov primarni interfejs je terminalni interfejs (TUI), koji se pokreće izvršavanjem `autopilot` bez argumenata.

- **Bočna traka sesija** — započnite nove razgovore, prelazite između sesija, preimenujte, pinajte ili brišite
- **Tok zadataka** — pratite poruke četova i korake agenta (bash komande, izmjene datoteka, diff) u stvarnom vremenu
- **Kompozitor prompta** — pišite promptove sa slash komandama i @spominjanjima
- **Agenti** — prelazite između `build`, `plan`, `ask`, `debug` i `multitask` agenata tipkom `Tab`
- **Režimi izvršavanja** — pokrenite `/modes` za prelazak između **Standard**, **Build** i **Plan**
- **Prečice na tipkovnici** — `Ctrl+X` je vodeća tipka; pritisnite je pa prečicu poput `n` (nova sesija), `l` (lista sesija) ili `t` (teme); `Ctrl+P` prikazuje sve komande

### Instalacija

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Package manageri
npm i -g autopilot-ai@latest        # ili bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS i Linux (preporučeno, uvijek ažurno)
brew install autopilot              # macOS i Linux (zvanična brew formula, rjeđe se ažurira)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # Bilo koji OS
nix run nixpkgs#autopilot           # ili github:anomalyco/autopilot za najnoviji dev branch
```

> [!TIP]
> Ukloni verzije starije od 0.1.x prije instalacije.

### Desktop aplikacija (BETA)

Autopilot je dostupan i kao desktop aplikacija. Preuzmi je direktno sa [stranice izdanja](https://github.com/anomalyco/autopilot/releases) ili sa [autopilot.ai/download](https://autopilot.ai/download).

| Platforma             | Preuzimanje                         |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, ili AppImage        |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Instalacijski direktorij

Instalacijska skripta koristi sljedeći redoslijed prioriteta za putanju instalacije:

1. `$AUTOPILOT_INSTALL_DIR` - Prilagođeni instalacijski direktorij
2. `$XDG_BIN_DIR` - Putanja usklađena sa XDG Base Directory specifikacijom
3. `$HOME/bin` - Standardni korisnički bin direktorij (ako postoji ili se može kreirati)
4. `$HOME/.autopilot/bin` - Podrazumijevana rezervna lokacija

```bash
# Primjeri
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agenti

Autopilot uključuje pet ugrađenih agenata između kojih možeš prebacivati tasterom `Tab`.

- **build** - Podrazumijevani agent sa punim pristupom za razvoj
- **plan** - Agent samo za čitanje za analizu i istraživanje koda
  - Podrazumijevano zabranjuje izmjene datoteka
  - Traži dozvolu prije pokretanja bash komandi
  - Idealan za istraživanje nepoznatih codebase-ova ili planiranje izmjena
- **ask** - Odgovara na pitanja o codebase-u i softverskim konceptima. Nikada ne uređuje datoteke i ne izvršava komande koje mijenjaju stanje.
- **debug** - Dijagnosticira greške čitajući kod i pokrećući build-ove i testove. Nikada ne uređuje datoteke; predaje konkretan plan popravke agentu **build**.
- **multitask** - Orkestrira velike zahtjeve razlažući ih na nezavisne tokove posla, izvršavajući ih paralelno i integrirajući rezultate.

Uključen je i **general** pod-agent za složene pretrage i višekoračne zadatke.
Koristi se interno i može se pozvati pomoću `@general` u porukama.

Saznaj više o [agentima](https://autopilot.ai/docs/agents).

### Dokumentacija

Za više informacija o konfiguraciji Autopilot-a, [**pogledaj dokumentaciju**](https://autopilot.ai/docs).

### Doprinosi

Ako želiš doprinositi Autopilot-u, pročitaj [upute za doprinošenje](./CONTRIBUTING.md) prije slanja pull requesta.

### Gradnja na Autopilot-u

Ako radiš na projektu koji je povezan s Autopilot-om i koristi "autopilot" kao dio naziva, npr. "autopilot-dashboard" ili "autopilot-mobile", dodaj napomenu u svoj README da projekat nije napravio Autopilot tim i da nije povezan s nama.

---

**Pridruži se našoj zajednici** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
