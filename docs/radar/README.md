# Prompt Trend Radar — 데일리 갱신 활성화 안내

`radar/data/latest.json`은 `scripts/fetch-radar.mjs`가 Mindcase API(서버 측 호출, 키 미노출)로 만들어 커밋합니다.
방문자는 정적 JSON만 받으므로 0초에 가깝게 열립니다.

## 1) GitHub Actions로 매일 자동 갱신 (권장)

이 저장소의 연결 토큰은 `.github/workflows/*` 파일 쓰기(`workflows` 권한)와 Actions Secret 쓰기 권한이 없어
워크플로 파일과 시크릿을 자동으로 등록하지 못했습니다. 아래 두 가지를 GitHub 웹에서 한 번만 해 주세요.

1. **시크릿 추가** — GitHub 저장소 → Settings → Secrets and variables → Actions → New repository secret
   - Name: `MINDCASE_API_KEY`
   - Secret: Vault named secret `MINDCASE_API_KEY` 값 (`pickle://vault/secret/MINDCASE_API_KEY` 로 열어 복사)
2. **워크플로 파일 추가** — `docs/radar/update-radar.yml` 내용을 그대로 복사해
   `.github/workflows/update-radar.yml` 로 새 파일 생성 (Add file → Create new file → 경로에 `.github/workflows/update-radar.yml` 입력 → 붙여넣기 → Commit changes)

추가되면 매일 04:00 KST(20:00 UTC)에 자동 실행되고, Actions 탭 → “Update Prompt Trend Radar” → Run workflow 로 수동 실행도 됩니다.

## 2) 수동 실행 (지금 당장 갱신할 때)

```bash
cd dxstudio-site
git pull --rebase
MINDCASE_API_KEY="$MINDCASE_API_KEY" node scripts/fetch-radar.mjs   # Vault 주입 셸에서
git add radar/data/latest.json && git commit -m "Radar: daily trend refresh" && git push
```

## 3) 비용 메모

- 모델 10개 1회 갱신: Google Trends 10건($0.045) + YouTube 50건($0.025) + X 10회($0.060) ≈ **$0.13**
  (Hailuo·Wan은 반응이 적을 때 대체 X 검색 1회씩 추가 ≈ +$0.012)
- 2027-01-25 발표까지 33일이면 ≈ $4.3 → `$20` 크레딧으로 충분 (잔액은 실행 로그에 출력).
- `RADAR_MODELS=sora-2,veo-3-1` 로 일부만, `RADAR_DRY_RUN=1` 로 파일 쓰기 없이 테스트할 수 있습니다.

## 4) 문법 검사(선택)

`.github/workflows/syntax-check.yml`의 `Check radar scripts and data` 스텝처럼 아래를 CI에 추가하면 좋습니다:

```bash
node --check radar/app.js && node --check radar/analytics.js && node --check scripts/fetch-radar.mjs && node --check prompts/sw.js
node -e "const d=JSON.parse(require('fs').readFileSync('radar/data/latest.json','utf8')); if(!d.models||!d.models.length) process.exit(1)"
```
