import { describe, expect } from "bun:test"
import { Effect } from "effect"
import { HttpClientRequest } from "effect/unstable/http"
import { LLM } from "../../src"
import { LLMClient } from "../../src/route"
import * as AirLLM from "../../src/providers/airllm"
import { it } from "../lib/effect"
import { dynamicResponse } from "../lib/http"
import { sseEvents } from "../lib/sse"

const request = LLM.request({
  id: "req_airllm",
  model: AirLLM.configure().model("Qwen2.5-3B-Instruct-1M"),
  system: "You are concise.",
  prompt: "Say hello.",
})

const deltaChunk = (delta: object, finishReason: string | null = null) => ({
  id: "chatcmpl_fixture",
  choices: [{ delta, finish_reason: finishReason }],
  usage: null,
})

const chunkResponse = (...chunks: ReadonlyArray<object>) =>
  sseEvents(...chunks.map((chunk) => deltaChunk(chunk)), deltaChunk({}, "stop"))

describe("AirLLM provider facade", () => {
  it.effect("configures the OpenAI-compatible Chat route at the local AirLLM bridge", () =>
    Effect.gen(function* () {
      const model = AirLLM.configure().model("Qwen2.5-3B-Instruct-1M")
      expect(model).toMatchObject({
        id: "Qwen2.5-3B-Instruct-1M",
        provider: "airllm",
        route: { id: "openai-compatible-chat" },
      })
      expect(model.route.endpoint.baseURL).toBe("http://127.0.0.1:8766/v1")
      expect(String(AirLLM.id)).toBe("airllm")
    }),
  )

  it.effect("accepts a custom baseURL for external AirLLM deployments", () =>
    Effect.gen(function* () {
      const model = AirLLM.configure({ baseURL: "https://airllm.example/v1" }).model("Qwen2.5-3B-Instruct-1M")
      expect(model.route.endpoint.baseURL).toBe("https://airllm.example/v1")
    }),
  )

  it.effect("sends no auth by default to the local AirLLM bridge", () =>
    Effect.gen(function* () {
      const response = yield* LLMClient.generate(request).pipe(
        Effect.provide(
          dynamicResponse((input) =>
            Effect.gen(function* () {
              const web = yield* HttpClientRequest.toWeb(input.request).pipe(Effect.orDie)
              expect(web.url).toBe("http://127.0.0.1:8766/v1/chat/completions")
              expect(web.headers.get("authorization")).toBeNull()
              expect(JSON.parse(input.text)).toMatchObject({
                model: "Qwen2.5-3B-Instruct-1M",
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
})
