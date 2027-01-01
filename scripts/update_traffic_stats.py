#!/usr/bin/env python3
"""Update assets/data/traffic-stats.json with real 30-day Cloudflare Analytics.

Queries the Cloudflare GraphQL Analytics API (httpRequests1dGroups) for the
dxstudio.dev zone and writes a small JSON snapshot that the site reads on
/quote/?topic=sponsor and the sponsor slots on /prompts/ and /styles/.

Environment:
  CF_ANALYTICS_TOKEN  Cloudflare API token: Zone -> Analytics -> Read, dxstudio.dev only
  CF_ZONE_ID          Cloudflare Zone ID of dxstudio.dev

Usage:
  python3 scripts/update_traffic_stats.py [output.json]
"""

from __future__ import annotations

import json
import os
import sys
import tempfile
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql"
KST = timezone(timedelta(hours=9))
WINDOW_DAYS = 30  # from (today - 30d) to today, same window as Cloudflare "Last 30 days"
DEFAULT_OUT = "assets/data/traffic-stats.json"
TOP_COUNTRIES = 5

QUERY = """
query ($zoneTag: string, $from: Date, $to: Date) {
  viewer {
    zones(filter: {zoneTag: $zoneTag}) {
      httpRequests1dGroups(
        limit: 40
        filter: {date_geq: $from, date_leq: $to}
        orderBy: [date_ASC]
      ) {
        dimensions { date }
        sum {
          requests
          pageViews
          bytes
          cachedBytes
          cachedRequests
          countryMap { clientCountryName requests }
        }
        uniq { uniques }
      }
    }
  }
}
""".strip()


def fetch_groups(token: str, zone_id: str, date_from: str, date_to: str) -> list[dict]:
    payload = json.dumps(
        {
            "query": QUERY,
            "variables": {"zoneTag": zone_id, "from": date_from, "to": date_to},
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        GRAPHQL_URL,
        data=payload,
        headers={
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json",
            "User-Agent": "dxstudio-traffic-stats/1.0 (+https://dxstudio.dev)",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            body = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:500]
        raise SystemExit(f"Cloudflare GraphQL HTTP {exc.code}: {detail}") from exc
    except urllib.error.URLError as exc:
        raise SystemExit(f"Cloudflare GraphQL request failed: {exc.reason}") from exc

    if body.get("errors"):
        raise SystemExit("Cloudflare GraphQL errors: " + json.dumps(body["errors"])[:800])

    zones = ((body.get("data") or {}).get("viewer") or {}).get("zones") or []
    if not zones:
        raise SystemExit(f"Cloudflare zone not found for CF_ZONE_ID (does the token include it?): {zone_id}")
    return zones[0].get("httpRequests1dGroups") or []


def build_stats(groups: list[dict], now: datetime, date_from: str, date_to: str) -> dict:
    requests = page_views = total_bytes = cached_bytes = cached_requests = visitors = 0
    countries: dict[str, int] = {}
    for g in groups:
        s = g.get("sum") or {}
        requests += int(s.get("requests") or 0)
        page_views += int(s.get("pageViews") or 0)
        total_bytes += int(s.get("bytes") or 0)
        cached_bytes += int(s.get("cachedBytes") or 0)
        cached_requests += int(s.get("cachedRequests") or 0)
        visitors += int((g.get("uniq") or {}).get("uniques") or 0)
        for row in s.get("countryMap") or []:
            code = (row.get("clientCountryName") or "").strip().upper()
            if code:
                countries[code] = countries.get(code, 0) + int(row.get("requests") or 0)

    top = sorted(countries.items(), key=lambda kv: (-kv[1], kv[0]))[:TOP_COUNTRIES]
    first_day = ""
    if groups:
        first_day = ((groups[0].get("dimensions") or {}).get("date") or "").strip()
    return {
        "zone": "dxstudio.dev",
        "source": "Cloudflare Analytics (httpRequests1dGroups)",
        "updated_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "updated_at_kst": now.astimezone(KST).strftime("%Y-%m-%d %H:%M KST"),
        "period": {"from": date_from, "to": date_to, "days": WINDOW_DAYS, "timezone": "UTC"},
        "days_with_data": len(groups),
        # First UTC day that actually has data (the domain went live 2026-12-07;
        # 12-01..12-06 have no rows). Used for honest "first_day ~ to (N days)" labels.
        "first_day": first_day or date_from,
        # Sum of Cloudflare's daily unique visitors (uniq.uniques) over the window.
        "visitors": visitors,
        "page_views": page_views,
        "requests": requests,
        "bytes": total_bytes,
        "cached_bytes": cached_bytes,
        "cached_requests": cached_requests,
        "top_countries": [{"code": code, "requests": count} for code, count in top],
    }


def write_json(path: str, data: dict) -> None:
    directory = os.path.dirname(os.path.abspath(path))
    os.makedirs(directory, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=directory, prefix=".traffic-stats.", suffix=".json")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
            fh.write("\n")
        os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def main(argv: list[str]) -> int:
    out_path = argv[1] if len(argv) > 1 else DEFAULT_OUT
    token = (os.environ.get("CF_ANALYTICS_TOKEN") or "").strip()
    zone_id = (os.environ.get("CF_ZONE_ID") or "").strip()
    if not token or not zone_id:
        print("CF_ANALYTICS_TOKEN and CF_ZONE_ID must be set.", file=sys.stderr)
        return 2

    now = datetime.now(timezone.utc)
    today = now.date()
    date_from = (today - timedelta(days=WINDOW_DAYS)).isoformat()
    date_to = today.isoformat()

    groups = fetch_groups(token, zone_id, date_from, date_to)
    stats = build_stats(groups, now, date_from, date_to)
    write_json(out_path, stats)

    print(
        f"traffic-stats: {date_from}..{date_to} days={stats['days_with_data']} "
        f"visitors={stats['visitors']} page_views={stats['page_views']} requests={stats['requests']} "
        f"top={','.join(c['code'] for c in stats['top_countries'])} -> {out_path}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
