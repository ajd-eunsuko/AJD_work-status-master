# AJD 업무 현황 통합 마스터 (Cloudflare 버전)

팀별 업무 시트(.xlsx)를 업로드해 AI로 조직 진단 리포트를 생성하고, 업로드 이력/리포트를 영구 보관하는 사내 도구.

- **프론트엔드**: Vite + React 19 + Tailwind v4
- **백엔드**: Cloudflare Pages Functions
- **DB**: Cloudflare D1 (SQLite)
- **AI**: Google Gemini 3 Flash Preview

## 로컬 개발

```bash
npm install

# D1 로컬 DB 생성 + 마이그레이션
npx wrangler d1 execute ajd-work-status --local --file=./migrations/0001_init.sql

# 로컬 시크릿 설정
cp .dev.vars.example .dev.vars
# .dev.vars 에 GEMINI_API_KEY 입력

npm run dev   # localhost:3000
```

- `/` — 업로드/분석 화면 (팀명 입력 필수)
- `/admin` — 관리자 대시보드 (이력 목록, 상세 뷰, 팀별 집계)

## 최초 배포

```bash
# 1) D1 DB 생성 (한 번만)
npx wrangler d1 create ajd-work-status
# ↑ 출력된 database_id 를 wrangler.jsonc 에 붙여넣기

# 2) 프로덕션 마이그레이션
npx wrangler d1 execute ajd-work-status --remote --file=./migrations/0001_init.sql

# 3) 시크릿 등록
npx wrangler pages secret put GEMINI_API_KEY

# 4) 배포
npm run deploy
```

## 주요 엔드포인트

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/analyze` | 업무 데이터 업로드 → Gemini 분석 → D1 저장 |
| GET  | `/api/analyses?team=&q=` | 이력 목록 |
| GET  | `/api/analyses/:id` | 상세(원본 시트 + 리포트) |
| DELETE | `/api/analyses/:id` | 이력 삭제 |
| GET  | `/api/teams` | 팀별 집계 |
