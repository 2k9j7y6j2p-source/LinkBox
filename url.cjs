function resolveURL(raw) {
  const value = String(raw || '').trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) { try { const u = new URL(value); return u.hostname ? u.href : null; } catch { return null; } }
  if (/^(localhost|\d+\.\d+\.\d+\.\d+|\[::1\])(?::\d+)?(?:[/?#]|$)/i.test(value)) {try{return new URL('http://'+value).href;}catch{return null;}}
  if (/^[^\s/:]+\.[^\s/:]+(?::\d+)?(?:[/?#].*)?$/i.test(value)) { try { return new URL('https://'+value).href; } catch {return null;} }
  if (/^[a-z][a-z\d+.-]*:/i.test(value)) return null;
  return 'https://www.google.com/search?q='+encodeURIComponent(value);
}
function allowed(url) {try{return ['https:','http:'].includes(new URL(url).protocol);}catch{return false;}}
module.exports={resolveURL,allowed};
