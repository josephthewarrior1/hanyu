// A disconnected document cannot depend on Next's development socket, or on
// any particular build's JS chunks. Keep saved words on the client only.
function showSavedWords() {
  const list = document.querySelector("main");
  function add(parent, tag, value) {
    const node = document.createElement(tag);
    node.textContent = value ?? "";
    parent.append(node);
    return node;
  }
  let words;
  try {
    words = JSON.parse(localStorage.getItem("hf-offline-words") ?? "[]");
  } catch {
    words = [];
  }
  if (!Array.isArray(words) || !words.length) {
    add(list, "p", "Belum ada kata tersimpan. Simpan kosakata saat online. / Save vocabulary while online to read it here.");
    return;
  }
  for (const word of words) {
    if (typeof word?.hanzi !== "string") continue;
    const card = add(list, "article");
    add(card, "h2", word.hanzi).lang = "zh-CN";
    add(card, "p", word.pinyin);
    const details = add(card, "details");
    add(details, "summary", "Lihat arti / Reveal meaning");
    if (Array.isArray(word.translations))
      add(details, "p", word.translations.map(v => v?.text).join(" · "));
    add(details, "p", word.sample).lang = "zh-CN";
    add(details, "p", word.samplePinyin);
    add(details, "p", [word.sampleTranslation?.id, word.sampleTranslation?.en].filter(Boolean).join(" · "));
  }
}

function offlinePage() {
  const nonce = crypto.randomUUID();
  // Only static application code enters this string. Render user data as text.
  return new Response(`<!doctype html><html lang="id"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Pustaka offline · HanyuFlow</title>
    <style nonce="${nonce}">
      body{margin:auto;padding:24px;max-width:720px;background:#f7f8fa;color:#172338;font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}
      a,summary{color:#b43828;cursor:pointer;font-weight:650}
      article{border:1px solid #dfe5e9;border-radius:18px;background:white;padding:20px;margin:16px 0}
      h1{font-size:26px}h2{font-size:32px;margin:0}p{margin:8px 0 12px}
    </style></head><body><main>
      <a href="/dashboard">← HanyuFlow</a>
      <h1>Pustaka offline / Offline library</h1>
      <p>Latihan mandiri tanpa XP. / Offline practice does not earn XP.</p>
    </main><script nonce="${nonce}">(${showSavedWords.toString()})();</script></body></html>`,
    {headers:{
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
      "Cache-Control":"no-store",
    }});
}

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of ["hanyuflow-shell-v1", "hanyuflow-shell-v2"])
    await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || req.mode !== "navigate") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname === "/api" || url.pathname.startsWith("/api/")) return;
  event.respondWith(fetch(req).catch(offlinePage));
});
