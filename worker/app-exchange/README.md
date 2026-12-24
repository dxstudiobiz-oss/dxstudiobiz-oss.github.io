# DX Studio AppConnect

GitHub Pages로 현재 사이트를 그대로 제공하고, Cloudflare Worker는 `/api/app-exchange/*` 하나의 경로만 처리합니다. D1이 게시글과 댓글을 보관합니다. 기존 광고·통계·LaunchDesk 코드와 라우팅을 변경하지 않습니다.

- 두 게시 분류: 사용해본 사람에게 솔직한 스토어 후기·별점 요청 / 게시판 사용 피드백 요청.
- 닉네임과 비밀번호로 가입하고 로그인. 이메일·실명은 받지 않고 공개 닉네임, 글, 댓글만 표시.
- 비밀번호는 임의 솔트와 서버 비밀키를 사용해 scrypt로 검증값을 생성합니다. 세션 토큰은 256비트 난수의 해시만 저장합니다. 이메일 기반 자동 재설정은 제공하지 않습니다.
- 게시글은 즉시 공개하고 댓글은 수동 승인. 지정 별점, 다중 계정, 연락처·민감정보 공개는 금지. 스토어 앱 링크만 허용.
- 스크린샷은 후기 요청 글에만 제출. 글 작성자와 제출자만 접근. 작성자가 확인·반려하면 원본 삭제, 미처리 원본은 7일 후 차단 후 매일 정리. 게시판에는 완료 건수만 공개. 스토어 소유권 또는 작성 인증이 아니라 게시글 작성자 확인입니다.
- 출시 전 양대 스토어 정책을 다시 검토하세요. 후기 신청을 메인 노출과 연결하면 인센티브 리뷰로 판단될 수 있습니다.
- 스토어별 스크린샷 확인 시 1점. 같은 앱의 App Store와 Google Play가 모두 확인될 때 보너스 1점. 같은 계정이 같은 스토어 앱에 중복 제출해도 점수가 중복되지 않습니다. 승인 시각 기준으로 KST 월간 점수를 계산하고, 이전 기록은 내 활동 기록에서 조회합니다. 상위 3명의 공개 앱 카드가 표시됩니다.
- 사용자가 링크를 붙여넣으면 공식 스토어 메타데이터에서 아이콘을 조회합니다. CDN 주소만 저장하며 조회 실패 시 아이콘 없이 게시할 수 있습니다.
- 활동 데이터가 없으면 빈 순위로 표시. API가 동작하지 않으면 홈페이지 섹션은 숨겨짐. 접근성: 가로 스와이프, 키보드·이전/다음 지원.
- 파일럿 페이지에는 광고 및 별도 분석 코드가 없음.

## 검증
`node worker/app-exchange/test.mjs`로 실제 SQLite를 사용한 API 테스트를 실행합니다(Node 24 이상). 배포 후에는 별도의 두 계정으로 글과 댓글을 등록·승인하고 메인 카드 표시를 브라우저에서 확인하세요.

## 배포 준비
Cloudflare 계정에서 Workers 무료 플랜과 D1 사용 가능 여부를 확인합니다. 유료 플랜이 필요하면 중지합니다.

1. 운영 Cloudflare 계정 인증 후 `npx wrangler d1 create dxstudio-app-exchange`.
2. `database_id`를 생성한 DB의 ID로 설정합니다. 이 ID는 인증 정보가 아닙니다.
3. `npx wrangler secret put AUTH_PEPPER`로 무작위 32바이트를 64자리 16진수로 생성해 안전하게 등록합니다. 테스트에서는 이 값을 별도로 사용합니다. 배포 환경에서 회원가입·로그인 성능과 무료 플랜 CPU 제한을 확인하고, 검증되지 않으면 운영 사이트를 열지 않습니다. 이 디렉터리에서 `npx wrangler d1 execute dxstudio-app-exchange --remote --file=schema.sql` 다음 `npx wrangler deploy`.
4. `https://dxstudio.dev/api/app-exchange/ranking`과 `/api/app-exchange/me`를 로그인 없이 확인합니다. 빈 모델이면 각각 JSON 배열과 null을 반환합니다.
5. 그 후에만 GitHub Pages 브랜치를 병합합니다. 롤백은 홈페이지 변경을 되돌리고 해당 Worker URL 경로만 해제합니다. DB 삭제는 롤백에 필요하지 않습니다.

