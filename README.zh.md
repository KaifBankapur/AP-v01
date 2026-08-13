<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">开源的 AI Coding Agent。</p>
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

### 终端界面 (TUI)

Autopilot 的主要界面是终端界面 (TUI)，直接运行 `autopilot`（不带参数）即可启动。

- **会话侧边栏** — 开启新的聊天、切换会话、重命名、置顶或删除会话
- **任务流** — 实时跟踪聊天消息和智能体步骤（bash 命令、文件编辑、diff）
- **提示输入框** — 使用斜杠命令和 @提及 输入提示
- **Agents** — 用 `Tab` 键在 `build`、`plan`、`ask`、`debug` 和 `multitask` 智能体之间切换
- **执行模式** — 运行 `/modes` 在 **Standard**、**Build** 和 **Plan** 之间切换
- **键盘快捷键** — `Ctrl+X` 是引导键；按下后接一个快捷键，如 `n`（新建会话）、`l`（会话列表）或 `t`（主题）；`Ctrl+P` 列出所有命令

### 安装

```bash
# 直接安装 (YOLO)
curl -fsSL https://autopilot.ai/install | bash

# 软件包管理器
npm i -g autopilot-ai@latest        # 也可使用 bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS 和 Linux（推荐，始终保持最新）
brew install autopilot              # macOS 和 Linux（官方 brew formula，更新频率较低）
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # 任意系统
nix run nixpkgs#autopilot           # 或用 github:anomalyco/autopilot 获取最新 dev 分支
```

> [!TIP]
> 安装前请先移除 0.1.x 之前的旧版本。

### 桌面应用程序 (BETA)

Autopilot 也提供桌面版应用。可直接从 [发布页 (releases page)](https://github.com/anomalyco/autopilot/releases) 或 [autopilot.ai/download](https://autopilot.ai/download) 下载。

| 平台                  | 下载文件                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`、`.rpm` 或 AppImage          |

```bash
# macOS (Homebrew Cask)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### 安装目录

安装脚本按照以下优先级决定安装路径：

1. `$AUTOPILOT_INSTALL_DIR` - 自定义安装目录
2. `$XDG_BIN_DIR` - 符合 XDG 基础目录规范的路径
3. `$HOME/bin` - 如果存在或可创建的用户二进制目录
4. `$HOME/.autopilot/bin` - 默认备用路径

```bash
# 示例
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot 内置五种 Agent，可用 `Tab` 键快速切换：

- **build** - 默认模式，具备完整权限，适合开发工作
- **plan** - 只读模式，适合代码分析与探索
  - 默认拒绝修改文件
  - 运行 bash 命令前会询问
  - 便于探索未知代码库或规划改动
- **ask** - 回答关于代码库和软件概念的问题。从不修改文件，也不执行会改变状态的命令。
- **debug** - 通过阅读代码并运行构建和测试来诊断失败。从不修改文件；将具体的修复方案交给 **build**。
- **multitask** - 将大型请求分解为独立的工作流，并行执行，并整合结果。

另外还包含一个 **general** 子 Agent，用于复杂搜索和多步任务，内部使用，也可在消息中输入 `@general` 调用。

了解更多 [Agents](https://autopilot.ai/docs/agents) 相关信息。

### 文档

更多配置说明请查看我们的 [**官方文档**](https://autopilot.ai/docs)。

### 参与贡献

如有兴趣贡献代码，请在提交 PR 前阅读 [贡献指南 (Contributing Docs)](./CONTRIBUTING.md)。

### 基于 Autopilot 进行开发

如果你在项目名中使用了 “autopilot”（如 “autopilot-dashboard” 或 “autopilot-mobile”），请在 README 里注明该项目不是 Autopilot 团队官方开发，且不存在隶属关系。

---

**加入我们的社区** [飞书](https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=52ao9352-5623-4fa0-b7dd-3407c392c1af&qr_code=true) | [X.com](https://x.com/autopilot)
