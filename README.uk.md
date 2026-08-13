<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">AI-агент для програмування з відкритим кодом.</p>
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

### Термінальний інтерфейс

Основний інтерфейс Autopilot — термінальний інтерфейс (TUI), який запускається командою `autopilot` без аргументів.

- **Бічна панель сесій** — створюйте нові чати, перемикайтеся між сесіями, перейменовуйте, закріплюйте або видаляйте їх
- **Потік завдань** — відстежуйте повідомлення чату та кроки агента (команди bash, редагування файлів, diff) у реальному часі
- **Композер промптів** — пишіть промпти зі слеш-командами та @згадками
- **Агенти** — перемикайтеся між агентами `build`, `plan`, `ask`, `debug` та `multitask` клавішею `Tab`
- **Режими виконання** — виконайте `/modes`, щоб перемикатися між **Standard**, **Build** і **Plan**
- **Сполучення клавіш** — `Ctrl+X` — клавіша-лідер; натисніть її, а потім сполучення, наприклад `n` (нова сесія), `l` (список сесій) або `t` (теми); `Ctrl+P` показує всі команди

### Встановлення

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Менеджери пакетів
npm i -g autopilot-ai@latest        # або bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS і Linux (рекомендовано, завжди актуально)
brew install autopilot              # macOS і Linux (офіційна формула Homebrew, оновлюється рідше)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # Будь-яка ОС
nix run nixpkgs#autopilot           # або github:anomalyco/autopilot для найновішої dev-гілки
```

> [!TIP]
> Перед встановленням видаліть версії старші за 0.1.x.

### Десктопний застосунок (BETA)

Autopilot також доступний як десктопний застосунок. Завантажуйте напряму зі [сторінки релізів](https://github.com/anomalyco/autopilot/releases) або [autopilot.ai/download](https://autopilot.ai/download).

| Платформа             | Завантаження                        |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm` або AppImage         |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Каталог встановлення

Скрипт встановлення дотримується такого порядку пріоритету для шляху встановлення:

1. `$AUTOPILOT_INSTALL_DIR` - Користувацький каталог встановлення
2. `$XDG_BIN_DIR` - Шлях, сумісний зі специфікацією XDG Base Directory
3. `$HOME/bin` - Стандартний каталог користувацьких бінарників (якщо існує або його можна створити)
4. `$HOME/.autopilot/bin` - Резервний варіант за замовчуванням

```bash
# Приклади
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Агенти

Autopilot містить п'ять вбудованих агентів, між якими можна перемикатися клавішею `Tab`.

- **build** - Агент за замовчуванням із повним доступом для завдань розробки
- **plan** - Агент лише для читання для аналізу та дослідження коду
  - За замовчуванням забороняє редагування файлів
  - Запитує дозвіл перед запуском bash-команд
  - Ідеально підходить для дослідження незнайомих кодових баз або планування змін
- **ask** - Відповідає на запитання про кодову базу та концепції програмного забезпечення. Ніколи не редагує файли та не виконує команд, що змінюють стан.
- **debug** - Діагностує збої, читаючи код і запускаючи збірки та тести. Ніколи не редагує файли; передає конкретний план виправлення агенту **build**.
- **multitask** - Оркеструє великі запити, розкладаючи їх на незалежні робочі потоки, виконуючи їх паралельно та інтегруючи результати.

Також доступний допоміжний агент **general** для складного пошуку та багатокрокових завдань.
Він використовується всередині системи й може бути викликаний у повідомленнях через `@general`.

Дізнайтеся більше про [agents](https://autopilot.ai/docs/agents).

### Документація

Щоб дізнатися більше про налаштування Autopilot, [**перейдіть до нашої документації**](https://autopilot.ai/docs).

### Внесок

Якщо ви хочете зробити внесок в Autopilot, будь ласка, прочитайте нашу [документацію для контриб'юторів](./CONTRIBUTING.md) перед надсиланням pull request.

### Проєкти на базі Autopilot

Якщо ви працюєте над проєктом, пов'язаним з Autopilot, і використовуєте "autopilot" у назві, наприклад "autopilot-dashboard" або "autopilot-mobile", додайте примітку до свого README.
Уточніть, що цей проєкт не створений командою Autopilot і жодним чином не афілійований із нами.

---

**Приєднуйтеся до нашої спільноти** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
