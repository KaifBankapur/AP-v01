<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Logo do Autopilot">
    </picture>
  </a>
</p>
<p align="center">O agente de programação com IA de código aberto.</p>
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

### Interface de terminal

A interface principal do Autopilot é a interface de terminal (TUI), iniciada executando `autopilot` sem argumentos.

- **Barra lateral de sessões** — inicie novos chats, alterne entre sessões, renomeie, fixe ou exclua
- **Fluxo de tarefas** — acompanhe mensagens de chat e etapas do agente (comandos bash, edições de arquivos, diffs) em tempo real
- **Compositor de prompt** — escreva prompts com comandos de barra e @menções
- **Agentes** — alterne entre os agentes `build`, `plan`, `ask`, `debug` e `multitask` com a tecla `Tab`
- **Modos de execução** — execute `/modes` para alternar entre **Standard**, **Build** e **Plan**
- **Atalhos de teclado** — `Ctrl+X` é a tecla líder; pressione-a seguida de um atalho como `n` (nova sessão), `l` (lista de sessões) ou `t` (temas); `Ctrl+P` lista todos os comandos

### Instalação

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Gerenciadores de pacotes
npm i -g autopilot-ai@latest        # ou bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS e Linux (recomendado, sempre atualizado)
brew install autopilot              # macOS e Linux (fórmula oficial do brew, atualiza menos)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # qualquer sistema
nix run nixpkgs#autopilot           # ou github:anomalyco/autopilot para a branch dev mais recente
```

> [!TIP]
> Remova versões anteriores a 0.1.x antes de instalar.

### App desktop (BETA)

O Autopilot também está disponível como aplicativo desktop. Baixe diretamente pela [página de releases](https://github.com/anomalyco/autopilot/releases) ou em [autopilot.ai/download](https://autopilot.ai/download).

| Plataforma            | Download                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm` ou AppImage          |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Diretório de instalação

O script de instalação respeita a seguinte ordem de prioridade para o caminho de instalação:

1. `$AUTOPILOT_INSTALL_DIR` - Diretório de instalação personalizado
2. `$XDG_BIN_DIR` - Caminho compatível com a especificação XDG Base Directory
3. `$HOME/bin` - Diretório binário padrão do usuário (se existir ou puder ser criado)
4. `$HOME/.autopilot/bin` - Fallback padrão

```bash
# Exemplos
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

O Autopilot inclui cinco agents integrados, que você pode alternar com a tecla `Tab`.

- **build** - Padrão, agent com acesso total para trabalho de desenvolvimento
- **plan** - Agent somente leitura para análise e exploração de código
  - Nega edições de arquivos por padrão
  - Pede permissão antes de executar comandos bash
  - Ideal para explorar codebases desconhecidas ou planejar mudanças
- **ask** - Responde perguntas sobre a base de código e conceitos de software. Nunca edita arquivos e nunca executa comandos que mudam o estado.
- **debug** - Diagnostica falhas lendo o código e executando builds e testes. Nunca edita arquivos; entrega um plano de correção concreto ao **build**.
- **multitask** - Orquestra solicitações grandes decompondo-as em fluxos de trabalho independentes, executando-os em paralelo e integrando os resultados.

Também há um subagent **general** para buscas complexas e tarefas em várias etapas.
Ele é usado internamente e pode ser invocado com `@general` nas mensagens.

Saiba mais sobre [agents](https://autopilot.ai/docs/agents).

### Documentação

Para mais informações sobre como configurar o Autopilot, [**veja nossa documentação**](https://autopilot.ai/docs).

### Contribuir

Se você tem interesse em contribuir com o Autopilot, leia os [contributing docs](./CONTRIBUTING.md) antes de enviar um pull request.

### Construindo com Autopilot

Se você estiver trabalhando em um projeto relacionado ao Autopilot e estiver usando "autopilot" como parte do nome (por exemplo, "autopilot-dashboard" ou "autopilot-mobile"), adicione uma nota no README para deixar claro que não foi construído pela equipe do Autopilot e não é afiliado a nós de nenhuma forma.

---

**Junte-se à nossa comunidade** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
