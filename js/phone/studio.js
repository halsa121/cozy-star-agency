/* ==========================================================
 * studio.js — app Âm nhạc: sản xuất (Mini Album, EP, Full Album,
 * Collab, Feat, OST), biểu diễn trực tiếp, danh sách đã phát hành.
 * ========================================================== */
(() => {
  const { esc, money, moneyShort, fmtDate, fmtDateShort } = AG.U;
  const D = AG.D, A = AG.Artist, M = () => AG.Music;
  const S = () => AG.S.get();
  let tab = 'make';
  let p = { spec: null, type: 'mini', titles: 1, mvs: 1, sw: 'rookie', ar: 'basic', dir: 'indie', ext: '', name: '', pickMembers: null };
  let show = { spec: null, kind: 'lounge', day: null };

  /** Các lựa chọn người biểu diễn */
  function specOptions(allowMembers) {
    const st = S(), out = [];
    st.artists.filter((a) => a.status === 'debuted').forEach((a) => out.push({ spec: { type: 'solo', aid: a.id }, label: A.displayName(a), sub: 'Solo', ava: a }));
    st.groups.forEach((g) => {
      out.push({ spec: { type: 'group', gid: g.id }, label: g.name, sub: `Nhóm · ${g.members.length}`, ava: AG.S.artist(g.members[0]) });
      g.units.forEach((u) => out.push({ spec: { type: 'unit', gid: g.id, uid: u.id }, label: `${g.name} – ${u.name}`, sub: `Unit · ${u.members.length}`, ava: AG.S.artist(u.members[0]) }));
      if (allowMembers) out.push({ spec: { type: 'members', gid: g.id, aids: [] }, label: `${g.name}: chọn thành viên`, sub: 'OST', ava: AG.S.artist(g.members[0]) });
    });
    return out;
  }
  const same = (a, b) => a && b && a.type === b.type && a.aid === b.aid && a.gid === b.gid && a.uid === b.uid;
  function specPicker(cur, allowMembers) {
    const opts = specOptions(allowMembers);
    if (!opts.length) return '<div class="empty">Cần ít nhất một nghệ sĩ đã ra mắt hoặc một nhóm nhạc.</div>';
    return `<div class="chip-scroll">${opts.map((o, i) => `<button class="spec-opt ${same(o.spec, cur) ? 'on' : ''}" data-spec="${i}"><div class="ava ava-xs">${o.ava ? AG.Avatar.forArtist(o.ava) : ''}</div><b>${esc(o.label)}</b><small>${o.sub}</small></button>`).join('')}</div>`;
  }
  const bindSpec = (body, allowMembers, set) => {
    const opts = specOptions(allowMembers);
    body.querySelectorAll('[data-spec]').forEach((b) => (b.onclick = () => set(JSON.parse(JSON.stringify(opts[+b.dataset.spec].spec)))));
  };
  const tierCards = (list, cur, key, unit = '') => `<div class="tier-grid">${list.map((t) => `<button class="tier ${t.k === cur ? 'on' : ''}" data-${key}="${t.k}"><b>${esc(t.name)}</b><small>${t.cost ? moneyShort(t.cost) + unit : 'Tiết kiệm'}${t.q ? ` · +${t.q} chất lượng` : t.self ? ' · theo chỉ số' : ''}</small></button>`).join('')}</div>`;

  /* ---------------- Sản xuất ---------------- */
  function make(body, ctx) {
    const st = S();
    const R = D.RELEASES[p.type];
    if (p.spec && p.spec.type === 'members' && p.type !== 'ost') p.spec = null;
    p.titles = Math.min(p.titles, R.maxTitle);
    p.mvs = Math.min(p.mvs, p.titles);
    const pl = M().plan(p);
    const start = st.day + 1, end = start + pl.days - 1;
    const err = p.spec ? M().blockReason(p.spec, start, end) : 'Chọn người thể hiện';
    const prod = st.releases.filter((r) => r.status === 'prod');
    const g = p.spec && p.spec.type === 'members' ? AG.Groups.get(p.spec.gid) : null;
    body.innerHTML = `
      ${prod.length ? `<div class="sec-label">Đang sản xuất</div>${prod.map((r) => `<div class="prod-row"><span>💿</span><div class="flex-1 min-w-0"><b class="block truncate">${esc(M().specName(r.spec))} – ${D.RELEASES[r.type].name}${r.name ? ` “${esc(r.name)}”` : ''}</b>
        <div class="mini-bar"><i style="width:${Math.round(((st.day - r.start + 1) / (r.end - r.start + 1)) * 100)}%"></i></div><small>Phát hành ${fmtDate(r.end + 1)}${r.teased ? ' · đã đăng teaser' : ' · nhớ đăng teaser trên Phở bò!'}</small></div></div>`).join('')}` : ''}
      <div class="step-title"><span>1</span> Loại sản phẩm</div>
      <div class="flex flex-wrap gap-1.5">${Object.entries(D.RELEASES).map(([k, r]) => `<button class="chip-btn ${k === p.type ? 'on' : ''}" data-type="${k}">${r.name}<small> · ${r.tracks} bài</small></button>`).join('')}</div>
      <div class="step-title"><span>2</span> Người thể hiện</div>
      ${specPicker(p.spec, p.type === 'ost')}
      ${g ? `<div class="pick-row wrap mt-1">${AG.Groups.members(g).map((a) => `<button class="pick-ava ${p.spec.aids.includes(a.id) ? 'on' : ''}" data-mem="${a.id}"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div><b>${esc(A.displayName(a))}</b></button>`).join('')}</div>` : ''}
      ${R.ext ? `<label class="lbl mt-2">Kết hợp với</label><select class="input" id="mk-ext">${D.EXT_ARTISTS.map((x) => `<option ${x === p.ext ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>` : ''}
      ${R.drama ? `<label class="lbl mt-2">OST cho phim</label><select class="input" id="mk-ext">${D.DRAMAS.map((x) => `<option ${x === p.ext ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>` : ''}
      <label class="lbl mt-2">Tên sản phẩm</label><input class="input" id="mk-name" maxlength="30" placeholder="VD: Mùa hè rực rỡ" value="${esc(p.name)}">
      <div class="step-title"><span>3</span> Bài chủ đề & MV</div>
      <div class="flex items-center gap-2 flex-wrap"><span class="text-[13px]">Bài chủ đề:</span>${Array.from({ length: R.maxTitle }, (_, i) => `<button class="chip-btn ${p.titles === i + 1 ? 'on' : ''}" data-titles="${i + 1}">${i + 1}</button>`).join('')}
        <span class="text-[13px] ml-2">MV:</span>${Array.from({ length: p.titles + 1 }, (_, i) => `<button class="chip-btn ${p.mvs === i ? 'on' : ''}" data-mvs="${i}">${i}</button>`).join('')}</div>
      <div class="step-title"><span>4</span> Ê-kíp</div>
      <div class="lbl">Sáng tác (mỗi bài chủ đề)</div>${tierCards(D.SONGWRITERS, p.sw, 'sw', '/bài')}
      <div class="lbl mt-2">Phối khí</div>${tierCards(D.ARRANGERS, p.ar, 'ar')}
      ${p.mvs ? `<div class="lbl mt-2">Đạo diễn MV (mỗi MV)</div>${tierCards(D.DIRECTORS, p.dir, 'dir', '/MV')}` : ''}
      <div class="sp-summary mt-3"><div>💰 Chi phí: <b>${money(pl.cost)}</b></div><div>🗓️ Thu âm ${pl.days} ngày: ${fmtDateShort(start)} → ${fmtDateShort(end)}, phát hành tối ${fmtDateShort(end)}</div>
        ${err ? `<div class="text-[#C05050]">⚠️ ${esc(err)}</div>` : ''}</div>
      <button class="btn btn-peach btn-xl w-full mt-2" id="mk-ok" ${err ? 'disabled' : ''}>🎧 Bắt đầu sản xuất</button>`;
    const re = () => ctx.rerender();
    body.querySelectorAll('[data-type]').forEach((b) => (b.onclick = () => { p.type = b.dataset.type; p.ext = ''; const R2 = D.RELEASES[p.type]; if (R2.ext) p.ext = D.EXT_ARTISTS[0]; if (R2.drama) p.ext = D.DRAMAS[0]; re(); }));
    bindSpec(body, p.type === 'ost', (sp) => { p.spec = sp; re(); });
    body.querySelectorAll('[data-mem]').forEach((b) => (b.onclick = () => { const id = b.dataset.mem; p.spec.aids = p.spec.aids.includes(id) ? p.spec.aids.filter((x) => x !== id) : [...p.spec.aids, id]; re(); }));
    const ext = body.querySelector('#mk-ext'); if (ext) { if (!p.ext) p.ext = ext.value; ext.onchange = () => { p.ext = ext.value; }; }
    body.querySelector('#mk-name').oninput = (e) => { p.name = e.target.value; };
    body.querySelectorAll('[data-titles]').forEach((b) => (b.onclick = () => { p.titles = +b.dataset.titles; re(); }));
    body.querySelectorAll('[data-mvs]').forEach((b) => (b.onclick = () => { p.mvs = +b.dataset.mvs; re(); }));
    body.querySelectorAll('[data-sw]').forEach((b) => (b.onclick = () => { p.sw = b.dataset.sw; re(); }));
    body.querySelectorAll('[data-ar]').forEach((b) => (b.onclick = () => { p.ar = b.dataset.ar; re(); }));
    body.querySelectorAll('[data-dir]').forEach((b) => (b.onclick = () => { p.dir = b.dataset.dir; re(); }));
    body.querySelector('#mk-ok').onclick = () => {
      if (p.spec.type === 'members' && p.spec.aids.length < 1) return AG.UI.toast('Chọn thành viên hát OST', 'warn');
      const r = M().produce({ ...p, name: p.name.trim() });
      if (typeof r === 'string') return AG.UI.toast(r, 'warn');
      AG.S.save(); AG.bus.emit('changed');
      AG.UI.toast(`Bắt đầu thu âm ${D.RELEASES[r.type].name}! Phát hành ${fmtDate(r.end)} 💿`, 'ok');
      p.name = ''; re();
    };
  }

  /* ---------------- Biểu diễn ---------------- */
  function perform(body, ctx) {
    const st = S();
    if (show.day == null || show.day <= st.day) show.day = st.day + 1;
    const E = show.spec && M().entity(show.spec);
    const K = D.SHOWS[show.kind];
    const end = show.day + (K.days || 1) - 1;
    const err = !show.spec ? 'Chọn người biểu diễn' : E.fans < K.fans ? `Cần ít nhất ${K.fans.toLocaleString('vi-VN')} fan` : M().blockReason(show.spec, show.day, end);
    const planned = st.shows.filter((x) => x.status === 'plan');
    body.innerHTML = `
      ${planned.length ? `<div class="sec-label">Lịch diễn sắp tới</div>${planned.map((x) => `<div class="prod-row"><span>${D.SHOWS[x.kind].icon}</span><div class="flex-1 min-w-0"><b class="block truncate">${esc(D.SHOWS[x.kind].name)}</b><small>${esc(M().specName(x.spec))} · ${fmtDate(x.day)}</small></div></div>`).join('')}` : ''}
      <div class="step-title"><span>1</span> Người biểu diễn</div>${specPicker(show.spec, false)}
      ${E ? `<small class="block opacity-75 mt-1">👥 ${E.fans.toLocaleString('vi-VN')} fan · ${E.fanH.toLocaleString('vi-VN')} fan cứng · trung thành ${Math.round(E.loyalty)}</small>` : ''}
      <div class="step-title"><span>2</span> Loại sân khấu</div>
      <div class="space-y-1.5">${Object.entries(D.SHOWS).map(([k, x]) => {
        const lock = E && E.fans < x.fans;
        const est = E && x.cap ? Math.round(M().demand(E, x) * 100) : null;
        return `<button class="choice-btn ${k === show.kind ? 'on' : ''}" data-kind="${k}" ${lock ? 'disabled' : ''}><b>${x.icon} ${esc(x.name)}</b>
          <small>${x.cap ? `${x.cap.toLocaleString('vi-VN')} ghế · vé ${moneyShort(x.price)} · thuê địa điểm ${moneyShort(x.venue)}` : `Cát-xê từ ${moneyShort(x.fee)}`} · cần ${x.fans.toLocaleString('vi-VN')} fan${est != null ? ` · dự kiến lấp đầy ~${est}%` : ''}</small></button>`;
      }).join('')}</div>
      <div class="step-title"><span>3</span> Ngày diễn</div>
      <div class="flex gap-1.5 flex-wrap">${[1, 3, 7, 14].map((n) => `<button class="chip-btn ${show.day === st.day + n ? 'on' : ''}" data-d="${st.day + n}">${n === 1 ? 'Ngày mai' : `+${n} ngày`} (${fmtDateShort(st.day + n)})</button>`).join('')}</div>
      ${err ? `<div class="warn-box mt-2">⚠️ ${esc(err)}</div>` : ''}
      <button class="btn btn-peach btn-xl w-full mt-3" id="sh-ok" ${err ? 'disabled' : ''}>🎤 Chốt lịch diễn${K.venue ? ` (${moneyShort(K.venue)})` : ''}</button>`;
    const re = () => ctx.rerender();
    bindSpec(body, false, (sp) => { show.spec = sp; re(); });
    body.querySelectorAll('[data-kind]').forEach((b) => (b.onclick = () => { show.kind = b.dataset.kind; re(); }));
    body.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { show.day = +b.dataset.d; re(); }));
    body.querySelector('#sh-ok').onclick = () => {
      const r = M().bookShow(show.spec, show.kind, show.day);
      if (typeof r === 'string') return AG.UI.toast(r, 'warn');
      AG.S.save(); AG.bus.emit('changed');
      AG.UI.toast(`Đã chốt ${esc(K.name)} ngày ${fmtDate(show.day)} 🎤`, 'ok'); re();
    };
  }

  /* ---------------- Đã phát hành ---------------- */
  function history(body) {
    const st = S();
    const rs = st.releases.filter((r) => r.status === 'out');
    const ss = st.shows.filter((x) => x.status === 'done');
    body.innerHTML = `<div class="sec-label">Đĩa nhạc</div>${rs.map((r) => `<div class="prod-row"><span>💿</span><div class="flex-1 min-w-0"><b class="block truncate">${esc(M().specName(r.spec))} – ${D.RELEASES[r.type].name}${r.name ? ` “${esc(r.name)}”` : ''}</b>
        <small>${fmtDate(r.result.day)} · chất lượng ${r.result.quality} · #${r.result.rank} BXH · ${r.result.albums.toLocaleString('vi-VN')} bản · ${moneyShort(r.result.gross)}</small></div></div>`).join('') || '<div class="empty">Chưa phát hành sản phẩm nào.</div>'}
      <div class="sec-label mt-2">Sân khấu</div>${ss.map((x) => `<div class="prod-row"><span>${D.SHOWS[x.kind].icon}</span><div class="flex-1 min-w-0"><b class="block truncate">${esc(D.SHOWS[x.kind].name)} – ${esc(M().specName(x.spec))}</b>
        <small>${fmtDate(x.day)}${x.result.cap ? ` · ${x.result.sold}/${x.result.cap} vé` : ''} · ${moneyShort(x.result.revenue)}</small></div></div>`).join('') || '<div class="empty">Chưa có buổi diễn nào.</div>'}`;
  }

  AG.Phone.register('studio', {
    title: 'Âm nhạc',
    render(body, ctx) {
      body.innerHTML = `<div class="tabs tabs-sm"><button data-t="make">Sản xuất</button><button data-t="show">Biểu diễn</button><button data-t="hist">Đã phát hành</button></div><div id="st-body" class="mt-2"></div>`;
      body.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; ctx.rerender(); }; });
      const sb = body.querySelector('#st-body');
      (tab === 'make' ? make : tab === 'show' ? perform : history)(sb, ctx);
    },
  });
})();
