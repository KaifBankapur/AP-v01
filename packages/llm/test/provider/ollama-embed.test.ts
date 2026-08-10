import { describe, expect } from "bun:test"
import { Effect } from "effect"
import { HttpClientRequest } from "effect/unstable/http"
import { OllamaEmbed } from "../../src/protocols"
import { it } from "../lib/effect"
import { dynamicResponse } from "../lib/http"

describe("OllamaEmbed", () => {
  it.effect("posts an embeddings request and decodes the response", () =>
    Effect.gen(function* () {
      const result = yield* OllamaEmbed.embed({
        model: "nomic-embed-text",
        input: ["hello", "world"],
      }).pipe(
        Effect.provide(
          dynamicResponse((input) =>
            Effect.gen(function* () {
              const web = yield* HttpClientRequest.toWeb(input.request).pipe(Effect.orDie)
              expect(web.url).toBe("http://127.0.0.1:11434/api/embed")
              expect(web.headers.get("content-type")).toContain("application/json")
              expect(JSON.parse(input.text)).toEqual({ model: "nomic-embed-text", input: ["hello", "world"] })
              return input.respond(
                JSON.stringify({
                  model: "nomic-embed-text",
                  embeddings: [
                    [0.1, 0.2],
                    [0.3, 0.4],
                  ],
                  prompt_eval_count: 4,
                }),
                { headers: { "content-type": "application/json" } },
              )
            }),
          ),
        ),
      )

      expect(result).toMatchObject({
        model: "nomic-embed-text",
        embeddings: [
          [0.1, 0.2],
          [0.3, 0.4],
        ],
        prompt_eval_count: 4,
      })
    }),
  )

  it.effect("honors a custom base URL, keep-alive, and api key", () =>
    Effect.gen(function* () {
      yield* OllamaEmbed.embed({
        model: "nomic-embed-text",
        input: ["hello"],
        keepAlive: "5m",
        baseURL: "http://localhost:11435",
        apiKey: "secret",
      }).pipe(
        Effect.provide(
          dynamicResponse((input) =>
            Effect.gen(function* () {
              const web = yield* HttpClientRequest.toWeb(input.request).pipe(Effect.orDie)
              expect(web.url).toBe("http://localhost:11435/api/embed")
              expect(web.headers.get("authorization")).toBe("Bearer secret")
              expect(JSON.parse(input.text)).toEqual({
                model: "nomic-embed-text",
                input: ["hello"],
                keep_alive: "5m",
              })
              return input.respond(JSON.stringify({ model: "nomic-embed-text", embeddings: [[0.1]] }), {
                headers: { "content-type": "application/json" },
              })
            }),
          ),
        ),
      )
    }),
  )
})
