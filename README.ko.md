<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">오픈 소스 AI 코딩 에이전트.</p>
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

### 터미널 UI

Autopilot의 기본 인터페이스는 터미널 UI(TUI)이며, 인수 없이 `autopilot`을 실행하면 시작됩니다.

- **세션 사이드바** — 새 대화 시작, 세션 전환, 이름 변경, 고정 또는 삭제
- **작업 스트림** — 채팅 메시지와 에이전트 단계(bash 명령, 파일 편집, diff)를 실시간으로 확인
- **프롬프트 입력** — 슬래시 명령과 @멘션으로 프롬프트 작성
- **에이전트** — `Tab` 키로 `build`, `plan`, `ask`, `debug`, `multitask` 에이전트 전환
- **실행 모드** — `/modes`를 실행하여 **Standard**, **Build**, **Plan** 모드 전환
- **키바인드** — `Ctrl+X`가 리더 키이며, `n`(새 세션), `l`(세션 목록), `t`(테마) 같은 단축키를 이어서 누릅니다. `Ctrl+P`는 모든 명령을 표시합니다

### 설치

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# 패키지 매니저
npm i -g autopilot-ai@latest        # bun/pnpm/yarn 도 가능
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS 및 Linux (권장, 항상 최신)
brew install autopilot              # macOS 및 Linux (공식 brew formula, 업데이트 빈도 낮음)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # 어떤 OS든
nix run nixpkgs#autopilot           # 또는 github:anomalyco/autopilot 로 최신 dev 브랜치
```

> [!TIP]
> 설치 전에 0.1.x 보다 오래된 버전을 제거하세요.

### 데스크톱 앱 (BETA)

Autopilot 는 데스크톱 앱으로도 제공됩니다. [releases page](https://github.com/anomalyco/autopilot/releases) 에서 직접 다운로드하거나 [autopilot.ai/download](https://autopilot.ai/download) 를 이용하세요.

| 플랫폼                | 다운로드                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, 또는 AppImage       |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### 설치 디렉터리

설치 스크립트는 설치 경로를 다음 우선순위로 결정합니다.

1. `$AUTOPILOT_INSTALL_DIR` - 사용자 지정 설치 디렉터리
2. `$XDG_BIN_DIR` - XDG Base Directory Specification 준수 경로
3. `$HOME/bin` - 표준 사용자 바이너리 디렉터리 (존재하거나 생성 가능할 경우)
4. `$HOME/.autopilot/bin` - 기본 폴백

```bash
# 예시
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot 에는 내장 에이전트 5개가 있으며 `Tab` 키로 전환할 수 있습니다.

- **build** - 기본값, 개발 작업을 위한 전체 권한 에이전트
- **plan** - 분석 및 코드 탐색을 위한 읽기 전용 에이전트
  - 기본적으로 파일 편집을 거부
  - bash 명령 실행 전에 권한을 요청
  - 낯선 코드베이스를 탐색하거나 변경을 계획할 때 적합
- **ask** - 코드베이스와 소프트웨어 개념에 대한 질문에 답합니다. 파일을 편집하지 않으며 상태를 변경하는 명령도 실행하지 않습니다.
- **debug** - 코드를 읽고 빌드와 테스트를 실행하여 실패를 진단합니다. 파일을 편집하지 않으며 구체적인 수정 계획을 **build** 에 전달합니다.
- **multitask** - 큰 요청을 독립적인 작업 스트림으로 분해하여 병렬로 실행하고 결과를 통합합니다.

또한 복잡한 검색과 여러 단계 작업을 위한 **general** 서브 에이전트가 포함되어 있습니다.
내부적으로 사용되며, 메시지에서 `@general` 로 호출할 수 있습니다.

[agents](https://autopilot.ai/docs/agents) 에 대해 더 알아보세요.

### 문서

Autopilot 설정에 대한 자세한 내용은 [**문서**](https://autopilot.ai/docs) 를 참고하세요.

### 기여하기

Autopilot 에 기여하고 싶다면, Pull Request 를 제출하기 전에 [contributing docs](./CONTRIBUTING.md) 를 읽어주세요.

### Autopilot 기반으로 만들기

Autopilot 와 관련된 프로젝트를 진행하면서 이름에 "autopilot"(예: "autopilot-dashboard" 또는 "autopilot-mobile") 를 포함한다면, README 에 해당 프로젝트가 Autopilot 팀이 만든 것이 아니며 어떤 방식으로도 우리와 제휴되어 있지 않다는 점을 명시해 주세요.

---

**커뮤니티에 참여하기** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
