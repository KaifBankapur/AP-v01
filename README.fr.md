<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Logo Autopilot">
    </picture>
  </a>
</p>
<p align="center">L'agent de codage IA open source.</p>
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

L'interface principale d'Autopilot est l'interface de terminal (TUI), lancée en exécutant `autopilot` sans argument.

- **Barre latérale de sessions** — démarrez de nouvelles conversations, changez de session, renommez, épinglez ou supprimez
- **Flux de tâches** — suivez les messages du chat et les étapes de l'agent (commandes bash, modifications de fichiers, diffs) en temps réel
- **Composeur de prompt** — écrivez des prompts avec des commandes slash et des @mentions
- **Agents** — passez de `build` à `plan`, `ask`, `debug` ou `multitask` avec la touche `Tab`
- **Modes d'exécution** — exécutez `/modes` pour passer entre **Standard**, **Build** et **Plan**
- **Raccourcis clavier** — `Ctrl+X` est la touche leader ; appuyez dessus puis sur un raccourci comme `n` (nouvelle session), `l` (liste des sessions) ou `t` (thèmes) ; `Ctrl+P` liste toutes les commandes

### Installation

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Gestionnaires de paquets
npm i -g autopilot-ai@latest        # ou bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS et Linux (recommandé, toujours à jour)
brew install autopilot              # macOS et Linux (formule officielle brew, mise à jour moins fréquente)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # n'importe quel OS
nix run nixpkgs#autopilot           # ou github:anomalyco/autopilot pour la branche dev la plus récente
```

> [!TIP]
> Supprimez les versions antérieures à 0.1.x avant d'installer.

### Application de bureau (BETA)

Autopilot est aussi disponible en application de bureau. Téléchargez-la directement depuis la [page des releases](https://github.com/anomalyco/autopilot/releases) ou [autopilot.ai/download](https://autopilot.ai/download).

| Plateforme            | Téléchargement                      |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, ou AppImage         |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Répertoire d'installation

Le script d'installation respecte l'ordre de priorité suivant pour le chemin d'installation :

1. `$AUTOPILOT_INSTALL_DIR` - Répertoire d'installation personnalisé
2. `$XDG_BIN_DIR` - Chemin conforme à la spécification XDG Base Directory
3. `$HOME/bin` - Répertoire binaire utilisateur standard (s'il existe ou peut être créé)
4. `$HOME/.autopilot/bin` - Repli par défaut

```bash
# Exemples
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

Autopilot inclut cinq agents intégrés que vous pouvez basculer avec la touche `Tab`.

- **build** - Par défaut, agent avec accès complet pour le travail de développement
- **plan** - Agent en lecture seule pour l'analyse et l'exploration du code
  - Refuse les modifications de fichiers par défaut
  - Demande l'autorisation avant d'exécuter des commandes bash
  - Idéal pour explorer une base de code inconnue ou planifier des changements
- **ask** - Répond aux questions sur la base de code et les concepts logiciels. Ne modifie jamais les fichiers et n'exécute jamais de commandes qui changent l'état.
- **debug** - Diagnostique les échecs en lisant le code et en exécutant les builds et les tests. Ne modifie jamais les fichiers ; transmet un plan de correction concret à **build**.
- **multitask** - Orchestre les grandes demandes en les décomposant en flux de travail indépendants, en les exécutant en parallèle et en intégrant les résultats.

Un sous-agent **general** est aussi inclus pour les recherches complexes et les tâches en plusieurs étapes.
Il est utilisé en interne et peut être invoqué via `@general` dans les messages.

En savoir plus sur les [agents](https://autopilot.ai/docs/agents).

### Documentation

Pour plus d'informations sur la configuration d'Autopilot, [**consultez notre documentation**](https://autopilot.ai/docs).

### Contribuer

Si vous souhaitez contribuer à Autopilot, lisez nos [docs de contribution](./CONTRIBUTING.md) avant de soumettre une pull request.

### Construire avec Autopilot

Si vous travaillez sur un projet lié à Autopilot et que vous utilisez "autopilot" dans le nom du projet (par exemple, "autopilot-dashboard" ou "autopilot-mobile"), ajoutez une note dans votre README pour préciser qu'il n'est pas construit par l'équipe Autopilot et qu'il n'est pas affilié à nous.

---

**Rejoignez notre communauté** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
