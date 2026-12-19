// site/panel/common.js — yönetim ve danışman panelleri ortak yardımcılar
(() => {
  // Yerel testte ?pb=http://127.0.0.1:8091 verilebilir; canlıda aynı alan adındaki /pb vekili kullanılır
  const q = new URLSearchParams(location.search).get('pb');
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  window.PB_URL = local && q ? q : '/pb';
  window.pb = new PocketBase(window.PB_URL);
  pb.autoCancellation(false);

  window.$ = (s, r = document) => r.querySelector(s);
  window.el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => e.append(k instanceof Node ? k : document.createTextNode(k == null ? '' : String(k))));
    return e;
  };
  window.fmtDate = s => s ? new Date(String(s).replace(' ', 'T')).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }) : '';
  window.errText = e => (e && e.response && e.response.message) || (e && e.message) || String(e);
  // PocketBase filtre değerlerini güvenli kaçırır
  window.pbStr = v => '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  window.pill = (v) => el('span', { class: 'pill st-' + (v || '') }, v || '—');
  // SVG simge (Lucide sprite) ve başlıklardaki emojiyi ayıklama
  window.ico = n => { const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '/assets/icons.svg#i-' + n); s.appendChild(u); return s; };
  window.noEmoji = t => String(t).replace(/^(?:[\p{Extended_Pictographic}\uFE0F\u200D]+\s*)+/u, '');
  window.SURAH_LINK = (s, a) => `/simulasyon/?s=${encodeURIComponent(s)}&a=${encodeURIComponent(a || 1)}`;
  window.toCSV = (rows, cols) => {
    const q = v => '"' + String(v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : v)).replace(/"/g, '""') + '"';
    return [cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\n');
  };
  window.download = (name, text, type = 'text/csv') => {
    const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + text], { type })), download: name }); document.body.appendChild(a); a.click(); a.remove();
  };
  // tema: sistem / açık / koyu
  const th = localStorage.getItem('hafiz:theme'); if (th === 'light' || th === 'dark') document.documentElement.dataset.theme = th;
})();
