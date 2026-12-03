
from pathlib import Path
from collections import deque
import asyncio
import contextlib
import io
import json
import logging
import os
import pickle
import sys
import threading
import types
import urllib.parse
import urllib.request
import wave

import numpy as np

from fastapi import (
    FastAPI,
    File,
    HTTPException,
    UploadFile,
    WebSocket,
    WebSocketDisconnect,
)
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

try:
    from faster_whisper import WhisperModel
    from faster_whisper.audio import decode_audio
except ImportError:
    # Fallback when PyAV (_core.pyd) is blocked by Windows Application Control:
    # WebSocket live mic sends raw PCM arrays directly and only needs numpy pad_or_trim.
    audio_mod = types.ModuleType("faster_whisper.audio")

    def pad_or_trim(array, length: int = 3000, *, axis: int = -1):
        if array.shape[axis] > length:
            array = array.take(indices=range(length), axis=axis)
        if array.shape[axis] < length:
            pad_widths = [(0, 0)] * array.ndim
            pad_widths[axis] = (0, length - array.shape[axis])
            array = np.pad(array, pad_widths)
        return array

    def decode_audio(input_file, sampling_rate: int = 16000, split_stereo: bool = False):
        with wave.open(input_file, "rb") as wf:
            channels = wf.getnchannels()
            rate = wf.getframerate()
            frames = wf.readframes(wf.getnframes())
        samples = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
        if channels > 1:
            samples = samples.reshape(-1, channels).mean(axis=1)
        if rate != sampling_rate and samples.size > 0:
            duration = samples.shape[0] / float(rate)
            target_len = max(1, int(round(duration * sampling_rate)))
            samples = np.interp(
                np.linspace(0.0, samples.shape[0] - 1, target_len),
                np.arange(samples.shape[0]),
                samples,
            ).astype(np.float32)
        return samples

    audio_mod.pad_or_trim = pad_or_trim
    audio_mod.decode_audio = decode_audio
    sys.modules["faster_whisper.audio"] = audio_mod

    from faster_whisper import WhisperModel


# -----------------------------------------
# 1. Load serialized model configuration
# -----------------------------------------

ROOT = Path(__file__).resolve().parent
CONFIG_FILE = ROOT / "model_config.pkl"
JSON_CONFIG_FILE = ROOT / "model_config.json"

settings: dict = {
    "model_dir": "models/whisper-small",
    "model_name": "small",
    "device": "cpu",
    "compute_type": "int8",
    "task": "translate",
}
if CONFIG_FILE.exists():
    with CONFIG_FILE.open("rb") as file:
        settings.update(pickle.load(file))
elif JSON_CONFIG_FILE.exists():
    settings.update(json.loads(JSON_CONFIG_FILE.read_text(encoding="utf-8")))

model_dir = (ROOT / settings["model_dir"]).resolve()
env_model_name = os.getenv("WHISPER_MODEL", "").strip()

if not env_model_name and model_dir.is_relative_to(ROOT) and (model_dir / "model.bin").exists():
    model_source = str(model_dir)
else:
    default_cloud_model = "tiny" if os.getenv("RENDER") else settings.get("model_name", "small")
    model_source = env_model_name or default_cloud_model


# -----------------------------------------
# 2. Initialize Faster-Whisper
# -----------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("saathi-speech")

logger.info("Loading Faster-Whisper model from: %s", model_source)
model = WhisperModel(
    model_source,
    device=os.getenv("WHISPER_DEVICE", settings.get("device", "cpu")),
    compute_type=os.getenv("WHISPER_COMPUTE_TYPE", settings.get("compute_type", "int8")),
    cpu_threads=int(os.getenv("WHISPER_CPU_THREADS", os.cpu_count() or 4)),
)

model_lock = threading.Lock()


# -----------------------------------------
# 3. Initialize FastAPI
# -----------------------------------------

