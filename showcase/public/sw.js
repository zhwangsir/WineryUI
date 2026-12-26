// 只为「带指纹的静态资源」做离线兜底。
// 关键约束：HTML 一律走网络。旧实现是「HTML 网络优先、失败回退缓存壳」，
// 服务器没有产物时会返回一份引用了旧资源名的 HTML 壳，脚本与样式全部 404，
// 页面渲染成大面积空白且没有任何提示。
const CACHE_NAME = 'wineryui-v3';

const UNAVAILABLE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>站点资源不可用 | WineryUI</title>
</head>
<body style="margin:0;padding:64px 24px;font:16px/1.7 system-ui,-apple-system,sans-serif;color:#2b2523;background:#faf7f6">
  <main style="max-width:560px;margin:0 auto">
    <h1 style="font-size:20px;margin:0 0 12px">站点资源暂时不可用</h1>
    <p style="margin:0 0 8px">页面脚本或样式没有加载成功，通常是本地预览服务未启动，或站点产物尚未构建。</p>
    <p style="margin:0">请执行 <code>npm run build</code> 后刷新页面。</p>
  </main>
</body>
</html>`;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE_NAME) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isHtml = request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
  if (isHtml) {
    // 不回退到缓存：宁可明确报错，也不要给出一份加载不了资源的空白页。
    event.respondWith(
      fetch(request).catch(() => new Response(UNAVAILABLE_HTML, {
        status: 503,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })),
    );
    return;
  }

  // 静态资源：网络优先，成功后写入缓存；离线时用缓存兜底。
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      throw error;
    }
  })());
});
