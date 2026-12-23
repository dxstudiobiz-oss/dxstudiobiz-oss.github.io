# MotionPrompt popularity API

Dedicated Cloudflare Worker + D1 database. Does not depend on Google Analytics, does not store raw IP addresses or prompt text. An anonymous HttpOnly, Secure, SameSite=Strict cookie is restricted to the API route. The purpose is to prevent ordinary repeat likes and repeated copies. Users may clear browser cookies, so these metrics are not proof of unique humans. Cloudflare rate limiting/WAF can mitigate deliberate automated abuse.

- Copies: one count per visitor, prompt and UTC day; at most 120 distinct copied prompts per visitor/day.
- Hearts: one active like per visitor/prompt (toggle; at most 5,000 active likes).
- Weekly/24h scores: counted copies + 2 × active likes within the window (UTC day buckets: today + yesterday for the 24h board, the last 7 buckets for the week).
- Total popularity: copies + 2 × current likes.
- Summary tables `mp_totals` and `mp_daily` are kept exact by triggers on `mp_copies`/`mp_likes`. The merged board is saved in the single-row `mp_snapshot` table: `GET /stats` reads that one row (memoised in the isolate for 30 s) and rebuilds it from the summary at most once per 600 s. A full scan of `mp_copies` on every page view is what exhausted the D1 free rows-read quota on 2026-12-23.
- Browser-local bookmarks remain separate and are never imported as likes.
- The API requires an exact public catalog ID from `/prompts/data/popularity-ids.json`.
- If unavailable, the static gallery still works; unavailable stats display a dash, not fake zero.

Deployment (Cloudflare account with DX STUDIO zone):
1. Create D1 `dxstudio-motionprompt` on the free plan and execute `schema.sql` (existing databases: run `summary-migration.sql` once — it adds the summary tables, triggers and backfill).
2. Create Worker `dxstudio-motionprompt` with `worker.mjs` and a D1 binding named `DB`.
3. Assign route `dxstudio.dev/api/motionprompt/*` (existing worker routes are unaffected). Set Worker compatibility date.
4. Test GET `https://dxstudio.dev/api/motionprompt/stats` returns JSON, 200 and an anonymous cookie; test copy and heart with a test prompt, then remove test rows if needed.
5. Set actual D1 ID in wrangler.toml if deploying with Wrangler.
