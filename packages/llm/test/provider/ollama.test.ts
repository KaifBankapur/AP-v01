import { describe, expect } from "bun:test"
import { Effect } from "effect"
import { HttpClientRequest } from "effect/unstable/http"
import { LLM } from "../../src"
import { LLMClient } from "../../src/route"
import * as Ollama from "../../src/providers/ollama"
import { it } from "../lib/effect"
import { dynamicResponse } from "../lib/http"
import { sseEvents } from "../lib/sse"

const request = LLM.request({
  id: "req_ollama",
  model: Ollama.configure().model("llama3.1"),
  system: "You are concise.",
  prompt: "Say hello.",
  generation: { maxTokens: 20, temperature: 0 },
})

const deltaChunk = (delta: object, finishReason: string | null = null) => ({
  id: "chatcmpl_fixture",
  choices: [{ delta, finish_reason: finishReason }],
  usage: null,
})

const chunkResponse = (...chunks: ReadonlyArray<object>) =>
  sseEvents(...chunks.map((chunk) => deltaChunk(chunk)), deltaChunk({}, "stop"))

describe("Ollama provider facade", () => {
  it.effect("configures the OpenAI-compatible Chat route at the local Ollama endpoint", () =>
    Effect.gen(function* () {
      const model = Ollama.configure().model("llama3.1")
      expect(model).toMatchObject({
        id: "llama3.1",
        provider: "ollama",
        route: { id: "openai-compatible-chat" },
      })
      expect(model.route.endpoint.baseURL).toBe("http://127.0.0.1:11434/v1")
      expect(String(Ollama.id)).toBe("ollama")
    }),
  )

  it.effect("accepts a custom baseURL", () =>
    Effect.gen(function* () {
      const model = Ollama.configure({ baseURL: "http://localhost:11435/v1" }).model("llama3.1")
      expect(model.route.endpoint.baseURL).toBe("http://localhost:11435/v1")
    }),
  )

  it.effect("sends no auth by default for a local Ollama daemon", () =>
    Effect.gen(function* () {
      const response = yield* LLMClient.generate(request).pipe(
        Effect.provide(
          dynamicResponse((input) =>
            Effect.gen(function* () {
              const web = yield* HttpClientRequest.toWeb(input.request).pipe(Effect.orDie)
              expect(web.url).toBe("http://127.0.0.1:11434/v1/chat/completions")
              expect(web.headers.get("authorization")).toBeNull()
              expect(JSON.parse(input.text)).toMatchObject({
                model: "llama3.1",
                messages: [
                  { role: "system", content: "You are concise." },
                  { role: "user", content: "Say hello." },
                ],
              })
              return input.respond(chunkResponse({ role: "assistant", content: "Hello" }), {
                headers: { "content-type": "text/event-stream" },
              })
            }),
          ),
        ),
      )
      expect(response.text).toBe("Hello")
      expect(response.events.at(-1)).toMatchObject({ type: "finish", reason: "stop" })
    }),
  )

  it.effect("adds bearer auth when an api key is configured", () =>
    Effect.gen(function* () {
      const keyed = LLM.request({
        model: Ollama.configure({ apiKey: "secret" }).model("llama3.1"),
        prompt: "Hi",
      })
      yield* LLMClient.generate(keyed).pipe(
        Effect.provide(
          dynamicResponse((input) =>
            Effect.gen(function* () {
              const web = yield* HttpClientRequest.toWeb(input.request).pipe(Effect.orDie)
              expect(web.headers.get("authorization")).toBe("Bearer secret")
              return input.respond(chunkResponse({ role: "assistant", content: "Hi" }), {
                headers: { "content-type": "text/event-stream" },
              })
            }),
          ),
        ),
      )
    }),
  )
})
