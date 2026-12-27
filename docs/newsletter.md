# 이메일 뉴스레터 구독 바 (`dxstudio.dev` 각 페이지 하단)

초슬림 한 줄 구독 폼. **`매주 인기 AI 프롬프트 · 신규 도구·소식 받아보기`** + 이메일 입력 + **`받아보기`** (KO / EN / JA / ZH).

- 페이지(2026-12-26 확장): `index.html`(홈·`data-source="home"`), `prompts/index.html` 상단(`prompts-top`)·하단(`prompts`), `styles/index.html`(`styles`), `games/arcade/index.html`(`arcade`), `agents/`·`motion/`·`tokens/`·`taste/`·`games/`·`notes/`.
- 공용 자산: `assets/dx-newsletter.css` · `assets/dx-newsletter.js` (`?v=20261226a`).
  - 문구·버튼·placeholder·aria·상태 메시지는 `dx-newsletter.js`가 `html[lang]` 변경을 지켜서 KO/EN/JA/ZH 전환 — 요소 속성은 `data-news-copy-ko|en|ja|zh`, `data-news-btn-ko|en|ja|zh`, `data-news-ph-*`, `data-news-aria-*`.
  - 페이지 자체 언어 전환(`data-dx-ko`, `data-en`, `data-ja`, `data-zh`)과 겹치지 않게 구독 바 요소에는 그 속성들을 달지 않는다.
  - 구독 성공 시 GA4 `newsletter_signup` 이벤트(`source` = `data-source`)를 보내고 `localStorage.dx-newsletter-sub = 1` 저장(동의된 페이지에서만 gtag 호출).
- 저장: Supabase 프로젝트 `czloroteotthrhzhgzuj`의 `public.newsletter_subscribers` + anon 실행 가능 RPC `subscribe_newsletter(p_email, p_locale, p_source)`.
  - 스키마·RPC: `projects/directory-service/supabase/newsletter_subscribers.sql` (SQL Editor에 통째로 실행, 멱등).
  - **`/account/` 상단 바 구독 상태**: RPC `get_my_newsletter_status()`(`projects/directory-service/supabase/dx_account_newsletter_status_migration.sql` = `docs/supabase/dx_account_newsletter_status_migration.sql`, 파라미터 없음, 본인 JWT 이메일만 `boolean`으로 반환, anon은 `false`) — 로그인·세션 복원 시 `true`면 입력칸·`받아보기` 버튼 대신 `✓ 주간 뉴스레터 구독 중`(EN `✓ Subscribed to DX STUDIO WEEKLY`) 한 줄, 구독 성공/이미 구독 중이면 즉시 같은 상태로 전환, 로그아웃 시 일반 바 복원.
  - 테이블은 RLS ON + anon 권한 회수 → 브라우저는 RPC만 호출(직접 SELECT/INSERT 401). 이메일은 소문자 정규화, 같은 이메일 재제출은 `status: already`로 locale/source만 갱신.
  - 응답: `{"ok": true, "status": "subscribed" | "already"}`, 형식 오류는 `invalid_email` 예외.
  - `source` 값: `home` · `prompts` · `prompts-top` · `styles` · `arcade` · `agents` · `motion` · `tokens` · `taste` · `games` · `notes`.
  - 참고: `newsletter_subscribers.locale` CHECK 제약이 `ko|en`이고 RPC가 그 외를 `ko`로 저장한다(ja/zh 구독자도 `ko`로 기록됨).
- 열람·내보내기: `python3 projects/directory-service/tools/check_newsletter_subs.py [--source prompts | --email a@b.com | --json | --export-csv subs.csv | --delete-email a@b.com]` (service_role).
- `/prompts/` 서비스워커: `SHELL`의 `?v=20261226a` 자산과 캐시名 `motionprompt-dx-20261226-2`로 올림.
- 개인정보처리방침: `privacy.html` `#website`의 “이메일 뉴스레터 구독” 항목(수집 항목·목적·보관·삭제 방법).
- 상태 메시지: `subscribed`(구독 완료) / `already`(이미 구독 중) / `invalid`(이메일 확인) / `error`(잠시 후 다시 시도) — 문구는 `assets/dx-newsletter.js`의 `MSG`.
