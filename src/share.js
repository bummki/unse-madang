// 카카오톡 · 휴대폰 공유 · 링크 복사
// 카카오 JavaScript 키는 Vercel 환경변수 VITE_KAKAO_JS_KEY 로 넣습니다.
// 키가 없으면 휴대폰 기본 공유창(카카오톡 포함) → 링크 복사 순서로 대체합니다.
import { zodiacAnimals, shareInfo } from "./data/fortune.js";

const SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.2/kakao.min.js";
const KAKAO_KEY = import.meta.env.VITE_KAKAO_JS_KEY;
let loading = null;

export const hasKakaoKey = Boolean(KAKAO_KEY);

export function loadKakao() {
  if (!KAKAO_KEY || typeof window === "undefined") return Promise.resolve(null);
  if (window.Kakao?.isInitialized?.()) return Promise.resolve(window.Kakao);
  if (!loading) {
    loading = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = SDK_URL;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.onload = () => {
        try {
          if (!window.Kakao.isInitialized()) window.Kakao.init(KAKAO_KEY);
          resolve(window.Kakao);
        } catch { resolve(null); }
      };
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
  }
  return loading;
}

/** index: 띠 번호(0~11) 또는 null(사이트 전체). personal: { total, name } 개인 결과일 때 */
export function buildShare(index, personal) {
  const origin = window.location.origin;
  if (index === null || index === undefined) {
    return {
      title: "2027 정미년 무료 신년운세 · 운세마당",
      text: "생년월일만 넣으면 올해 재물·건강·월별 운세를 무료로 볼 수 있어요.",
      url: `${origin}/`,
      image: `${origin}/share/og/main.jpg`, imageWidth: 1200, imageHeight: 630,
      button: "무료 운세 보기"
    };
  }
  const a = zodiacAnimals[index];
  const s = shareInfo[index];
  const title = personal
    ? `나의 2027년 운세는 ${personal.total}점! ${s.emoji} ${a.name}`
    : `${s.emoji} 2027년 ${a.name} 운세 · ${s.hook}`;
  const text = personal
    ? `${s.hook} (${s.badge}) — 생년월일만 넣으면 내 운세도 무료로 볼 수 있어요.`
    : `${s.badge} · 재물·건강·애정·월별 운세까지 무료로 확인하세요.`;
  return {
    title, text,
    url: `${origin}/z/${s.slug}`,
    image: `${origin}/share/kakao/${s.slug}.jpg`, imageWidth: 800, imageHeight: 800,
    button: `${a.name} 운세 보기`
  };
}

export async function copyLink(d) {
  const value = `${d.title}\n${d.url}`;
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = value; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

export const canNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

export async function shareNative(d) {
  if (canNativeShare()) {
    try {
      await navigator.share({ title: d.title, text: d.text, url: d.url });
      return "native";
    } catch (e) {
      if (e?.name === "AbortError") return "cancel";
    }
  }
  return (await copyLink(d)) ? "copied" : "failed";
}

export async function shareKakao(d) {
  const Kakao = await loadKakao();
  if (Kakao?.Share) {
    try {
      Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title: d.title,
          description: d.text,
          imageUrl: d.image,
          imageWidth: d.imageWidth,
          imageHeight: d.imageHeight,
          link: { mobileWebUrl: d.url, webUrl: d.url }
        },
        buttons: [
          { title: d.button, link: { mobileWebUrl: d.url, webUrl: d.url } },
          { title: "내 운세 보기", link: { mobileWebUrl: `${window.location.origin}/`, webUrl: `${window.location.origin}/` } }
        ]
      });
      return "kakao";
    } catch { /* 아래 대체 공유로 */ }
  }
  return shareNative(d);
}

/** 새 페이지용 공유 데이터. index가 있으면 그 띠 이미지, 없으면 대표 이미지 */
export function buildCustomShare({ index = null, title, text, path = "/", button = "운세 보러 가기" }) {
  const origin = window.location.origin;
  const hasAnimal = index !== null && index !== undefined;
  return {
    title, text,
    url: `${origin}${path}`,
    image: hasAnimal ? `${origin}/share/kakao/${shareInfo[index].slug}.jpg` : `${origin}/share/og/main.jpg`,
    imageWidth: hasAnimal ? 800 : 1200,
    imageHeight: hasAnimal ? 800 : 630,
    button
  };
}
