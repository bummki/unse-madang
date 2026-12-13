// 공유 미리보기에 쓸 사이트 주소. 우선순위: SITE_URL 환경변수 → Vercel 운영 도메인 → 기본값
export function siteUrl() {
  const raw = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://unse-madang.vercel.app");
  return raw.replace(/\/+$/, "");
}