## 운영
`node manage.mjs pending`으로 대기 목록을 보고 `node manage.mjs show post UUID` 또는 `node manage.mjs show comment UUID`로 원문과 링크를 검토합니다.
`node manage.mjs allow post UUID` / `node manage.mjs allow comment UUID`로 보류된 예전 글과 댓글을 공개하고, `hide`로 비공개합니다. 새 댓글은 등록 즉시 공개되며, 스크린샷은 기존 비공개 확인 절차를 유지합니다.
삭제 요청 시 Cloudflare의 운영 DB에서 계정 ID를 검증한 뒤 그 사람의 세션, 관련 댓글, 스크린샷 제출 기록(본인 제출·본인 글에 연결된 기록), 보너스 및 조회 제한 기록, 게시글, 사람 레코드 순으로 삭제합니다. 원문과 비밀번호을 명령 기록이나 공개 이슈에 남기지 마세요.

## 계정 프로필 및 복구 메일
- 기존 운영 D1에는 `accounts-schema.sql`만 먼저 적용합니다. 기존 로그인과 게시글 데이터의 스키마를 삭제하거나 변경하지 않습니다.
- 신규 가입과 비밀번호 변경은 4~20자입니다. 기존 계정은 종전 비밀번호로 로그인할 수 있습니다.
- 닉네임 변경은 계정 ID나 활동 기록을 바꾸지 않습니다. 비밀번호 변경과 재설정은 기존 로그인 세션을 모두 만료시킵니다.
- 복구 메일 발송은 전용 발신용 서브도메인을 인증한 뒤 `MAIL_FROM`과 권한이 제한된 `RESEND_API_KEY`를 Worker 비밀 설정에 등록할 때만 켜집니다. 두 설정이 없으면 로그인과 마이페이지는 작동하고, 복구용 이메일은 수집하지 않습니다.
- 기존 홈페이지·메일 설정의 MX/SPF 레코드는 수정하지 않습니다. 별도 메일 서브도메인 레코드만 추가합니다.
- 계정별 확인 링크와 재설정 링크는 20분 안에 한 번만 씁니다. 주소를 바꿀 때는 새 주소의 소유를 확인하기 전까지 기존 확인 주소를 유지합니다.

## 친구 초대
- 기존 D1에는 `accounts-schema.sql` 적용 후 `referral-schema.sql`만 추가합니다. 기존 계정, 글, 활동 점수를 변경하지 않습니다.
- 마이페이지의 개인 링크로 새로 가입한 계정만 초대가 기록됩니다. 클릭 또는 기존 계정 로그인은 점수를 만들지 않습니다.
- 초대받은 회원이 이메일을 확인하면 초대한 회원에게 1점과 가입한 회원에게 웰컴 1점이 부여됩니다. 운영자가 지정한 대표 코드 가입자는 웰컴 10점을 받습니다. 스토어 리뷰, 스크린샷 및 활동왕 순위와 별개입니다.
- 초대한 사람은 링크와 전체 초대 점수만 확인합니다. 초대받은 사람의 주소나 계정 목록은 제공하지 않습니다.

기존 운영 DB에는 `referral-tier-schema.sql`을 적용한 다음 대표 계정 한 명을 `studio_invite_sponsor`에 지정하고, `referral-tier-backfill.sql`을 적용하세요. UUID와 개인정보는 저장소에 넣지 않습니다.

### AI냥이
운영 DB에 `ai-note-schema.sql`을 적용하고 Workers AI를 `AI`로 바인딩합니다. 기존 일일 정리 스케줄은 그대로 두고 `*/5 * * * *` 복구 스케줄을 추가합니다. 새로 게시된 앱만 대기열에 들어가며, 스토어 앱 ID별 중복을 막습니다. 게시할 때 백그라운드로 먼저 요청하고 한도나 일시 오류는 스케줄에서 재시도합니다. 논평은 실제 사용 후기나 스토어 평가가 아니며 댓글 수, 초대 점수, 활동왕 순위와 무관합니다. 앱 소개와 스토어 공개 자료만 사용합니다. 앱 등록은 AI 성공 여부와 무관합니다.
진단 점수는 모델이 제시한 값이라도 서버가 공개 글·스토어 소개에서 근거 문구를 대조한 뒤에만 그대로 쓰고, 근거를 찾지 못한 항목은 2점 이하로 낮춥니다. 기능 나열, 사용 흐름(누르기·끌기·첫 화면), 로그인 없이 바로 시작 같은 문맥과 영문 소개도 근거로 인정하며, 근거가 확인되면 최소 3점을 유지합니다.

