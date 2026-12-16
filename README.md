# PLANT DAILY (Real-Time API + SK Ambient Edition)

설비보전 · 공무 · 생산기술 직무 특화 29대 타깃 대기업 **실시간 시세·뉴스 API 자동 연동** PWA 웹앱입니다.

## 폴더 구조 (`api/` 폴더 포함 그대로 GitHub에 업로드)
- `api/macro.js` : 원/달러 환율(open.er-api) 및 국제유가 WTI 선물(Yahoo Finance) 실시간 자동 조회 서버리스 API
- `api/news.js` : 네이버 검색 뉴스 API 및 구글·매일경제·국내 언론사 실시간 뉴스 피드 자동 수집 서버리스 API
- `index.html` : 순백색(#FFFFFF) + SK 오렌지(#FF6B00)·레드(#EA002C) 엠비언트 UI, 30초 무새로고침 API 동기화
- `icon.svg` : 아이폰·안드로이드 홈 화면 추가용 앱 아이콘
- `manifest.json`, `sw.js`, `vercel.json` : PWA 설치 및 Vercel 서버리스 배포 설정

## GitHub & Vercel 배포 방법
1. 압축 해제 후 `api` 폴더를 포함한 **모든 파일과 폴더 구조를 그대로** GitHub 리포지토리에 업로드합니다.
2. Vercel에서 해당 리포지토리를 Import 후 **Deploy**를 클릭하면 즉시 실시간 환율·WTI 유가·언론사 뉴스 피드가 자동 작동합니다.
3. (선택사항) 공식 네이버 뉴스 API까지 직접 연결하려면 Vercel 프로젝트 설정 → **Environment Variables**에 아래 두 키를 추가한 뒤 Redeploy 하세요.
   - `NAVER_CLIENT_ID` : 네이버 개발자센터 발급 Client ID
   - `NAVER_CLIENT_SECRET` : 네이버 개발자센터 발급 Client Secret
