// Apply a persisted theme before mounting components so their initial styles
// already use the correct token set. Persistence is optional.
try {
  const saved = localStorage.getItem('winery-theme');
  if (saved === 'editorial' || saved === 'dark-console') {
    document.documentElement.setAttribute('data-winery-theme', saved);
  }
} catch { /* The HTML default remains usable when storage is unavailable. */ }
