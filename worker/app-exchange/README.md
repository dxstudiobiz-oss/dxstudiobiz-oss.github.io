# DX Studio 앱 품앗이 파일럿

GitHub Pages로 현재 사이트를 그대로 제공하고, Cloudflare Worker는 `/api/app-exchange/*` 하나의 경로만 처리합니다. D1이 게시글과 댓글을 보관합니다. 기존 광고·통계·LaunchDesk 코드와 라우팅을 변경하지 않습니다.

- 두 게시 분류: 사용해본 사람에게 솔직한 스토어 후기·별점 요청 / 게시판 사용 피드백 요청.
- 초대 코드로 가입, 이메일 없이 접속 키로 로그인. 공개 닉네임, 글, 댓글만 표시.
- 초대·접속·세션 토큰은 256비트 난수. 평문 서버 저장 없음. 키 잃어버리면 운영자가 본인 여부를 확인한 뒤 재발급.
- 게시글·댓글은 수동 승인. 지정 별점, 다중 계정, 연락처·민감정보 공개는 금지. 스토어 앱 링크만 허용.
- 스크린샷은 후기 요청 글에만 제출. 글 작성자와 제출자만 접근. 작성자가 확인·반려하면 원본 삭제, 미처리 원본은 7일 후 차단 후 매일 정리. 게시판에는 완료 건수만 공개. 스토어 소유권 또는 작성 인증이 아니라 게시글 작성자 확인입니다.
- 출시 전 양대 스토어 정책을 다시 검토하세요. 후기 신청을 메인 노출과 연결하면 인센티브 리뷰로 판단될 수 있습니다.
- 스토어별 스크린샷 확인 시 1점. 같은 앱의 App Store와 Google Play가 모두 확인될 때 보너스 1점. 같은 계정이 같은 스토어 앱에 중복 제출해도 점수가 중복되지 않습니다. 승인 시각 기준으로 KST 월간 점수를 계산하고, 이전 기록은 내 활동 기록에서 조회합니다. 상위 3명의 공개 앱 카드가 표시됩니다.
- 사용자가 링크를 붙여넣으면 공식 스토어 메타데이터에서 아이콘을 조회합니다. CDN 주소만 저장하며 조회 실패 시 아이콘 없이 게시할 수 있습니다.
- 활동 데이터가 없으면 빈 순위로 표시. API가 동작하지 않으면 홈페이지 섹션은 숨겨짐. 접근성: 가로 스와이프, 키보드·이전/다음 지원.
- 파일럿 페이지에는 광고 및 별도 분석 코드가 없음.

## 검증
`node worker/app-exchange/test.mjs`로 실제 SQLite를 사용한 API 테스트를 실행합니다(Node 24 이상). 배포 후에는 초대된 두 계정으로 글과 댓글을 등록·승인하고 메인 카드 표시를 브라우저에서 확인하세요.

## 배포 준비
Cloudflare 계정에서 Workers 무료 플랜과 D1 사용 가능 여부를 확인합니다. 유료 플랜이 필요하면 중지합니다.

1. 운영 Cloudflare 계정 인증 후 `npx wrangler d1 create dxstudio-app-exchange`.
2. `database_id`를 생성한 DB의 ID로 설정합니다. 이 ID는 인증 정보가 아닙니다.
3. 이 디렉터리에서 `npx wrangler d1 execute dxstudio-app-exchange --remote --file=schema.sql` 다음 `npx wrangler deploy`.
4. `https://dxstudio.dev/api/app-exchange/ranking`과 `/api/app-exchange/me`를 로그인 없이 확인합니다. 빈 모델이면 각각 JSON 배열과 null을 반환합니다.
5. 그 후에만 GitHub Pages 브랜치를 병합합니다. 롤백은 홈페이지 변경을 되돌리고 해당 Worker URL 경로만 해제합니다. DB 삭제는 롤백에 필요하지 않습니다.

## 운영
`node manage.mjs invite`는 로컬 터미널에 24시간 유효한 일회용 초대 코드를 출력합니다. 초대 코드는 공개하지 마세요.
`node manage.mjs pending`으로 대기 목록을 보고 `node manage.mjs show post UUID` 또는 `node manage.mjs show comment UUID`로 원문과 링크를 검토합니다.
`node manage.mjs allow post UUID` / `node manage.mjs allow comment UUID`로 공개하고, `hide`로 비공개합니다.
삭제 요청 시 Cloudflare의 운영 DB에서 계정 ID를 검증한 뒤 그 사람의 세션, 관련 댓글, 스크린샷 제출 기록(본인 제출·본인 글에 연결된 기록), 보너스 및 조회 제한 기록, 게시글, 사람 레코드 순으로 삭제합니다. 원문과 접근 토큰을 명령 기록이나 공개 이슈에 남기지 마세요.
