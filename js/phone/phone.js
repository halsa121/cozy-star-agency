/* ==========================================================
 * phone.js — khung điện thoại thông minh + màn hình chính
 * ========================================================== */
AG.Phone = (() => {
  const { esc, fmtTime, $ } = AG.U;
  const D = AG.D;
  const S = () => AG.S.get();
  let wrap = null, screen = null, current = null;

  const APPS = {}; // đăng ký app: AG.Phone.register(key, { title, render(container) })
  function register(key, app) { APPS[key] = app; }

  function statusBar() {
    const st = S();
    return `<div class="ph-status">
      <b>${fmtTime(st.minute)}</b>
      <div class="ph-notch"></div>
      <div class="flex items-center gap-1.5">
        <svg width="16" height="11" viewBox="0 0 16 11"><rect x="0" y="7" width="3" height="4" rx="1" fill="currentColor"/><rect x="4.3" y="5" width="3" height="6" rx="1" fill="currentColor"/><rect x="8.6" y="2.5" width="3" height="8.5" rx="1" fill="currentColor"/><rect x="13" y="0" width="3" height="11" rx="1" fill="currentColor"/></svg>
        <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 10.5 L5.3 8.2 a3.2 3.2 0 0 1 4.4 0 Z M2.9 5.9 a6.6 6.6 0 0 1 9.2 0 L10.7 7.3 a4.7 4.7 0 0 0 -6.4 0 Z M0.5 3.5 a10 10 0 0 1 14 0 L13.1 4.9 a8 8 0 0 0 -11.2 0 Z" fill="currentColor"/></svg>
        <span class="ph-batt"><i style="width:${Math.max(15, 100 - Math.round(((st.minute - D.DAY_START) / (D.DAY_END - D.DAY_START)) * 70))}%"></i></span>
      </div></div>`;
  }

  function open(appKey) {
    if (wrap) return;
    const st = S();
    st._speedBeforePhone = st.speed;
    wrap = AG.U.el(`<div class="phone-overlay">
      <div class="phone">
        <div class="phone-btn-side"></div>
        <div class="phone-screen">
          <div id="ph-status"></div>
          <div class="ph-content" id="ph-content"></div>
          <button class="ph-home" id="ph-home" aria-label="Về màn hình chính"><i></i></button>
        </div>
      </div>
      <button class="phone-close" id="ph-close">✕ Cất điện thoại</button>
    </div>`);
    document.getElementById('modal-root').appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));
    screen = $('#ph-content', wrap);
    $('#ph-home', wrap).onclick = () => (current ? home() : close());
    $('#ph-close', wrap).onclick = close;
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    updateStatus();
    appKey ? openApp(appKey) : home();
  }

  function close() {
    if (!wrap) return;
    const w = wrap; wrap = null; current = null;
    w.classList.remove('show');
    setTimeout(() => w.remove(), 250);
    AG.bus.emit('changed');
  }

  function updateStatus() { if (wrap) $('#ph-status', wrap).innerHTML = statusBar(); }

  function home() {
    current = null;
    const st = S();
    const t = AG.U.ymd(st.day);
    screen.className = 'ph-content ph-home-screen';
    screen.innerHTML = `
      <div class="ph-clock"><div class="pixel-num ph-time">${fmtTime(st.minute)}</div>
        <div class="text-[13px] font-semibold opacity-80 mt-1">${AG.U.weekday(st.day) === 'CN' ? 'Chủ nhật' : 'Thứ ' + (+AG.U.weekday(st.day).slice(1))}, ${t.d} tháng ${t.m}, ${t.y}</div></div>
      <div class="ph-widget">
        <div class="text-[11px] font-bold opacity-70">${esc(st.ceo.company)}</div>
        <div class="flex justify-between items-end"><b class="text-[17px]">${AG.U.money(st.money)}</b><span class="text-[11px] opacity-70">${st.artists.length} nghệ sĩ</span></div>
      </div>
      <div class="ph-apps">${D.APPS.map((ap) => `
        <button class="ph-app ${ap.locked ? 'locked' : ''}" data-app="${ap.key}">
          <span class="ph-icon" style="${ap.bg ? `background:${ap.bg}` : ''}">${ap.icon}${ap.locked ? '<em>🔒</em>' : ''}${badge(ap.key)}</span>
          <small>${esc(ap.key === 'company' ? st.ceo.company : ap.name)}</small></button>`).join('')}</div>`;
    screen.querySelectorAll('[data-app]').forEach((b) => (b.onclick = () => {
      const ap = D.APPS.find((x) => x.key === b.dataset.app);
      if (ap.locked) return AG.UI.toast(`“${ap.name}” sẽ có ở phiên bản sau, đợi chút nha ✨`);
      openApp(ap.key);
    }));
  }

  /** Chấm đỏ nhắc việc trên icon app */
  function badge(key) {
    const st = S();
    let n = 0;
    if (key === 'social') n = st.artists.filter((a) => a.status === 'trainee' && !a.publicized).length ? 1 : 0;
    if (key === 'press') n = st.press[0] && st.press[0].day === st.day ? 1 : 0;
    return n ? '<i class="ph-badge"></i>' : '';
  }

  function openApp(key, keepScroll) {
    const app = APPS[key]; if (!app) return;
    const prevScroll = keepScroll && screen.querySelector('#ph-app-body') ? screen.querySelector('#ph-app-body').scrollTop : 0;
    current = key;
    const title = typeof app.title === 'function' ? app.title() : app.title;
    screen.className = `ph-content ph-app-screen app-${key}`;
    screen.innerHTML = `<div class="ph-appbar"><button class="ph-back" id="ph-back">‹</button><b>${esc(title)}</b><span class="w-8"></span></div>
      <div class="ph-app-body" id="ph-app-body"></div>`;
    $('#ph-back', screen).onclick = home;
    app.render($('#ph-app-body', screen), { rerender: () => { if (current === key) openApp(key, true); }, close });
    if (prevScroll) $('#ph-app-body', screen).scrollTop = prevScroll;
  }

  const isOpen = () => !!wrap;
  AG.bus.on('tick', updateStatus);

  return { open, close, register, openApp, home, isOpen };
})();