app = FastAPI(
    title="Saathi AI Speech-to-English",
    version="1.0.0",
)

EXTRA_ORIGINS = {
    item.strip().rstrip("/")
    for env_key in ("ALLOWED_ORIGINS", "CORS_ORIGIN")
    for item in os.getenv(env_key, "").split(",")
    if item.strip()
}

ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    *EXTRA_ORIGINS,
}


def is_allowed_origin(origin: str | None) -> bool:
    if not origin:
        return True
    normalized = origin.rstrip("/")
    if normalized in ORIGINS:
        return True
    parsed = urllib.parse.urlparse(normalized)
    if parsed.hostname in {"localhost", "127.0.0.1"}:
        return True
    if os.getenv("RENDER") and not EXTRA_ORIGINS and parsed.scheme == "https" and (parsed.hostname or "").endswith(".onrender.com"):
        return True
    return False


cors_regex = (
    r"^https://[a-z0-9-]+\.onrender\.com$|^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
    if (os.getenv("RENDER") and not EXTRA_ORIGINS)
    else r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(ORIGINS),
    allow_origin_regex=cors_regex,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# -----------------------------------------
# 4. Audio and language configuration
# -----------------------------------------

RATE = 16000

# Process after 7 seconds max, or earlier (~1.4s+) when speaker pauses
SEGMENT_BYTES = int(7.0 * RATE * 2)
MIN_SILENCE_SPLIT_BYTES = int(1.4 * RATE * 2)
SILENCE_PAUSE_SECONDS = 0.6
MIN_TAIL_BYTES = int(0.35 * RATE * 2)
SILENCE_RMS = 0.0012

LANGUAGES = {"auto", "en", "hi", "or"}


def pcm_to_float32(pcm: bytes) -> np.ndarray:
    usable = len(pcm) - (len(pcm) % 2)
    if usable <= 0:
        return np.empty(0, dtype=np.float32)
    return np.frombuffer(memoryview(pcm)[:usable], dtype="<i2").astype(np.float32) / 32768.0


# -----------------------------------------
# 5. Translate speech into English
# -----------------------------------------

def translate_audio(
    audio: np.ndarray,
    language: str
) -> tuple[str, str]:

    rms = float(np.sqrt(np.mean(audio ** 2))) if audio.size else 0.0
    if audio.size == 0 or rms < SILENCE_RMS:
        return "", language

    # Boost soft laptop microphone speech gently without amplifying faint background hiss
    peak = float(np.max(np.abs(audio)))
    if 0.004 <= peak < 0.20:
        gain = min(8.0, 0.45 / peak)
        audio = np.clip(audio * gain, -1.0, 1.0).astype(np.float32)

    whisper_language = None if language in {"auto", "or"} else language

    with model_lock:
        segments, info = model.transcribe(
            audio,

            # None means automatic language detection
            language=whisper_language,

            # Important: English translation
            task="translate",

            beam_size=1,
            best_of=1,
            temperature=0.0,
            without_timestamps=True,
            condition_on_previous_text=False,
            vad_filter=False,
        )

        SILENCE_HALLUCINATIONS = {
            "thank you.",
            "thank you",
            "thanks for watching.",
            "thank you for watching.",
            "you",
            "bye.",
            "bye",
        }
        lang_prob = getattr(info, "language_probability", 1.0)

        kept_parts: list[str] = []
        for segment in segments:
            text_part = segment.text.strip()
            if not text_part:
                continue
            no_speech_prob = getattr(segment, "no_speech_prob", 0.0)
            avg_logprob = getattr(segment, "avg_logprob", 0.0)
            if no_speech_prob > 0.75 and avg_logprob < -1.0:
                continue
            if text_part.lower() in SILENCE_HALLUCINATIONS and (lang_prob < 0.72 or no_speech_prob > 0.35):
                continue
            kept_parts.append(text_part)

        english_text = " ".join(kept_parts).strip()

        return english_text, info.language


# -----------------------------------------
# 6. Backend health check
# -----------------------------------------

@app.get("/health")
def health():

    return {
        "status": "ok",
        "model": model_source if Path(model_source).name == model_source else settings.get("model_name", "small"),
        "task": "translate",
    }


class TextTranslateRequest(BaseModel):
    text: str
    language: str = "auto"


def translate_text_to_english(text: str, source_lang: str = "auto") -> tuple[str, str]:
    clean = text.strip()
    if not clean:
        return "", source_lang

    sl = source_lang if source_lang in {"en", "hi", "or"} else "auto"
    if sl == "en" and clean.isascii():
        return clean, "en"

    query = urllib.parse.quote(clean)
    url = (
        f"https://translate.googleapis.com/translate_a/single"
        f"?client=gtx&sl={sl}&tl=en&dt=t&q={query}"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=6) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    translated = "".join(part[0] for part in (data[0] or []) if part and part[0]).strip()
    detected = data[2] if len(data) > 2 and isinstance(data[2], str) else sl
    return translated or clean, detected


@app.post("/api/translate-text")
async def translate_text_endpoint(body: TextTranslateRequest):
    try:
        translated, detected = await asyncio.to_thread(
            translate_text_to_english,
            body.text,
            body.language,
        )
        return {
            "translated_text": translated,
            "source_language": detected,
            "target_language": "en",
        }
    except Exception as exc:
        logger.warning("Text translation failed: %s", exc)
        return {
            "translated_text": body.text.strip(),
            "source_language": body.language,
            "target_language": "en",
        }


# -----------------------------------------
# 7. HTTP endpoint for testing audio files
# -----------------------------------------

@app.post("/api/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    language: str = "auto",
):

    if language not in LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="language must be auto, en, hi or or",
        )

    data = await file.read(
        15 * 1024 * 1024 + 1
    )

    if len(data) > 15 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Audio too large",
        )

    try:
        audio = await asyncio.to_thread(
            decode_audio,
            io.BytesIO(data),
            RATE,
        )

        english, detected = await asyncio.to_thread(
            translate_audio,
            audio,
            language,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=(
                "Audio decoding or translation failed"
            ),
        ) from exc

    return {
        "text": english,
        "source_language": detected,
        "target_language": "en",
    }


