from __future__ import annotations

import io
import math
from typing import Optional, Literal

import numpy as np
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageFilter, ImageStat


app = FastAPI(title="CivicEye AI Validator", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


Label = Literal["pothole", "garbage", "infrastructure", "unknown"]


def _edge_score(img: Image.Image) -> float:
    gray = img.convert("L")
    edges = gray.filter(ImageFilter.FIND_EDGES)
    arr = np.asarray(edges, dtype=np.float32) / 255.0
    return float(arr.mean())


def _brightness(img: Image.Image) -> float:
    gray = img.convert("L")
    stat = ImageStat.Stat(gray)
    return float(stat.mean[0]) / 255.0


def _color_variance(img: Image.Image) -> float:
    rgb = img.convert("RGB")
    stat = ImageStat.Stat(rgb)
    v = sum(stat.var) / (3.0 * (255.0**2))
    return float(v)


def _predict_label(category_hint: Optional[str], edge: float, var: float) -> Label:
    if category_hint in {"pothole", "garbage"}:
        return category_hint  # type: ignore[return-value]
    if edge > 0.09 and var > 0.02:
        return "infrastructure"
    return "unknown"


def _confidence(edge: float, var: float) -> float:
    # 0..1-ish heuristic: more edges + more color variance => higher confidence
    score = 0.55 * (1.0 - math.exp(-10.0 * edge)) + 0.45 * (1.0 - math.exp(-12.0 * var))
    return float(max(0.0, min(1.0, score)))


@app.get("/health")
def health():
    return {"ok": True, "service": "ai"}


@app.post("/validate")
async def validate(
    image: UploadFile = File(...),
    category_hint: Optional[str] = Form(None),
):
    raw = await image.read()
    if len(raw) < 20_000:
        return {
            "valid": False,
            "label": "unknown",
            "confidence": 0.05,
            "reason": "Image too small / likely invalid",
        }

    try:
        img = Image.open(io.BytesIO(raw))
        img.load()
    except Exception:
        return {"valid": False, "label": "unknown", "confidence": 0.0, "reason": "Unreadable image"}

    w, h = img.size
    if w < 240 or h < 240:
        return {
            "valid": False,
            "label": "unknown",
            "confidence": 0.1,
            "reason": "Image resolution too low",
        }

    edge = _edge_score(img)
    var = _color_variance(img)
    bright = _brightness(img)

    # Reject nearly blank images (very low variance / edges)
    if edge < 0.015 and var < 0.004:
        return {
            "valid": False,
            "label": "unknown",
            "confidence": 0.05,
            "reason": "Image appears blank / lacks detail",
        }

    # Reject extremely dark images
    if bright < 0.05:
        return {
            "valid": False,
            "label": "unknown",
            "confidence": 0.12,
            "reason": "Image too dark to validate",
        }

    label: Label = _predict_label(category_hint, edge=edge, var=var)
    conf = _confidence(edge=edge, var=var)

    return {
        "valid": True,
        "label": label,
        "confidence": round(conf, 3),
        "reason": None,
        "signals": {
            "edge": round(edge, 4),
            "variance": round(var, 4),
            "brightness": round(bright, 4),
        },
    }

