<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">Otwartoźródłowy agent kodujący AI.</p>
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

### Interfejs terminalowy

Podstawowym interfejsem Autopilota jest interfejs terminalowy (TUI), uruchamiany przez wykonanie `autopilot` bez argumentów.

- **Pasek boczny sesji** — rozpoczynaj nowe czaty, przełączaj sesje, zmieniaj ich nazwy, przypinaj lub usuwaj
- **Strumień zadań** — obserwuj wiadomości czatu i kroki agenta (polecenia bash, edycje plików, diff) w czasie rzeczywistym
- **Kompozytor promptów** — pisz prompty z poleceniami ukośnikowymi i @wzmiankami
- **Agenci** — przełączaj agentów `build`, `plan`, `ask`, `debug` i `multitask` klawiszem `Tab`
- **Tryby wykonywania** — uruchom `/modes`, aby przełączać się między **Standard**, **Build** i **Plan**
- **Skróty klawiszowe** — `Ctrl+X` to klawisz lidera; naciśnij go, a następnie skrót taki jak `n` (nowa sesja), `l` (lista sesji) lub `t` (motywy); `Ctrl+P` wyświetla wszystkie polecenia

### Instalacja

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Menedżery pakietów
npm i -g autopilot-ai@latest        # albo bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS i Linux (polecane, zawsze aktualne)
brew install autopilot              # macOS i Linux (oficjalna formuła brew, rzadziej aktualizowana)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # dowolny system
nix run nixpkgs#autopilot           # lub github:anomalyco/autopilot dla najnowszej gałęzi dev
```

> [!TIP]
> Przed instalacją usuń wersje starsze niż 0.1.x.

### Aplikacja desktopowa (BETA)

Autopilot jest także dostępny jako aplikacja desktopowa. Pobierz ją bezpośrednio ze strony [releases](https://github.com/anomalyco/autopilot/releases) lub z [autopilot.ai/download](https://autopilot.ai/download).

| Platforma             | Pobieranie                          |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm` lub AppImage         |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Katalog instalacji

Skrypt instalacyjny stosuje następujący priorytet wyboru ścieżki instalacji:

1. `$AUTOPILOT_INSTALL_DIR` - Własny katalog instalacji
2. `$XDG_BIN_DIR` - Ścieżka zgodna ze specyfikacją XDG Base Directory
3. `$HOME/bin` - Standardowy katalog binarny użytkownika (jeśli istnieje lub można go utworzyć)
4. `$HOME/.autopilot/bin` - Domyślny fallback

```bash
# Przykłady
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot zawiera pięciu wbudowanych agentów, między którymi możesz przełączać się klawiszem `Tab`.

- **build** - Domyślny agent z pełnym dostępem do pracy developerskiej
- **plan** - Agent tylko do odczytu do analizy i eksploracji kodu
  - Domyślnie odmawia edycji plików
  - Pyta o zgodę przed uruchomieniem komend bash
  - Idealny do poznawania nieznanych baz kodu lub planowania zmian
- **ask** - Odpowiada na pytania dotyczące bazy kodu i koncepcji oprogramowania. Nigdy nie edytuje plików i nie uruchamia komend zmieniających stan.
- **debug** - Diagnozuje awarie, czytając kod oraz uruchamiając buildy i testy. Nigdy nie edytuje plików; przekazuje konkretny plan naprawy do **build**.
- **multitask** - Orkiestruje duże żądania, dzieląc je na niezależne strumienie pracy, wykonując je równolegle i integrując wyniki.

Dodatkowo jest subagent **general** do złożonych wyszukiwań i wieloetapowych zadań.
Jest używany wewnętrznie i można go wywołać w wiadomościach przez `@general`.

Dowiedz się więcej o [agents](https://autopilot.ai/docs/agents).

### Dokumentacja

Więcej informacji o konfiguracji Autopilot znajdziesz w [**dokumentacji**](https://autopilot.ai/docs).

### Współtworzenie

Jeśli chcesz współtworzyć Autopilot, przeczytaj [contributing docs](./CONTRIBUTING.md) przed wysłaniem pull requesta.

### Budowanie na Autopilot

Jeśli pracujesz nad projektem związanym z Autopilot i używasz "autopilot" jako części nazwy (na przykład "autopilot-dashboard" lub "autopilot-mobile"), dodaj proszę notatkę do swojego README, aby wyjaśnić, że projekt nie jest tworzony przez zespół Autopilot i nie jest z nami w żaden sposób powiązany.

---

**Dołącz do naszej społeczności** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
