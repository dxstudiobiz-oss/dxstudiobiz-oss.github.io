#!/usr/bin/env python3
"""Build assets/data/site-stats.json from the single sources of truth.

Sources:
  - games/index.html        (mobile apps & games: released / upcoming badges, Toss mini-app cards)
  - prompts/data/manifest.json (catalog count, unique prompts, models, sources)

Run from the repository root:
    python3 scripts/build-site-stats.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def game_counts():
    html = read("games/index.html")
    games = re.findall(r'<article class="card reveal" data-cat="game">(.*?)</article>', html, re.S)
    released = sum(1 for block in games if re.search(r'class="badge live"', block))
    upcoming = sum(1 for block in games if re.search(r'class="badge soon"', block))
    toss = len(re.findall(r'<article class="card reveal" data-cat="toss">', html))
    if released + upcoming != len(games):
        raise SystemExit(
            "games/index.html: card status could not be parsed "
            f"(total={len(games)}, live={released}, soon={upcoming})"
        )
    return {"total": len(games), "released": released, "upcoming": upcoming}, toss


def prompt_counts():
    manifest = json.loads(read("prompts/data/manifest.json"))
    return {
        "total": int(manifest["count"]),
        "unique": int(manifest["uniquePrompts"]),
        "models": int(manifest.get("models", 0)),
        "sources": int(manifest.get("sources", 0)),
    }


def main():
    mobile, toss = game_counts()
    stats = {
        "generatedBy": "scripts/build-site-stats.py",
        "sources": {
            "games": "/games/index.html",
            "prompts": "/prompts/data/manifest.json",
        },
        "mobileGames": mobile,
        "tossMiniApps": toss,
        "prompts": prompt_counts(),
    }
    out = ROOT / "assets/data/site-stats.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(stats, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(stats, ensure_ascii=False))


if __name__ == "__main__":
    main()
