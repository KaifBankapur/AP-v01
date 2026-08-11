#!/usr/bin/env python3
"""OpenAI-compatible AirLLM bridge for AutoPilot.

Exposes the documented local AI endpoint surface:

  GET  /health             service + model state
  GET  /v1/models          OpenAI-compatible model list
  POST /v1/chat/completions OpenAI-compatible chat (SSE streaming + non-stream)
  POST /v1/embeddings      honest 501 (AirLLM backend has no embedding API)

Backed by `airllm.AutoModel`. Model weights are split into layer-wise shards
on first load, so this process needs a CUDA GPU and sufficient disk space on
the shard path. The model loads lazily on the first chat request (or eagerly
with ``--preload``) and generation is serialized under a single lock because
AirLLM executes one inference at a time.

Every long-lived artifact (HF download, layer shards) must live on the same
disk as the layer shard path to avoid exhausting the OS drive. Set ``--hf-cache-dir``
and ``--layer-shards-path`` accordingly; ``HF_HOME`` is set here before any
transformers/airllm import.
"""

import argparse
import json
import os
import sys
import threading
import time
import uuid
from typing import Any

# MUST be set before importing transformers / huggingface_hub / airllm.
def _prepare_env(args: argparse.Namespace) -> None:
    if args.hf_cache_dir:
        os.environ["HF_HOME"] = args.hf_cache_dir
        os.environ.setdefault("HF_HUB_CACHE", os.path.join(args.hf_cache_dir, "hub"))
    if args.hf_token:
        os.environ["HF_TOKEN"] = args.hf_token
    # ASCII-safe console output on Windows.
    if sys.platform == "win32":
        os.environ.setdefault("PYTHONIOENCODING", "utf-8")


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="OpenAI-compatible AirLLM bridge")
    parser.add_argument("--model", default=os.environ.get("AIRLLM_MODEL", "Qwen/Qwen3-30B-A3B"))
    parser.add_argument(
        "--compression",
        choices=("none", "4bit", "8bit"),
        default=os.environ.get("AIRLLM_COMPRESSION", "none"),
    )
    parser.add_argument("--context", type=int, default=int(os.environ.get("AIRLLM_CONTEXT", "4096")))
    parser.add_argument("--gpu", type=int, default=int(os.environ.get("AIRLLM_GPU", "0")))
    parser.add_argument("--cpu-threads", type=int, default=int(os.environ.get("AIRLLM_CPU_THREADS", "0")))
    parser.add_argument("--max-new-tokens", type=int, default=int(os.environ.get("AIRLLM_MAX_NEW_TOKENS", "64")))
    parser.add_argument("--host", default=os.environ.get("AIRLLM_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("AIRLLM_PORT", "8766")))
    parser.add_argument(
        "--hf-cache-dir",
        default=os.environ.get("AIRLLM_HF_CACHE_DIR", "F:\\ap 1\\.hf-cache"),
    )
    parser.add_argument("--layer-shards-path", default=os.environ.get("AIRLLM_LAYER_SHARDS_PATH"))
    parser.add_argument("--delete-original", action="store_true", default=False)
    parser.add_argument("--preload", action="store_true", default=False)
    parser.add_argument("--hf-token", default=os.environ.get("AIRLLM_HF_TOKEN"))
    return parser.parse_args(argv)


class AirLLMBackend:
    def __init__(self, args: argparse.Namespace) -> None:
        self.args = args
        self._model: Any | None = None
        self._load_error: str | None = None
        self._lock = threading.Lock()
        self._created = int(time.time())

    @property
    def loaded(self) -> bool:
        return self._model is not None

    def load(self) -> Any:
        if self._model is not None:
            return self._model
        if self._load_error is not None:
            raise RuntimeError(self._load_error)
        with self._lock:
            if self._model is not None:
                return self._model
            try:
                import torch  # noqa: PLC0415

                if not torch.cuda.is_available():
                    raise RuntimeError(
                        "AirLLM requires a CUDA GPU but torch.cuda.is_available() is False "
                        f"(torch={torch.__version__}). Install a CUDA build of PyTorch."
                    )
                from airllm import AutoModel  # noqa: PLC0415

                kwargs: dict[str, Any] = {}
                if self.args.compression != "none":
                    kwargs["compression"] = self.args.compression
                if self.args.layer_shards_path:
                    kwargs["layer_shards_saving_path"] = self.args.layer_shards_path
                if self.args.delete_original:
                    kwargs["delete_original"] = True
                if self.args.hf_token:
                    kwargs["hf_token"] = self.args.hf_token
                print(
                    f"[airllm] loading {self.args.model} (compression={self.args.compression}) ...",
                    flush=True,
                )
                self._model = AutoModel.from_pretrained(self.args.model, **kwargs)
                print("[airllm] model loaded", flush=True)
                return self._model
            except Exception as err:  # noqa: BLE001
                self._load_error = f"{type(err).__name__}: {err}"
                print(f"[airllm] load FAILED: {self._load_error}", flush=True)
                raise RuntimeError(self._load_error) from err

    def health(self) -> dict[str, Any]:
        try:
            import torch  # noqa: PLC0415

            device = f"cuda:{self.args.gpu}" if torch.cuda.is_available() else "cpu"
            cuda = torch.cuda.is_available()
        except Exception:  # noqa: BLE001
            device = "unknown"
            cuda = False
        return {
            "status": "ok" if self._load_error is None else "error",
            "model": self.args.model,
            "compression": self.args.compression,
            "device": device,
            "cuda_available": cuda,
            "loaded": self.loaded,
            "version": "3.1.0",
            "load_error": self._load_error,
        }

    def models(self) -> dict[str, Any]:
        return {
            "object": "list",
            "data": [
                {
                    "id": self.args.model,
                    "object": "model",
                    "created": self._created,
                    "owned_by": "airllm",
                }
            ],
        }

    def _prompt_from_messages(self, messages: list[dict[str, Any]]) -> str:
        try:
            model = self.load()
            tokenizer = model.tokenizer
            if hasattr(tokenizer, "apply_chat_template"):
                return tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
        except Exception as err:  # noqa: BLE001
            print(f"[airllm] chat template unavailable ({err}); using fallback prompt", flush=True)
        lines: list[str] = []
        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content")
            if isinstance(content, list):
                content = "".join(str(part.get("text", "")) for part in content if isinstance(part, dict))
            if content is None:
                content = ""
            lines.append(f"{role}: {content}")
        lines.append("assistant: ")
        return "\n".join(lines)

    def generate(
        self,
        messages: list[dict[str, Any]],
        max_new_tokens: int | None,
        temperature: float | None,
    ) -> tuple[str, int, int]:
        with self._lock:
            model = self.load()
            tokenizer = model.tokenizer
            prompt = self._prompt_from_messages(messages)
            inputs = tokenizer(
                prompt,
                return_tensors="pt",
                return_attention_mask=False,
                truncation=True,
                max_length=self.args.context,
                padding=False,
            )
            input_ids = inputs["input_ids"].cuda(self.args.gpu)
            gen_kwargs: dict[str, Any] = {
                "max_new_tokens": max_new_tokens or self.args.max_new_tokens,
                "use_cache": True,
                "return_dict_in_generate": True,
            }
            if temperature is not None and temperature > 0:
                gen_kwargs["temperature"] = temperature
                gen_kwargs["do_sample"] = True
            else:
                gen_kwargs["do_sample"] = False
            print(
                f"[airllm] generate start (prompt_tokens={input_ids.shape[1]}, "
                f"max_new_tokens={gen_kwargs['max_new_tokens']})",
                flush=True,
            )
            out = model.generate(input_ids, **gen_kwargs)
            generated_ids = out.sequences[0][input_ids.shape[1] :]
            text = tokenizer.decode(generated_ids, skip_special_tokens=True)
            prompt_tokens = int(input_ids.shape[1])
            completion_tokens = int(len(generated_ids))
            print(f"[airllm] generate done ({completion_tokens} new tokens)", flush=True)
            return text, prompt_tokens, completion_tokens


def _chat_completion_body(model: str, text: str, prompt_tokens: int, completion_tokens: int) -> dict[str, Any]:
    return {
        "id": f"chatcmpl-{uuid.uuid4().hex}",
        "object": "chat.completion",
        "created": int(time.time()),
        "model": model,
        "choices": [
            {
                "index": 0,
                "message": {"role": "assistant", "content": text},
                "finish_reason": "stop",
            }
        ],
        "usage": {
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
        },
    }


def _chat_chunk(model: str, delta: dict[str, Any] | None, finish_reason: str | None, usage: dict[str, Any] | None) -> str:
    payload = {
        "id": f"chatcmpl-{uuid.uuid4().hex}",
        "object": "chat.completion.chunk",
        "created": int(time.time()),
        "model": model,
        "choices": [{"index": 0, "delta": delta, "finish_reason": finish_reason}],
    }
    if usage is not None:
        payload["usage"] = usage
    return f"data: {json.dumps(payload)}\n\n"


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    _prepare_env(args)

    backend = AirLLMBackend(args)
    if args.preload:
        try:
            backend.load()
        except RuntimeError as err:
            print(f"[airllm] preload failed: {err}", flush=True)

    import torch  # noqa: PLC0415
    import uvicorn  # noqa: PLC0415
    from fastapi import FastAPI, Request, Response  # noqa: PLC0415
    from fastapi.responses import JSONResponse, StreamingResponse  # noqa: PLC0415

    app = FastAPI(title="AutoPilot AirLLM bridge", version="3.1.0")

    @app.get("/health")
    def health() -> dict[str, Any]:
        return backend.health()

    @app.get("/v1/models")
    def models() -> dict[str, Any]:
        return backend.models()

    @app.post("/v1/chat/completions")
    async def chat_completions(request: Request) -> Response:
        body = await request.json()
        messages = body.get("messages")
        if not isinstance(messages, list) or len(messages) == 0:
            return JSONResponse(
                status_code=400,
                content={"error": {"message": "messages must be a non-empty array", "type": "invalid_request_error"}},
            )
        stream = bool(body.get("stream", False))
        max_new_tokens = body.get("max_tokens")
        temperature = body.get("temperature")
        model_id = str(body.get("model") or args.model)

        def generate_sync() -> tuple[str, int, int]:
            return backend.generate(messages, max_new_tokens, temperature)

        if not stream:
            try:
                text, prompt_tokens, completion_tokens = generate_sync()
            except Exception as err:  # noqa: BLE001
                return JSONResponse(
                    status_code=500,
                    content={"error": {"message": f"AirLLM generation failed: {err}", "type": "server_error"}},
                )
            return JSONResponse(
                _chat_completion_body(model_id, text, prompt_tokens, completion_tokens)
            )

        def event_stream():
            try:
                text, prompt_tokens, completion_tokens = generate_sync()
            except Exception as err:  # noqa: BLE001
                payload = {
                    "choices": [{"delta": None, "finish_reason": "stop"}],
                    "error": {"message": f"AirLLM generation failed: {err}", "type": "server_error"},
                }
                yield f"data: {json.dumps(payload)}\n\n"
                yield "data: [DONE]\n\n"
                return
            usage = {
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "total_tokens": prompt_tokens + completion_tokens,
            }
            if text:
                yield _chat_chunk(model_id, {"content": text}, None, None)
            yield _chat_chunk(model_id, None, "stop", usage)
            yield "data: [DONE]\n\n"

        return StreamingResponse(event_stream(), media_type="text/event-stream")

    @app.post("/v1/embeddings")
    async def embeddings() -> Response:
        return JSONResponse(
            status_code=501,
            content={
                "error": {
                    "message": "embeddings are not supported by the AirLLM backend",
                    "type": "invalid_request_error",
                }
            },
        )

    print(f"[airllm] CUDA available: {torch.cuda.is_available()}", flush=True)
    print(f"[airllm] listening on http://{args.host}:{args.port}", flush=True)
    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")


if __name__ == "__main__":
    main()
