/* ==========================================================
 * util.js — tiện ích chung (random, định dạng tiền, ngày giờ…)
 * Tất cả module dùng chung namespace toàn cục window.AG
 * ========================================================== */
window.AG = window.AG || {};

AG.U = (() => {
  const START = Date.UTC(2026, 0, 1); // 01/01/2026 = ngày 0
  const DAY_MS = 86400000;
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const randf = (a, b) => Math.random() * (b - a) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const chance = (p) => Math.random() < p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pickN = (arr, n) => shuffle(arr).slice(0, n);

  const money = (n) => `${Math.round(n) < 0 ? '-' : ''}${Math.abs(Math.round(n)).toLocaleString('vi-VN')} ₫`;
  const moneyShort = (n) => {
    const s = n < 0 ? '-' : '';
    const v = Math.abs(n);
    if (v >= 1e9) return `${s}${(v / 1e9).toFixed(2).replace(/\.?0+$/, '')} tỷ`;
    if (v >= 1e6) return `${s}${(v / 1e6).toFixed(1).replace(/\.0$/, '')} tr`;
    if (v >= 1e3) return `${s}${Math.round(v / 1e3)}k`;
    return `${s}${Math.round(v)}đ`;
  };
  const esc = (str) => String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const dayToDate = (d) => new Date(START + d * DAY_MS);
  const dateToDay = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - START) / DAY_MS);
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (d) => { const t = dayToDate(d); return `${pad(t.getUTCDate())}/${pad(t.getUTCMonth() + 1)}/${t.getUTCFullYear()}`; };
  const fmtDateShort = (d) => { const t = dayToDate(d); return `${pad(t.getUTCDate())}/${pad(t.getUTCMonth() + 1)}`; };
  const weekday = (d) => WD[dayToDate(d).getUTCDay()];
  const fmtTime = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
  const ymd = (d) => { const t = dayToDate(d); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  const isLastDayOfMonth = (d) => ymd(d + 1).d === 1;

  /** "2 tháng 5 ngày" */
  const fmtDuration = (days) => {
    if (days <= 0) return '0 ngày';
    const y = Math.floor(days / 365);
    const m = Math.floor((days % 365) / 30);
    const dd = (days % 365) % 30;
    const parts = [];
    if (y) parts.push(`${y} năm`);
    if (m) parts.push(`${m} tháng`);
    if (dd || !parts.length) parts.push(`${dd} ngày`);
    return parts.join(' ');
  };

  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  return { START, rand, randf, pick, pickN, chance, clamp, uid, shuffle, money, moneyShort, esc,
    dayToDate, dateToDay, fmtDate, fmtDateShort, weekday, fmtTime, ymd, isLastDayOfMonth, fmtDuration, el, $, $$, pad };
})();

/* Event bus nhỏ để các màn hình lắng nghe thay đổi */
AG.bus = (() => {
  const map = {};
  return {
    on(evt, fn) { (map[evt] = map[evt] || []).push(fn); },
    emit(evt, data) { (map[evt] || []).forEach((fn) => fn(data)); },
  };
})();
