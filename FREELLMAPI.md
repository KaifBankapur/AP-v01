# Unlimited coding with FreeLLMAPI

Autopilot can use [FreeLLMAPI](https://freellmapi.com) as a local,
OpenAI-compatible gateway. FreeLLMAPI owns the upstream free-model pool, quota,
and fallback, so Autopilot only needs one provider entry and a model such as
`auto`.

This setup gives both the **CLI** and the **VS Code extension** the same
unlimited model pool because they read the same Autopilot configuration.

## How it fits together

```text
Autopilot CLI / VS Code extension
        │  OpenAI-compatible /v1/chat/completions
        ▼
FreeLLMAPI  http://127.0.0.1:31415/v1
        │  routes + fallback + quota
        ▼
Free upstream model pool
```

- FreeLLMAPI listens on loopback only: `127.0.0.1:31415`.
- Autopilot uses the `freellmapi` provider with the local API key.
- The default model is `freellmapi/auto`; the small model is also
  `freellmapi/auto`. Autopilot displays this model as **Unlimited** in the
  model selector.

## One-time setup

1. Start the FreeLLMAPI desktop app and make sure its local API server is
   listening on `127.0.0.1:31415`.

2. Point Autopilot at the local gateway:

   ```powershell
   autopilot freellmapi setup --api-key freellmapi-<your-key>
   ```

   This writes the `freellmapi` provider plus the global defaults:

   ```jsonc
   {
     "provider": {
       "freellmapi": {
         "name": "FreeLLMAPI",
         "npm": "@ai-sdk/openai-compatible",
         "api": "http://127.0.0.1:31415/v1",
         "env": ["FREELLMAPI_API_KEY"],
         "options": {
           "baseURL": "http://127.0.0.1:31415/v1",
           "apiKey": "freellmapi-<your-key>"
         }
       }
     },
     "model": "freellmapi/auto",
     "small_model": "freellmapi/auto"
   }
   ```

3. Check the gateway and catalog:

   ```powershell
   autopilot freellmapi status
   autopilot freellmapi models
   ```

   Expected output includes the gateway URL, the configured model, and the
   number of discovered models.

4. Select a different default at any time:

   ```powershell
   autopilot freellmapi use auto
   autopilot freellmapi models
   ```

## CLI usage

Run from a project directory:

```powershell
autopilot run "Explain this repository" --auto
```

Or pin a specific FreeLLMAPI model for one run:

```powershell
autopilot run "Fix the failing test" --auto -m freellmapi/auto
```

Autopilot uses `small_model` (`freellmapi/auto`) for lightweight work such as
session titles, and the main model for the coding loop.

### Tool calling

The global config that shipped with this setup marks the `auto` model with
`tool_call: false`. That disables file editing and shell tools in the coding
agent. If FreeLLMAPI's `auto` model supports tools, remove that flag (or let
the provider's `/v1/models` discovery supply the capabilities) before doing
real coding work.

### Local mode note

Autopilot's `local` mode only permits Ollama/AirLLM. If a project config sets
`local.mode: "local"`, either switch it to `cloud`/`hybrid` or use the CLI
override:

```powershell
autopilot local mode hybrid
```

The repository's `packages/autopilot/autopilot.json` uses `hybrid` and targets
`freellmapi/auto`, with Ollama as a fallback.

## VS Code (IDE) usage

The VS Code extension is a thin launcher for the same `autopilot` CLI, so it
inherits the FreeLLMAPI provider and defaults automatically.

1. Install the extension from `sdks/vscode` (or the marketplace build).
2. Open a workspace and press `Ctrl+Esc` (`Cmd+Esc` on macOS) to open Autopilot
   in a split terminal, or `Ctrl+Shift+Esc` for a new session.
3. The extension runs `autopilot --port <port>` in the workspace root. The
   session uses the workspace/global config, including
   `model: "freellmapi/auto"`.

After changing Autopilot or FreeLLMAPI configuration, reload the VS Code window
(`Developer: Reload Window`) so the extension starts a fresh CLI process.

## Verification

Test the gateway directly:

```powershell
curl.exe -s http://127.0.0.1:31415/v1/chat/completions `
  -H "Authorization: Bearer freellmapi-<your-key>" `
  -H "Content-Type: application/json" `
  -d '{\"model\":\"auto\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with exactly OK\"}],\"max_tokens\":32}'
```

Test Autopilot end-to-end:

```powershell
autopilot run "Reply with exactly FRELLMAPI_CLI_OK" --auto
```

Tool calls (the important path for coding agents) should return
`finish_reason: "tool_calls"` with a `tool_calls` array.

## Troubleshooting

- **`model 'qwen2.5-coder:14b' not found`** — the project config is in `local`
  mode and prefers Ollama. Switch to `hybrid`/`cloud` or pass
  `-m freellmapi/auto`.
- **`Local mode: ...`** — same cause: `local.mode` is blocking a cloud
  provider. Use `cloud` or `hybrid`.
- **Gateway unreachable** — start the FreeLLMAPI desktop app, then run
  `autopilot freellmapi status`.
- **Empty catalog** — check that the FreeLLMAPI API key matches
  `FREELLMAPI_API_KEY` and that the local gateway is running.
- **Stale CLI** — `autopilot --version` should match the current source build.
  Rebuild with `bun run script/build.ts --single --skip-install` from
  `packages/autopilot` if the `freellmapi` command is missing.

## Optional: OmniRush bridge

The global config also includes an `omnirush` provider pointed at the local
OpenAI-compatible bridge `http://127.0.0.1:20129/v1`. Its model list is taken
from OmniRush's own catalog: `gpt-6-astra` (GPT 6 Astra), `gpt-6-sol`,
`gpt-5.6-sol`, `meta-muse-spark`, `muse-spark-1.1`, `muse-spark-1.3`, and
`muse-spark-1.2-contributor`. All use a 400,000-token context and a 128,000-token
output limit. It stays unused until you sign in with `omnirush login` and run a
local bridge (for example `Omnirush2API`); FreeLLMAPI remains the default
provider. OmniRush has no public API keys, and OAuth bridges may violate its
terms of service — use at your own risk.

## Security notes

- Keep FreeLLMAPI bound to `127.0.0.1`; do not expose the gateway publicly.
- Use a local-only API key and rotate it if it is shared.
- Detailed request logging captures prompts and code. Leave
  `call_log_pipeline_enabled` disabled unless you are actively debugging, and
  purge request logs afterward.
- Never commit upstream provider credentials to `autopilot.json`; keep them in
  environment variables or a local-only config file.
