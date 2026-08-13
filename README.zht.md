<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">開源的 AI Coding Agent。</p>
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

### 終端介面 (TUI)

Autopilot 的主要介面是終端介面 (TUI)，執行 `autopilot`（不帶參數）即可啟動。

- **工作階段側欄** — 開啟新的對話、切換工作階段、重新命名、釘選或刪除
- **任務串流** — 即時追蹤聊天訊息與代理程式步驟（bash 指令、檔案編輯、diff）
- **提示輸入框** — 使用斜線指令與 @提及 來輸入提示
- **Agents** — 用 `Tab` 鍵在 `build`、`plan`、`ask`、`debug` 與 `multitask` 代理之間切換
- **執行模式** — 執行 `/modes` 在 **Standard**、**Build** 與 **Plan** 之間切換
- **鍵盤快速鍵** — `Ctrl+X` 是主鍵；按下後再按快捷鍵，如 `n`（新工作階段）、`l`（工作階段列表）或 `t`（主題）；`Ctrl+P` 列出所有指令

### 安裝

```bash
# 直接安裝 (YOLO)
curl -fsSL https://autopilot.ai/install | bash

# 套件管理員
npm i -g autopilot-ai@latest        # 也可使用 bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS 與 Linux（推薦，始終保持最新）
brew install autopilot              # macOS 與 Linux（官方 brew formula，更新頻率較低）
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # 任何作業系統
nix run nixpkgs#autopilot           # 或使用 github:anomalyco/autopilot 以取得最新開發分支
```

> [!TIP]
> 安裝前請先移除 0.1.x 以前的舊版本。

### 桌面應用程式 (BETA)

Autopilot 也提供桌面版應用程式。您可以直接從 [發佈頁面 (releases page)](https://github.com/anomalyco/autopilot/releases) 或 [autopilot.ai/download](https://autopilot.ai/download) 下載。

| 平台                  | 下載連結                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, 或 AppImage         |

```bash
# macOS (Homebrew Cask)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### 安裝目錄

安裝腳本會依據以下優先順序決定安裝路徑：

1. `$AUTOPILOT_INSTALL_DIR` - 自定義安裝目錄
2. `$XDG_BIN_DIR` - 符合 XDG 基礎目錄規範的路徑
3. `$HOME/bin` - 標準使用者執行檔目錄 (若存在或可建立)
4. `$HOME/.autopilot/bin` - 預設備用路徑

```bash
# 範例
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot 內建了五種 Agent，您可以使用 `Tab` 鍵快速切換。

- **build** - 預設模式，具備完整權限的 Agent，適用於開發工作。
- **plan** - 唯讀模式，適用於程式碼分析與探索。
  - 預設禁止修改檔案。
  - 執行 bash 指令前會詢問權限。
  - 非常適合用來探索陌生的程式碼庫或規劃變更。
- **ask** - 回答關於程式碼庫與軟體概念的問題。絕不修改檔案，也絕不執行會變更狀態的指令。
- **debug** - 透過閱讀程式碼並執行建置與測試來診斷失敗。絕不修改檔案；將具體的修復方案交給 **build**。
- **multitask** - 將大型請求拆解為獨立的工作流，平行執行，並整合結果。

此外，Autopilot 還包含一個 **general** 子 Agent，用於處理複雜搜尋與多步驟任務。此 Agent 供系統內部使用，亦可透過在訊息中輸入 `@general` 來呼叫。

了解更多關於 [Agents](https://autopilot.ai/docs/agents) 的資訊。

### 線上文件

關於如何設定 Autopilot 的詳細資訊，請參閱我們的 [**官方文件**](https://autopilot.ai/docs)。

### 參與貢獻

如果您有興趣參與 Autopilot 的開發，請在提交 Pull Request 前先閱讀我們的 [貢獻指南 (Contributing Docs)](./CONTRIBUTING.md)。

### 基於 Autopilot 進行開發

如果您正在開發與 Autopilot 相關的專案，並在名稱中使用了 "autopilot"（例如 "autopilot-dashboard" 或 "autopilot-mobile"），請在您的 README 中加入聲明，說明該專案並非由 Autopilot 團隊開發，且與我們沒有任何隸屬關係。

---

**加入我們的社群** [飞书](https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=52ao9352-5623-4fa0-b7dd-3407c392c1af&qr_code=true) | [X.com](https://x.com/autopilot)
