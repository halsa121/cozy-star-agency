/* ==========================================================
 * company.js — app [Tên công ty]: đội hình, so sánh chỉ số, thông tin công ty
 * settings — app Cài đặt (lưu / chơi lại)
 * ========================================================== */
(() => {
  const { esc, money } = AG.U;
  const D = AG.D, A = AG.Artist;
  let tab = 'roster';

  function render(body, ctx) {
    const st = AG.S.get();
    body.innerHTML = `
      <div class="tabs tabs-sm">
        <button data-t="roster">Đội hình</button><button data-t="compare">So sánh</button><button data-t="info">Công ty</button>
      </div><div id="co-body"></div>`;
    const draw = () => {
      body.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
      const cb = body.querySelector('#co-body');
      cb.innerHTML = tab === 'roster' ? roster(st) : tab === 'compare' ? compare(st) : info(st);
      cb.querySelectorAll('[data-prof]').forEach((b) => (b.onclick = () => AG.Profile.open(b.dataset.prof)));
      const up = cb.querySelector('#lock-up'); if (up) up.onclick = () => AG.Phone.openApp('estate');
      cb.querySelectorAll('[data-debut]').forEach((b) => (b.onclick = () => {
        const a = AG.S.artist(b.dataset.debut);
        const why = AG.Contract.canDebut(a);
        if (why) return AG.UI.toast(why, 'warn');
        AG.Contract.open(a, { onDone: () => ctx.rerender() });
      }));
    };
    body.querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } });
    draw();
  }

  function roster(st) {
    if (!st.artists.length) return '<div class="empty">Chưa có nghệ sĩ nào.</div>';
    return `<div class="space-y-2 mt-2">${st.artists.map((a) => {
      const term = A.termLine(a);
      const why = a.status === 'trainee' ? AG.Contract.canDebut(a) : null;
      const top = ['vocals', 'dance', 'acting', 'improv', 'visuals'].sort((x, y) => a.stats[y] - a.stats[x]).slice(0, 3);
      return `<div class="co-card">
        <div class="flex gap-2.5 items-center">
          <div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1"><b class="truncate">${esc(A.displayName(a))}</b>${AG.Office.statusTag(a)}</div>
            <small class="opacity-75 block">${A.age(a)} tuổi · ${a.flag} · ${term.label}: ${term.value}</small>
            <small class="block">${top.map((k) => `${D.STAT_ICONS[k]}${a.stats[k]}`).join('  ')} · 👥 ${a.fans.toLocaleString('vi-VN')}</small>
          </div>
        </div>
        <div class="flex gap-2 mt-2">
          <button class="btn btn-sm btn-ghost flex-1" data-prof="${a.id}">📋 Hồ sơ</button>
          ${a.status === 'trainee' ? `<button class="btn btn-sm ${why ? 'btn-ghost opacity-60' : 'btn-peach'} flex-1" data-debut="${a.id}">🎤 Ra mắt</button>` : ''}
        </div>
        ${a.status === 'trainee' && why ? `<small class="block text-center opacity-60 mt-1">${why}</small>` : ''}
      </div>`;
    }).join('')}</div>`;
  }

  function compare(st) {
    if (!st.artists.length) return '<div class="empty">Chưa có nghệ sĩ nào.</div>';
    const keys = [...D.STAT_KEYS];
    const best = (k, f) => Math.max(...st.artists.map(f));
    const cell = (v, b) => `<td class="${v === b && st.artists.length > 1 ? 'best' : ''}">${v.toLocaleString('vi-VN')}</td>`;
    return `<div class="cmp-wrap mt-2"><table class="cmp">
      <thead><tr><th></th>${st.artists.map((a) => `<th><div class="ava ava-xxs mx-auto">${AG.Avatar.forArtist(a)}</div><small>${esc(A.displayName(a))}</small></th>`).join('')}</tr></thead>
      <tbody>
        ${keys.map((k) => { const b = best(k, (a) => a.stats[k]); return `<tr><td class="lbl">${D.STAT_ICONS[k]} ${D.STAT_NAMES[k]}</td>${st.artists.map((a) => cell(a.stats[k], b)).join('')}</tr>`; }).join('')}
        <tr><td class="lbl">🌟 Danh tiếng</td>${st.artists.map((a) => cell(a.rep, best('r', (x) => x.rep))).join('')}</tr>
        <tr><td class="lbl">👥 Fan</td>${st.artists.map((a) => cell(a.fans, best('f', (x) => x.fans))).join('')}</tr>
        <tr><td class="lbl">💖 Thân thiết</td>${st.artists.map((a) => `<td>${A.hearts(a.closeness)}♥</td>`).join('')}</tr>
      </tbody></table></div>
      <p class="text-[11px] opacity-60 mt-1">Ô được tô màu là chỉ số cao nhất công ty.</p>`;
  }

  function info(st) {
    const salaries = st.artists.filter((a) => a.status === 'debuted').reduce((s, a) => s + a.contract.salary, 0);
    const staff = st.staff.reduce((s, p) => s + p.salary, 0);
    const allow = st.artists.length * D.ECON.allowance;
    const interest = Math.round(st.bank.loan * D.ECON.loanRate);
    const dorm = AG.Dorm.info().cost;
    const rent = st.office.owned ? 0 : st.office.rent;
    const total = rent + salaries + staff + allow + interest + dorm;
    const row = (k, v) => `<div class="ledger-row"><span>${k}</span><b>${v}</b></div>`;
    return `<div class="co-card mt-2">
        <div class="text-center"><div class="text-3xl">${st.office.level > 1 ? '🏢' : '🏚️'}</div><b>Cấp ${st.office.level} – ${esc(st.office.name)}</b>${st.office.owned ? ' <span class="tag tag-mint">Sở hữu</span>' : ''}
        <div class="text-[12px] opacity-70">Sức chứa ${st.artists.length}/${st.office.cap} nghệ sĩ</div></div>
        <button class="btn btn-sm btn-butter w-full mt-2" id="lock-up">🔑 Mở app Bất động sản</button>
      </div>
      <div class="co-card mt-2">
        ${row('Giám đốc', esc(AG.S.ceoFull()))}
        ${row('Ngày thành lập', '01/01/2026')}
        ${st.staff.map((p) => row(`${p.role}`, esc(p.name))).join('')}
      </div>
      <div class="co-card mt-2"><div class="sec-label">Chi phí cố định mỗi tháng (dự kiến)</div>
        ${row('Tiền thuê trụ sở', st.office.owned ? 'Đã mua đứt' : money(rent))}
        ${dorm ? row('Ký túc xá', money(dorm)) : ''}
        ${row('Lương nhân viên', money(staff))}
        ${row('Lương nghệ sĩ', money(salaries))}
        ${row(`Sinh hoạt phí (${st.artists.length} × 1,5tr)`, money(allow))}
        ${interest ? row('Lãi vay', money(interest)) : ''}
        <div class="ledger-row font-bold"><span>Tổng</span><b class="neg">${money(total)}</b></div>
      </div>`;
  }

  AG.Phone.register('company', { title: () => AG.S.get().ceo.company, render });

  /* ---------------- Cài đặt ---------------- */
  AG.Phone.register('settings', {
    title: 'Cài đặt',
    render(body) {
      const st = AG.S.get();
      body.innerHTML = `
        <div class="co-card">
          ${[['CEO', esc(AG.S.ceoFull())], ['Công ty', esc(st.ceo.company)], ['Ngày trong game', AG.U.fmtDate(st.day)]].map(([k, v]) => `<div class="ledger-row"><span>${k}</span><b>${v}</b></div>`).join('')}
        </div>
        <button class="btn btn-mint w-full mt-3" id="s-save">💾 Lưu ngay</button>
        <button class="btn btn-ghost w-full mt-2" id="s-reset">🔄 Chơi lại từ đầu</button>
        <p class="text-[11px] opacity-60 mt-3 text-center">Game tự lưu mỗi 10 giây, mỗi khi qua ngày và khi đóng trang.</p>`;
      body.querySelector('#s-save').onclick = () => { AG.S.save(); AG.UI.toast('Đã lưu tiến trình 💾', 'ok'); };
      body.querySelector('#s-reset').onclick = async () => {
        const ok = await AG.UI.confirm({ title: 'Chơi lại?', text: 'Toàn bộ tiến trình hiện tại sẽ bị xóa vĩnh viễn.', ok: 'Xóa & chơi lại', danger: true });
        if (!ok) return;
        AG.S.reset(); location.reload();
      };
    },
  });
})();
