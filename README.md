# 운세마당 (UNSE MADANG)

한국 전통과 프리미엄 매거진 감성을 결합한 2027년 신년운세 React 웹 프로젝트입니다.

## 주요 기능

- 2027년 신년운세 입력 및 결과 화면
- 재물운, 직장운, 애정운, 건강운 요약
- 12띠별 운세 콘텐츠
- 1월부터 12월까지 월별 운세
- 모바일 반응형 레이아웃
- 기본 SEO 메타 정보 및 Vercel SPA rewrite
- 생년월일 입력 정보는 브라우저에서만 처리하며 서버로 전송하지 않음

## 기술 스택

- React 18
- Vite 6
- React Router
- Lucide React
- CSS

## 로컬 실행

Node.js 20 이상을 권장합니다.

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173`을 엽니다.

## 프로덕션 빌드

```bash
npm run build
npm run preview
```

빌드 결과는 `dist/` 폴더에 생성됩니다.

## GitHub 업로드

1. GitHub에서 새 저장소를 만듭니다. 예: `unse-madang`
2. 압축을 푼 프로젝트 폴더에서 아래 명령을 실행합니다.

```bash
git init
git add .
git commit -m "Initial Unse Madang website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/unse-madang.git
git push -u origin main
```

`YOUR_USERNAME`은 본인의 GitHub 사용자명으로 바꿉니다.

## Vercel 배포

1. Vercel에 로그인하고 **Add New → Project**를 선택합니다.
2. GitHub 저장소 `unse-madang`을 Import 합니다.
3. Framework Preset은 **Vite**를 선택합니다.
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. 환경변수 없이 **Deploy**를 누릅니다.

`vercel.json`에 SPA rewrite가 포함되어 있어 `/result`, `/zodiac`, `/monthly` 직접 접속도 처리합니다.

## 독립 도메인 연결

Vercel 프로젝트의 **Settings → Domains**에서 구매한 도메인을 추가합니다. Vercel이 안내하는 DNS 레코드를 도메인 등록기관에 설정합니다. DNS 전파 후 HTTPS 인증서가 자동 발급됩니다.

## 콘텐츠 및 계산 관련 중요 안내

현재 버전은 **정밀 만세력/사주 명식 계산기가 아닙니다.** 출생연도 기반 띠 분류와 입력값을 이용한 결정적 콘텐츠 조합으로 참고용 운세를 보여주는 MVP입니다. 음력 날짜를 양력으로 변환하거나 입춘·절기 기준으로 사주 팔자를 산출하지 않습니다. 실제 사주 서비스로 공개하기 전에는 검증된 음양력 변환 및 만세력 계산 로직, 명리 전문가의 콘텐츠 검수를 별도로 적용해야 합니다.

운세는 전통 문화·오락·참고 콘텐츠이며 의료, 법률, 금융 등 중요한 의사결정을 대신하지 않습니다.

## 배포 전 변경 권장 사항

- `index.html`의 사이트 설명과 Open Graph 문구 검토
- `src/App.jsx` Footer의 `hello@example.com`을 실제 문의 이메일로 변경
- 실제 도메인 연결 후 Google Search Console 등록
- 개인정보처리방침, 이용약관 페이지 작성
- 애드센스 신청 전 독창적인 운세 해설 콘텐츠와 사이트 운영 정보를 충분히 보강