### 소개 작성 가이드와 수정·재진단
작성 폼(`/app-exchange/?compose=1`)은 AI 진단 기준(핵심 기능, 첫 화면에서 누를 버튼과 다음 동작, 매력 한 문장)에 맞춘 안내와 예시, 800자 카운터를 보여 줍니다.
작성자는 로그인 상태에서 자기 글의 앱 이름과 소개를 `POST /api/app-exchange/post-edit`로 고칠 수 있습니다. 진단이 끝난 글의 소개가 실제로 바뀌면 `ai_app_notes` 행을 새 대기열로 되돌리고, 이미 대기 중인 진단은 새 본문을 그대로 읽습니다. `POST /api/app-exchange/post-diagnose`는 같은 글의 진단을 다시 요청합니다. 재진단은 글마다 10분에 한 번, 하루 3번(KST)까지이며 공용 일일 한도(`ai_app_day`)도 그대로 적용됩니다. 본문·제목만 바뀌고 스토어 링크는 수정할 수 없습니다.
운영 DB에는 배포 전에 `post-edit-schema.sql`을 적용하세요. 컬럼만 추가하며 기존 글, 점수, 순위, 좋아요는 바뀌지 않습니다.
For an existing D1 database, apply `post-bump-schema.sql` before deploying a Worker with latest-list bump support. Bump timestamps are in milliseconds and only affect public post listing order; original creation dates, ranks, usage limits, referrals and other activities are unchanged.

### 비공개 테스트 테스터 신청·일일 체크인 점수
`/app-exchange/?view=tests`의 모집 글 카드 아래에서 테스터가 Google Play 계정 이메일을 남겨 참여를 신청합니다. 모집 글 주인만 그 이메일을 받고, 다른 방문자·회원에게는 응답에도 나가지 않습니다(신청자 본인은 자기 주소만 봅니다). 공개 목록에는 닉네임·상태·참여 메모만 보입니다.
- `GET /api/app-exchange/test-applications?post=UUID` — 신청 목록. `email`은 모집 글 주인과 본인에게만 값이 있고 나머지는 `null`.
- `POST /api/app-exchange/test-apply` `{post, email, body?}` — 신청. 같은 모집 글에 한 번만 신청하고, 다시 보내면 기존 신청의 이메일·메모를 고칩니다. 모집 마감 글 409, 내 글 403, 하루 신규 신청 10건.
- `POST /api/app-exchange/test-approve` `{id}` — 주인이 `테스터 등록 확인`. 이때 신청자에게 활동 1점(글·테스터당 1회).
- `GET /api/app-exchange/test-checkins?post=UUID` / `POST test-checkin` `{post, body}` — 확인된 테스터의 일일 체크인. 15~300자, 글·사람·KST 하루 1회, 같은 문구는 14일간 다른 글에도 재사용 불가.
- `POST /api/app-exchange/test-checkin-confirm` `{id}` — 주인의 `성실 확인`. 그 체크인의 KST 날짜로 1점, 사람·날짜당 1회(여러 모집 글을 동시에 해도 하루 1점).
- 점수는 테스터 등록일부터 14일(KST)까지만 쌓이고, 모집을 마감하면 신규 점수가 멈춥니다. 모집 글을 삭제해도 이미 받은 점수는 남습니다(포인트 원장에 글 외래키 없음).
- 테스트 점수는 게시판 활동 점수와 같은 원장으로 합산되어 `points`(`current`·`cumulative`·월별)와 이달의 앱 순위 `member_earned`에 그대로 반영됩니다.
- 운영 DB에는 배포 전에 `closed-test-tester-schema.sql`을 적용하세요. 테이블만 추가하며 기존 글·점수·순위는 바뀌지 않습니다.

### Monthly app ranking and likes

Apply `likes-schema.sql` to an existing D1 database before deploying this version. The migration creates empty tables and does not grant any points.
Each live app is ranked independently by the developer's KST-month earned activity points plus that app's cumulative likes and cumulative live comments written by other members (one point each), with separately recorded KST-month launch credits included only when present. App age and ID break ties deterministically. Likes do not accrue activity or referral points; comments still earn the commenter an activity point only when the app owner marks them helpful. The ranking is recalculated on every request from D1, keeps the three highest-scoring apps first for the monthly TOP 3 awards, and returns up to 20 ranked apps so apps below the seed launch bonuses are still listed.
The ranking API returns `score`, `member_score` (including owner launch credit), `member_earned`, `member_launch_bonus`, `app_launch_bonus`, `likes`, and `comments`. The account points endpoint keeps its earned-only values and reports current owner launch credit separately as `launchBonus`.
An authenticated member with a verified email can set or remove a single like for another member's live app. `POST likes` accepts `{post, liked}` and returns the canonical count and viewer state. Adding is idempotent and cannot target one's own post. The public post feed shows only aggregate counts plus the viewer's own state, never a list of voters.
