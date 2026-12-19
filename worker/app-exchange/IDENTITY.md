# DX STUDIO 계정 연결

운영 중인 dxstudio-app-exchange의 현재 소스, D1 바인딩, 설정과 이 변경분을 비교한 뒤 적용합니다. 저장소의 wrangler.toml에는 실제 DB ID가 없습니다. 기존 설정을 유지합니다.

1. node --permission --allow-fs-read=. identity-test.mjs 로 로컬 검증합니다.
2. 기존 D1에 identity.sql을 한 번 실행합니다. 회원이나 주문을 변경하지 않습니다.
3. 기본값은 LaunchDesk 공개 키입니다. 교체 시 DX_SUPABASE_PUBLIC_KEY를 사용합니다. 서비스 역할 키는 사용하지 않습니다. dx_operator의 slot 1 또는 우선 적용되는 DX_ADMIN_PERSON에 소유자가 확인한 운영자 AppConnect 회원 UUID 하나를 설정합니다. 기존 세션은 권한 부여 전에 해당 회원에 한해 종료하고 다시 로그인합니다.
4. 기존 AUTH_PEPPER, SITE_ORIGIN, 메일 설정, 트리거, DB 및 기타 바인딩을 유지해 worker.mjs 변경분을 배포합니다. 두 인증 이메일이 일치하는 테스트 회원으로 연결, 로그인, 해제를 확인합니다. 비회원과 일반 회원의 dashboard 응답은 403이어야 합니다.
5. 롤백은 이전 Worker 버전으로 복구합니다. 계정 연결 해제 또는 로그아웃 전 이미 발급된 SSO 세션은 최대 1시간 남을 수 있습니다.
