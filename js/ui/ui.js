/* ==========================================================
 * ui.js — modal, bottom sheet, toast, hộp xác nhận
 * ========================================================== */
AG.UI = (() => {
  const { el, esc } = AG.U;
  const stack = [];

  /**
   * Mở modal.
   * opts: { title, html, onMount(root, close), closable=true, variant: 'center'|'sheet'|'full', cls }
   */
  function modal(opts) {
    const root = document.getElementById('modal-root');
    const variant = opts.variant || 'center';
    const closable = opts.closable !== false;
    const wrap = el(`<div class="overlay overlay-${variant}">
      <div class="panel panel-${variant} ${opts.cls || ''}" role="dialog" aria-modal="true">
        ${opts.title != null ? `<div class="panel-head">
          <h3 class="panel-title">${opts.title}</h3>
          ${closable ? '<button class="icon-btn" data-close aria-label="Đóng">✕</button>' : ''}
        </div>` : ''}
        <div class="panel-body"></div>
      </div></div>`);
    const body = wrap.querySelector('.panel-body');
    if (typeof opts.html === 'string') body.innerHTML = opts.html;
    root.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      wrap.classList.remove('show');
      setTimeout(() => wrap.remove(), 220);
      const i = stack.indexOf(close); if (i >= 0) stack.splice(i, 1);
      opts.onClose && opts.onClose();
    };
    stack.push(close);
    if (closable) {
      wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
      wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
    }
    opts.onMount && opts.onMount(body, close, wrap);
    return close;
  }

  function closeAll() { stack.slice().forEach((c) => c()); }

  function toast(msg, kind = 'info') {
    const root = document.getElementById('toast-root');
    const t = el(`<div class="toast toast-${kind}">${msg}</div>`);
    root.appendChild(t);
    while (root.children.length > 3) root.firstElementChild.remove();
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  function confirm({ title, text, ok = 'Đồng ý', cancel = 'Thôi', danger = false }) {
    return new Promise((resolve) => {
      let done = false;
      const close = modal({
        title, cls: 'max-w-[340px]',
        html: `<p class="text-[15px] leading-relaxed mb-4">${text}</p>
          <div class="flex gap-2">
            <button class="btn btn-ghost flex-1" data-no>${esc(cancel)}</button>
            <button class="btn ${danger ? 'btn-peach' : 'btn-mint'} flex-1" data-yes>${esc(ok)}</button>
          </div>`,
        onMount(body) {
          body.querySelector('[data-yes]').onclick = () => { done = true; resolve(true); close(); };
          body.querySelector('[data-no]').onclick = () => { done = true; resolve(false); close(); };
        },
        onClose() { if (!done) resolve(false); },
      });
    });
  }

  /* ---------- các mảnh giao diện dùng lại ---------- */
  function statBar(key, val, opts = {}) {
    const D = AG.D;
    const warn = key === 'stamina' && val <= 20;
    return `<div class="stat-row ${warn ? 'warn' : ''}">
      <span class="stat-ico">${D.STAT_ICONS[key]}</span>
      <span class="stat-name">${D.STAT_NAMES[key]}</span>
      <div class="bar"><i style="width:${val}%;background:${warn ? '#F26B6B' : D.STAT_COLORS[key]}"></i></div>
      <b class="stat-val">${val}</b>${opts.extra || ''}
    </div>`;
  }

  function heartsHTML(v, max = 6) {
    const h = AG.Artist.hearts(v);
    let s = '';
    for (let i = 1; i <= max; i++) s += `<span class="heart ${i <= h ? 'on' : ''}">${i <= h ? '♥' : '♡'}</span>`;
    return `<span class="hearts" title="${AG.Artist.heartLabel(h)}">${s}</span>`;
  }

  function avatarBox(a, size = 'md', extra = '') {
    return `<div class="ava ava-${size} ${extra}">${AG.Avatar.forArtist(a)}</div>`;
  }

  return { modal, closeAll, toast, confirm, statBar, heartsHTML, avatarBox };
})();
