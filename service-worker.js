// 오프라인 지원: 앱 셸은 설치 시 미리 캐싱하고, 나머지(특히 소단원 문제 데이터)는
// 처음 방문할 때 자동으로 캐시에 쌓인다. 새 챕터를 추가해도 이 파일은 수정할 필요 없음.
const CACHE_VERSION = "pystreak-v14";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/state.js",
  "./js/curriculum.js",
  "./js/lessonEngine.js",
  "./js/auth.js",
  "./js/firebaseConfig.js",
  "./js/leaderboard.js",
  "./js/codePractice.js",
  "./js/sqlSetups.js",
  "./js/math.js",
  "./vendor/katex/katex.min.js",
  "./vendor/katex/katex.min.css",
  "./vendor/katex/contrib/auto-render.min.js",
  "./vendor/sql-wasm.js",
  "./vendor/sql-wasm.wasm",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // Firebase/gstatic 등 다른 출처 요청은 그대로 네트워크로 흘려보내고, 이 앱의
  // 정적 파일(같은 출처)만 캐싱 대상으로 삼는다.
  if (new URL(event.request.url).origin !== location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      // 캐시가 있으면 즉시 캐시를 우선 반환(빠름+오프라인), 백그라운드로 최신화
      return cached || networkFetch;
    })
  );
});
