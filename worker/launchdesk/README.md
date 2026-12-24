# dxstudio-launchdesk Worker

`dxstudio.dev/launchdesk/` 신청 폼의 **AI 자동 작성**과 **로고·스크린샷 파일 업로드**를 처리하는 Cloudflare Worker다. 라우트는 `dxstudio.dev/api/launchdesk/*` 하나이며 기존 `dxstudio-app-exchange` Worker·D1은 건드리지 않는다.

## 엔드포인트

- `GET /api/launchdesk/health` → `{ok:true, service, ai}` (Workers AI 바인딩 확인)
- `POST /api/launchdesk/prefill` `{url, lang}` — 앱스토어/플레이스토어/웹사이트 URL을 서버에서 읽어 제품명(`name`), 한 줄 소개(`tagline`), 설명(`description`), 카테고리(`category`), 타깃(`target`) 초안을 JSON으로 반환한다.
  - Apple App Store는 iTunes lookup API, Google Play·일반 웹사이트는 HTML 메타데이터(og/title/description/본문)를 읽는다.
  - Workers AI `@cf/meta/llama-4-scout-17b-16e-instruct`로 요약하고, AI 호출이 실패하면 페이지 메타데이터만으로 초안을 만든다.
  - SSRF 방지: 공개 https(443)만, localhost·사설 IPv4/IPv6·IPv4-mapped IPv6(`::ffff:…`)·`*.nip.io`/`*.sslip.io`/`*.xip.io`/`localtest.me` 등 DNS 와일드카드 차단, 리디렉트마다 재검사, 응답 512KB 상한, 9초 타임아웃.
- `POST /api/launchdesk/upload` `{kind: 'logo'|'screenshot', dataUrl}` — PNG/JPG/WEBP/GIF(5MB 이하, 매직 바이트 검증)를 Supabase Storage 공개 버킷 `launchdesk-assets`의 `logo/…`·`screenshot/…` 경로에 업로드하고 공개 URL을 돌려준다.

## 보안·설정

- `GET /api/launchdesk/health`를 뺀 모든 요청(prefill·upload·OPTIONS)은 `Origin` 헤더가 정확히 `https://dxstudio.dev`일 때만 허용한다(Origin이 없는 요청도 403).
- IP(`CF-Connecting-IP`) 기준 레이트리밋: `prefill` 분 8회·시간 45회, `upload` 분 10회·시간 60회. isolate 메모리 Map + Cloudflare Cache API 두 겹으로 세고 초과 시 `429 rate_limited`.
- 업로드 data URL은 전체 길이를 9MB 상한으로 검사하고 base64 길이 한도 안에서만 디코드한다(실제 5MB 이미지까지 원본 그대로 전송).
- 시크릿은 Worker에만 둔다. 프론트엔드(정적 HTML/JS)에는 anon 공개 키(Supabase anon)만 있고 service_role·AI 키는 없다.
- Worker 시크릿: `SUPABASE_SERVICE_ROLE` (Supabase service_role 키, Storage 업로드 전용)
- Worker 바인딩: `AI` (Workers AI), `[vars]` `SUPABASE_URL`
- 버킷 `launchdesk-assets`: public, file_size_limit 5MB, allowed_mime_types `image/png,image/jpeg,image/webp,image/gif`. 업로드는 service_role로만 하며 anon용 Storage policy는 두지 않는다.

## 주문 DB 연동

업로드된 URL은 주문 폼이 `create_order` RPC의 `p_logo_url` · `p_screenshot_url` · `p_screenshots`(jsonb 배열)로 넘기고 `public.orders`의 `logo_url` · `screenshot_url` · `screenshots` 컬럼에 저장된다. 마이그레이션: `projects/directory-service/supabase/orders_assets_upload_migration.sql` (기존 5인자 호출은 기본값으로 그대로 동작).

## 배포

```bash
cd worker/launchdesk
npx wrangler secret put SUPABASE_SERVICE_ROLE   # service_role 키를 stdin으로
npx wrangler deploy
```

검증: `GET https://dxstudio.dev/api/launchdesk/health` (브라우저/Chrome UA — Bot Fight Mode가 curl UA를 막는다), `POST /api/launchdesk/prefill` `{"url":"https://dxstudio.dev/games/","lang":"ko"}`, `POST /api/launchdesk/upload`에 1x1 PNG data URL.
