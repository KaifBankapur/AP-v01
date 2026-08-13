<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">El agente de programación con IA de código abierto.</p>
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

### Interfaz de terminal

La interfaz principal de Autopilot es la interfaz de terminal (TUI), que se inicia ejecutando `autopilot` sin argumentos.

- **Barra lateral de sesiones** — inicia nuevos chats, cambia entre sesiones, renombra, fija o elimina
- **Flujo de tareas** — sigue los mensajes del chat y los pasos del agente (comandos bash, ediciones de archivos, diffs) en tiempo real
- **Compositor de mensajes** — escribe mensajes con comandos de barra y @menciones
- **Agents** — cambia entre los agentes `build`, `plan`, `ask`, `debug` y `multitask` con la tecla `Tab`
- **Modos de ejecución** — ejecuta `/modes` para cambiar entre **Standard**, **Build** y **Plan**
- **Atajos de teclado** — `Ctrl+X` es la tecla líder; púlsala seguida de un atajo como `n` (nueva sesión), `l` (lista de sesiones) o `t` (temas); `Ctrl+P` muestra todos los comandos

### Instalación

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Gestores de paquetes
npm i -g autopilot-ai@latest        # o bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS y Linux (recomendado, siempre al día)
brew install autopilot              # macOS y Linux (fórmula oficial de brew, se actualiza menos)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # cualquier sistema
nix run nixpkgs#autopilot           # o github:anomalyco/autopilot para la rama dev más reciente
```

> [!TIP]
> Elimina versiones anteriores a 0.1.x antes de instalar.

### App de escritorio (BETA)

Autopilot también está disponible como aplicación de escritorio. Descárgala directamente desde la [página de releases](https://github.com/anomalyco/autopilot/releases) o desde [autopilot.ai/download](https://autopilot.ai/download).

| Plataforma            | Descarga                            |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, o AppImage          |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Directorio de instalación

El script de instalación respeta el siguiente orden de prioridad para la ruta de instalación:

1. `$AUTOPILOT_INSTALL_DIR` - Directorio de instalación personalizado
2. `$XDG_BIN_DIR` - Ruta compatible con la especificación XDG Base Directory
3. `$HOME/bin` - Directorio binario estándar del usuario (si existe o se puede crear)
4. `$HOME/.autopilot/bin` - Alternativa por defecto

```bash
# Ejemplos
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agentes

Autopilot incluye cinco agentes integrados que puedes alternar con la tecla `Tab`.

- **build** - Por defecto, agente con acceso completo para tareas de desarrollo
- **plan** - Agente de solo lectura para análisis y exploración de código
  - Deniega ediciones de archivos por defecto
  - Pide permiso antes de ejecutar comandos bash
  - Ideal para explorar codebases desconocidas o planificar cambios
- **ask** - Responde preguntas sobre la base de código y conceptos de software. Nunca edita archivos ni ejecuta comandos que cambien el estado.
- **debug** - Diagnostica fallos leyendo el código y ejecutando builds y tests. Nunca edita archivos; entrega un plan de corrección concreto a **build**.
- **multitask** - Orquesta solicitudes grandes descomponiéndolas en flujos de trabajo independientes, ejecutándolos en paralelo e integrando los resultados.

Además, incluye un subagente **general** para búsquedas complejas y tareas de varios pasos.
Se usa internamente y se puede invocar con `@general` en los mensajes.

Más información sobre [agentes](https://autopilot.ai/docs/agents).

### Documentación

Para más información sobre cómo configurar Autopilot, [**ve a nuestra documentación**](https://autopilot.ai/docs).

### Contribuir

Si te interesa contribuir a Autopilot, lee nuestras [docs de contribución](./CONTRIBUTING.md) antes de enviar un pull request.

### Proyectos basados en Autopilot

Si estás trabajando en un proyecto basado en Autopilot y usas "autopilot" como parte del nombre, por ejemplo, "autopilot-dashboard" u "autopilot-mobile", agrega una nota en tu README para aclarar que no está hecho por el equipo de Autopilot y que no está afiliado con nosotros de ninguna manera.

---

**Únete a nuestra comunidad** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
