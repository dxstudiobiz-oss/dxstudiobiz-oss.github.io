# 웹게임 무료 등록 (`/games/submit/`)

외부 인디 개발자가 HTML5 웹게임을 DX STUDIO Web Arcade(`/games/arcade/`)에 무료로 등록 신청하는 폼.

- 페이지: `games/submit/index.html` — `/games/arcade/`(Web Arcade) 히어로·인디 섹션, `/games/`(Apps & Games) CONTACT 섹션·푸터에서 연결, KO/EN 토글(`.dx-lang`).
- 저장: Supabase 프로젝트 `czloroteotthrhzhgzuj`의 `public.game_submissions` 테이블. 브라우저는 anon 키로 `create_game_submission` RPC만 호출한다.
- 스키마·RPC: `projects/directory-service/supabase/game_submissions.sql` (SQL Editor에 통째로 실행, 멱등).
- 열람: `python3 projects/directory-service/tools/check_game_submissions.py [--all | --id <uuid> | --set-status published ...]` (service_role).
- 접수번호: `DXG-YYYYMMDD-XXXX` (KST). 같은 이메일 2분 내 중복 접수는 `duplicate_recent`로 차단.
- 필드: `developer_name`, `email`, `game_title`, `tagline`, `play_url`, `genre`, `thumbnail_url`(선택), `locale`, `source`, `status`(new/reviewing/published/rejected/spam).
- 기존 `quote_inquiries`·`orders` 테이블/RPC는 건드리지 않는다.
