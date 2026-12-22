# 이메일 알림 구독 바 (`/prompts/` · `/styles/` · `/games/arcade/`)

초슬림 한 줄 구독 폼. **`새 프롬프트 · 신작 웹게임 · 무료 자료만 가끔 보내드려요`** + 이메일 입력 + **`알림 받기`** (KO/EN).

- 페이지: `prompts/index.html`(하단 견적 CTA 아래·푸터 위), `styles/index.html`(`.st-cta` 아래), `games/arcade/index.html`(`.wa-more` 아래·푸터 위).
- 공용 자산: `assets/dx-newsletter.css` · `assets/dx-newsletter.js` (세 페이지 모두 `?v=20261222a`로 로드).
  - 텍스트는 페이지별 언어 방식 그대로 — `/prompts/`·`/games/arcade/`는 `data-dx-ko`/`data-dx-en`(+ arcade `data-en`), `/styles/`는 `data-en`.
  - placeholder·aria-label·상태 메시지는 `dx-newsletter.js`가 `html[lang]` 변경을 지켜서 KO/EN 전환.
- 저장: Supabase 프로젝트 `czloroteotthrhzhgzuj`의 `public.newsletter_subscribers` + anon 실행 가능 RPC `subscribe_newsletter(p_email, p_locale, p_source)`.
  - 스키마·RPC: `projects/directory-service/supabase/newsletter_subscribers.sql` (SQL Editor에 통째로 실행, 멱등).
  - 테이블은 RLS ON + anon 권한 회수 → 브라우저는 RPC만 호출(직접 SELECT/INSERT 401). 이메일은 소문자 정규화, 같은 이메일 재제출은 `status: already`로 locale/source만 갱신.
  - 응답: `{"ok": true, "status": "subscribed" | "already"}`, 형식 오류는 `invalid_email` 예외.
  - `source` 값: `prompts` · `styles` · `arcade`.
- 열람·내보내기: `python3 projects/directory-service/tools/check_newsletter_subs.py [--source prompts | --email a@b.com | --json | --export-csv subs.csv | --delete-email a@b.com]` (service_role).
- `/prompts/` 서비스워커: 새 자산을 SHELL에 추가하고 캐시名 `motionprompt-dx-20261222-2`로 올림.
- 개인정보처리방침: `privacy.html` `#website`에 “이메일 알림 구독” 항목 추가(수집 항목·목적·보관·삭제 방법).
- 상태 메시지: `subscribed`(알림 신청 완료) / `already`(이미 구독 중) / `invalid`(이메일 확인) / `error`(잠시 후 다시 시도) — 문구는 `assets/dx-newsletter.js`의 `MSG`.