# -----------------------------------------
# 8. Continuous WebSocket microphone
# -----------------------------------------

@app.websocket("/ws/transcribe")
async def stream_translate(ws: WebSocket):

    origin = ws.headers.get("origin")
    if not is_allowed_origin(origin):
        logger.warning("Rejected WebSocket origin: %s", origin)
        await ws.close(code=1008)
        return

    language = ws.query_params.get("language", "auto")
    if language not in LANGUAGES:
        await ws.close(code=1008)
        return

    await ws.accept()
    logger.info("WebSocket session accepted (language=%s)", language)

    await ws.send_json({"type": "ready"})

    audio_buffer = bytearray()
    pre_roll: deque[bytes] = deque(maxlen=4)
    has_speech = False
    active_speech_seconds = 0.0
    silent_seconds = 0.0
    noise_floor = SILENCE_RMS
    sequence = 0
    queue: asyncio.Queue[bytes | None] = asyncio.Queue(maxsize=12)
    send_lock = asyncio.Lock()

    async def safe_send(payload: dict) -> bool:
        if ws.client_state.name != "CONNECTED":
            return False
        try:
            async with send_lock:
                await ws.send_json(payload)
            return True
        except (WebSocketDisconnect, RuntimeError):
            return False

    async def transcribe_worker():
        nonlocal sequence
        while True:
            pcm = await queue.get()
            try:
                if pcm is None:
                    return

                audio = pcm_to_float32(pcm)
                if audio.size == 0:
                    continue
                rms = float(np.sqrt(np.mean(audio ** 2))) if audio.size else 0.0
                if rms < SILENCE_RMS:
                    logger.info("Skipping silent window (rms=%.5f)", rms)
                    continue

                if not await safe_send({"type": "processing"}):
                    return
                english, detected = await asyncio.to_thread(
                    translate_audio,
                    audio,
                    language,
                )
                logger.info(
                    "Translated %.2fs audio (%s -> en): %r",
                    audio.size / RATE,
                    detected,
                    english,
                )

                if english:
                    sequence += 1
                    await safe_send({
                        "type": "segment",
                        "sequence": sequence,
                        "text": english,
                        "source_language": detected,
                        "target_language": "en",
                    })
            except Exception as exc:
                logger.exception("WebSocket transcription error")
                await safe_send({"type": "error", "message": f"Speech recognition failed: {exc}"})
            finally:
                queue.task_done()

    worker = asyncio.create_task(transcribe_worker())

    def enqueue_buffer(min_bytes: int):
        nonlocal has_speech, active_speech_seconds, silent_seconds
        should_enqueue = (
            len(audio_buffer) >= min_bytes
            and has_speech
            and active_speech_seconds >= 0.25
        )
        pcm = bytes(audio_buffer) if should_enqueue else b""
        audio_buffer.clear()
        has_speech = False
        active_speech_seconds = 0.0
        silent_seconds = 0.0
        if not pcm:
            return
        try:
            queue.put_nowait(pcm)
        except asyncio.QueueFull:
            logger.warning("Transcription queue full; dropping oldest queued chunk")
            with contextlib.suppress(asyncio.QueueEmpty):
                queue.get_nowait()
                queue.task_done()
            with contextlib.suppress(asyncio.QueueFull):
                queue.put_nowait(pcm)

    try:
        while True:
            message = await ws.receive()

            if message["type"] == "websocket.disconnect":
                break

            if message.get("bytes") is not None:
                chunk = message["bytes"]
                if len(chunk) > 64 * 1024:
                    await ws.close(code=1009)
                    break

                chunk_samples = pcm_to_float32(chunk)
                chunk_rms = float(np.sqrt(np.mean(chunk_samples ** 2))) if chunk_samples.size else 0.0
                chunk_sec = chunk_samples.size / RATE
                speech_threshold = max(0.0022, min(0.015, noise_floor * 2.4))

                if chunk_rms >= speech_threshold:
                    if not has_speech:
                        for prev in pre_roll:
                            audio_buffer.extend(prev)
                        pre_roll.clear()
                    has_speech = True
                    active_speech_seconds += chunk_sec
                    silent_seconds = 0.0
                    audio_buffer.extend(chunk)
                else:
                    if not has_speech and chunk_rms > 0.0:
                        noise_floor = max(0.0004, min(0.008, 0.90 * noise_floor + 0.10 * chunk_rms))
                        pre_roll.append(chunk)
                    elif has_speech:
                        silent_seconds += chunk_sec
                        audio_buffer.extend(chunk)

                if has_speech and (
                    (len(audio_buffer) >= MIN_SILENCE_SPLIT_BYTES and silent_seconds >= SILENCE_PAUSE_SECONDS)
                    or len(audio_buffer) >= SEGMENT_BYTES
                ):
                    enqueue_buffer(MIN_TAIL_BYTES)

            elif message.get("text") == "flush":
                logger.info(
                    "Flush received (%d bytes buffered, active=%.2fs)",
                    len(audio_buffer),
                    active_speech_seconds,
                )
                enqueue_buffer(MIN_TAIL_BYTES)
                await queue.put(None)
                await queue.join()
                await safe_send({"type": "done"})
                await ws.close(code=1000)
                break

    except WebSocketDisconnect:
        logger.info("WebSocket disconnected by client")

    except Exception:
        logger.exception("WebSocket session failed")
        with contextlib.suppress(Exception):
            await safe_send({"type": "error", "message": "Speech recognition failed"})
            await ws.close(code=1011)
    finally:
        worker.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await worker
