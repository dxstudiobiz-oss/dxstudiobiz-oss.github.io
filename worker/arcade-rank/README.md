# dxstudio-arcade — 미니게임 오락실 TOP 10 랭킹 API

`dxstudio.dev/games/arcade/`의 오락실 아케이드 게임 4종과 미니게임 6종이 공용으로 쓰는 TOP 10 랭킹 Worker입니다.
Cloudflare Worker + D1(`dxstudio-arcade`)로 동작하며, 라우트는 `dxstudio.dev/api/arcade/*` 하나뿐입니다.

- Worker 이름: `dxstudio-arcade`
- D1 데이터베이스: `dxstudio-arcade` (`a1ea0df8-9d5a-4dc7-92b3-33c5405cd5ca`), 바인딩 `DB`
- 라우트: `dxstudio.dev/api/arcade/*` (Zone `dxstudio.dev`)
- 프론트: `index.html` 의 `#minigames` 섹션 (카드 `🏆 TOP 10` 버튼 → 모달, 게임 종료 시 10위권 진입 판정)

- 홍보 링크: 등록 시 선택 입력 `link`(https 전용, 200자, 스킴 생략 가능). **허용된 플랫폼 도메인(X·Threads·Instagram·YouTube·TikTok·LinkedIn·Facebook·GitHub·itch.io·Google Play·App Store·Discord·Notion·Substack·Medium·dxstudio.dev, 서브도메인 포함)만 허용**하고 그 밖의 호스트는 `400 bad_link`로 기본 차단합니다. 프로필·페이지 하위 경로가 반드시 있어야 하며(github.io·itch.io는 하위 경로 필수, dxstudio.dev 루트만 허용), http·IP·포트·계정정보·역슬래시·제어문자 포함 URL은 거부합니다. TOP 10 닉네임 옆 아이콘으로 표시되며 `nofollow ugc noopener` 새 탭 링크입니다. 기존 DB는 `ALTER TABLE arcade_scores ADD COLUMN link TEXT;` 마이그레이션이 필요합니다.  ## 게임 키와 정렬

| game | 화면 게임 | score | 정렬 | 유효 범위 |
| --- | --- | --- | --- | --- |
| `shooter` | 스페이스 슈터 (오락실) | 웨이브·보스 격파 점수 | 높을수록 상위(DESC) | 1 ~ 300,000 |
| `breakout` | 네온 브레이크아웃 (오락실) | 스테이지·콤보 점수 | 높을수록 상위(DESC) | 1 ~ 300,000 |
| `dodge` | 불릿 닷지 (오락실) | 생존 시간 + 코인 점수 | 높을수록 상위(DESC) | 1 ~ 100,000 |
| `blocks` | 아케이드 블록 (오락실) | 네온 테트리스 점수 | 높을수록 상위(DESC) | 1 ~ 300,000 |
| `reaction` | 반응 속도 테스트 | 3회 평균 ms | 낮을수록 상위(ASC) | 50 ~ 3000 |
| `cat` | 고양이 잡기 | 30초 점수 | 높을수록 상위(DESC) | 1 ~ 300 |
| `memory` | 색깔 기억력 | 클리어 단계 | 높을수록 상위(DESC) | 1 ~ 100 |
| `click` | 클릭 속도 | 5초 클릭 수 | 높을수록 상위(DESC) | 1 ~ 200 |
| `color` | 색깔 맞히기 | 30초 점수 | 높을수록 상위(DESC) | 1 ~ 1000 |
| `number` | 숫자 찾기 1–25 | 완료 초(소수 1자리) | 낮을수록 상위(ASC) | 1 ~ 600 |

동점이면 먼저 등록한 기록이 위입니다. 게임별로 서버에는 항상 TOP 10 행만 남기고 나머지는 즉시 정리합니다.
10개가 다 차 있으면 10위 기록보다 **엄격히 좋은** 점수만 진입합니다(동점은 진입 불가).

## API

- `GET /api/arcade/health` — 상태와 게임 키 목록
- `GET /api/arcade/scores` — 10개 게임 전체 보드 `{ok, games, boards:{reaction:[...], ...}}`
- `GET /api/arcade/scores?game=cat` — 한 게임 보드 `{ok, game, order, entries:[{rank,id,nickname,score}], slots(1~10위 빈칸 포함), cutoff}`
- `GET /api/arcade/qualify?game=cat&score=12` — 진입 가능 여부 `{ok, qualifies, rank, cutoff, total}` (쓰기 없음)
- `POST /api/arcade/scores` — `{game, score, nickname, cid?}`
  - 10위권 밖이면 `409 {ok:false, error:"not_top10", cutoff, rank}`
  - 성공 시 `{ok:true, id, rank, nickname, score, entries, cutoff}` (보드 전체가 다시 내려옴)
  - 같은 브라우저(`cid`)가 같은 점수를 다시 보내면 새 행을 만들지 않고 기존 순위를 그대로 반환(`duplicate:true`)

## 검증과 방어

- 점수: 숫자가 아니거나 유효 범위 밖(0ms, 음수, 과도한 값)이면 `400 bad_score`
- 닉네임: NFC 정규화 후 제어문자·양방향/제로폭 문자 제거, HTML 특수문자(`< > " ' \` & \\`) 제거, 공백 정리 후 **1~12자(유니코드 문자 기준)** 만 허용. 그 외 `400 bad_nickname`. 프론트에서도 모든 닉네임을 `textContent`/이스케이프로만 렌더링
- `POST` 는 `Origin` 헤더가 정확히 `https://dxstudio.dev` 일 때만 허용(Origin 없는 스크립트·curl 요청도 `403 bad_origin`), 본문 2KB 제한, JSON 형식 검사. GET(보드·qualify·health)은 Origin 없이도 허용
- IP(`CF-Connecting-IP`) 기준 레이트리밋: `POST /scores` 분 10회·시간 120회(isolate 메모리 Map + Cloudflare Cache API). 초과 시 `429 rate_limited`
- 응답은 전부 `cache-control: no-store`, `x-content-type-options: nosniff`
- 중복 제출 방지: 한 판이 끝나 등록에 성공하면 그 결과 화면의 입력폼이 사라지고, 재전송은 서버가 같은 `(game, cid, score)` 를 중복으로 처리하지 않음

## D1 스키마

`schema.sql` 적용:

```sql
CREATE TABLE IF NOT EXISTS arcade_scores (
  id TEXT PRIMARY KEY,
  game TEXT NOT NULL,
  nickname TEXT NOT NULL,
  score REAL NOT NULL,
  cid TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_arcade_scores_game_rank ON arcade_scores (game, score, created_at, id);
CREATE INDEX IF NOT EXISTS idx_arcade_scores_dedupe ON arcade_scores (game, cid, score);
```

## 배포

1. D1 생성: `npx wrangler d1 create dxstudio-arcade` → `wrangler.toml`의 `database_id` 반영
2. 스키마: `npx wrangler d1 execute dxstudio-arcade --remote --file=schema.sql`
3. Worker: 이 디렉터리에서 `npx wrangler deploy` (라우트 `dxstudio.dev/api/arcade/*` 포함)
4. 확인: `curl https://dxstudio.dev/api/arcade/health`
