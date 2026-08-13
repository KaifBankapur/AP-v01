<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">オープンソースのAIコーディングエージェント。</p>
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

### ターミナル UI

Autopilot の主要インターフェースはターミナル UI（TUI）で、引数なしで `autopilot` を実行すると起動します。

- **セッションサイドバー** — 新しいチャットを開始、セッションを切り替え、名前の変更、ピン留め、削除ができます
- **タスクストリーム** — チャットメッセージとエージェントのステップ（bash コマンド、ファイル編集、diff）をリアルタイムで追跡
- **プロンプトコンポーザー** — スラッシュコマンドと @メンションでプロンプトを入力
- **エージェント** — `Tab` キーで `build`、`plan`、`ask`、`debug`、`multitask` エージェントを切り替え
- **実行モード** — `/modes` を実行して **Standard**、**Build**、**Plan** を切り替え
- **キーバインド** — `Ctrl+X` がリーダーキーです。続けて `n`（新規セッション）、`l`（セッション一覧）、`t`（テーマ）などのショートカットを押します。`Ctrl+P` で全コマンドを一覧表示

### インストール

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# パッケージマネージャー
npm i -g autopilot-ai@latest        # bun/pnpm/yarn でもOK
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS と Linux（推奨。常に最新）
brew install autopilot              # macOS と Linux（公式 brew formula。更新頻度は低め）
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # どのOSでも
nix run nixpkgs#autopilot           # または github:anomalyco/autopilot で最新 dev ブランチ
```

> [!TIP]
> インストール前に 0.1.x より古いバージョンを削除してください。

### デスクトップアプリ (BETA)

Autopilot はデスクトップアプリとしても利用できます。[releases page](https://github.com/anomalyco/autopilot/releases) から直接ダウンロードするか、[autopilot.ai/download](https://autopilot.ai/download) を利用してください。

| プラットフォーム      | ダウンロード                        |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`、`.rpm`、または AppImage     |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### インストールディレクトリ

インストールスクリプトは、インストール先パスを次の優先順位で決定します。

1. `$AUTOPILOT_INSTALL_DIR` - カスタムのインストールディレクトリ
2. `$XDG_BIN_DIR` - XDG Base Directory Specification に準拠したパス
3. `$HOME/bin` - 標準のユーザー用バイナリディレクトリ（存在する場合、または作成できる場合）
4. `$HOME/.autopilot/bin` - デフォルトのフォールバック

```bash
# 例
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot には組み込みの Agent が5つあり、`Tab` キーで切り替えられます。

- **build** - デフォルト。開発向けのフルアクセス Agent
- **plan** - 分析とコード探索向けの読み取り専用 Agent
  - デフォルトでファイル編集を拒否
  - bash コマンド実行前に確認
  - 未知のコードベース探索や変更計画に最適
- **ask** - コードベースやソフトウェアの概念についての質問に答えます。ファイルを編集せず、状態を変更するコマンドも実行しません。
- **debug** - コードを読み、ビルドとテストを実行して障害を診断します。ファイルは編集せず、具体的な修正計画を **build** に渡します。
- **multitask** - 大きなリクエストを独立したワークストリームに分解し、並列実行して結果を統合します。

また、複雑な検索やマルチステップのタスク向けに **general** サブ Agent も含まれています。
内部的に使用されており、メッセージで `@general` と入力して呼び出せます。

[agents](https://autopilot.ai/docs/agents) の詳細はこちら。

### ドキュメント

Autopilot の設定については [**ドキュメント**](https://autopilot.ai/docs) を参照してください。

### コントリビュート

Autopilot に貢献したい場合は、Pull Request を送る前に [contributing docs](./CONTRIBUTING.md) を読んでください。

### Autopilot の上に構築する

Autopilot に関連するプロジェクトで、名前に "autopilot"（例: "autopilot-dashboard" や "autopilot-mobile"）を含める場合は、そのプロジェクトが Autopilot チームによって作られたものではなく、いかなる形でも関係がないことを README に明記してください。

---

**コミュニティに参加** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
