<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">Открытый AI-агент для программирования.</p>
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

### Терминальный интерфейс

Основной интерфейс Autopilot — терминальный интерфейс (TUI), который запускается командой `autopilot` без аргументов.

- **Боковая панель сессий** — создавайте новые чаты, переключайтесь между сессиями, переименовывайте, закрепляйте или удаляйте их
- **Поток задач** — следите за сообщениями чата и шагами агента (команды bash, правки файлов, diff) в реальном времени
- **Композер промптов** — пишите промпты со слеш-командами и @-упоминаниями
- **Агенты** — переключайтесь между агентами `build`, `plan`, `ask`, `debug` и `multitask` клавишей `Tab`
- **Режимы выполнения** — выполните `/modes`, чтобы переключаться между **Standard**, **Build** и **Plan**
- **Сочетания клавиш** — `Ctrl+X` — лидер-клавиша; нажмите её, а затем сочетание, например `n` (новая сессия), `l` (список сессий) или `t` (темы); `Ctrl+P` показывает все команды

### Установка

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Менеджеры пакетов
npm i -g autopilot-ai@latest        # или bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS и Linux (рекомендуем, всегда актуально)
brew install autopilot              # macOS и Linux (официальная формула brew, обновляется реже)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # любая ОС
nix run nixpkgs#autopilot           # или github:anomalyco/autopilot для самой свежей ветки dev
```

> [!TIP]
> Перед установкой удалите версии старше 0.1.x.

### Десктопное приложение (BETA)

Autopilot также доступен как десктопное приложение. Скачайте его со [страницы релизов](https://github.com/anomalyco/autopilot/releases) или с [autopilot.ai/download](https://autopilot.ai/download).

| Платформа             | Загрузка                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm` или AppImage         |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Каталог установки

Скрипт установки выбирает путь установки в следующем порядке приоритета:

1. `$AUTOPILOT_INSTALL_DIR` - Пользовательский каталог установки
2. `$XDG_BIN_DIR` - Путь, совместимый со спецификацией XDG Base Directory
3. `$HOME/bin` - Стандартный каталог пользовательских бинарников (если существует или можно создать)
4. `$HOME/.autopilot/bin` - Fallback по умолчанию

```bash
# Примеры
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

В Autopilot есть пять встроенных агентов, между которыми можно переключаться клавишей `Tab`.

- **build** - По умолчанию, агент с полным доступом для разработки
- **plan** - Агент только для чтения для анализа и изучения кода
  - По умолчанию запрещает редактирование файлов
  - Запрашивает разрешение перед выполнением bash-команд
  - Идеален для изучения незнакомых кодовых баз или планирования изменений
- **ask** - Отвечает на вопросы о кодовой базе и концепциях ПО. Никогда не редактирует файлы и не выполняет команды, изменяющие состояние.
- **debug** - Диагностирует сбои, читая код и запуская сборки и тесты. Никогда не редактирует файлы; передаёт конкретный план исправления в **build**.
- **multitask** - Оркестрирует большие запросы, разбивая их на независимые рабочие потоки, выполняя их параллельно и объединяя результаты.

Также включен сабагент **general** для сложных поисков и многошаговых задач.
Он используется внутренне и может быть вызван в сообщениях через `@general`.

Подробнее об [agents](https://autopilot.ai/docs/agents).

### Документация

Больше информации о том, как настроить Autopilot: [**наши docs**](https://autopilot.ai/docs).

### Вклад

Если вы хотите внести вклад в Autopilot, прочитайте [contributing docs](./CONTRIBUTING.md) перед тем, как отправлять pull request.

### Разработка на базе Autopilot

Если вы делаете проект, связанный с Autopilot, и используете "autopilot" как часть имени (например, "autopilot-dashboard" или "autopilot-mobile"), добавьте примечание в README, чтобы уточнить, что проект не создан командой Autopilot и не аффилирован с нами.

---

**Присоединяйтесь к нашему сообществу** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
