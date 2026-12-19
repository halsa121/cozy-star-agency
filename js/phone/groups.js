/* ==========================================================
 * groups.js — app Nhóm nhạc: lập nhóm nam/nữ 2–24 người, xem thành
 * viên & vai trò, Unit (≤ một nửa nhóm; nhóm 2–4 người không lập
 * Unit), fandom của nhóm, giải tán nhóm.
 * ========================================================== */
AG.GroupsUI = (() => {
  const { esc, $ } = AG.U;
  const D = AG.D, A = AG.Artist, G = () => AG.Groups;
  const S = () => AG.S.get();

  const roleChips = (g, aid) => G().rolesOf(g, aid).map((r) => `<span class="role-chip r-${r.split(' ')[0].toLowerCase()}">${esc(r)}</span>`).join('');

  function list(body, ctx) {
    const gs = G().list();
    body.innerHTML = `<button class="btn btn-peach w-full" id="g-new">＋ Lập nhóm mới</button>
      <div class="space-y-2 mt-2">${gs.map((g) => `<button class="co-card group-card w-full text-left" data-g="${g.id}">
        <div class="flex items-center justify-between"><b>${esc(g.name)}</b><span class="tag ${g.type === 'boy' ? 'tag-lav' : 'tag-pink'}">${G().typeName(g.type)} · ${g.members.length}</span></div>
        <div class="g-faces">${G().members(g).slice(0, 8).map((a) => `<div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div>`).join('')}${g.members.length > 8 ? `<span>+${g.members.length - 8}</span>` : ''}</div>
        <small class="block opacity-75">${g.debutDay != null ? `Đã ra mắt ${AG.U.fmtDate(g.debutDay)}` : 'Chưa ra mắt (phát hành sản phẩm đầu tay để ra mắt)'} · 👥 ${g.fans.toLocaleString('vi-VN')} fan${g.fandom ? ` · 🪄 ${esc(g.fandom.name)}` : ''}${g.units.length ? ` · ${g.units.length} Unit` : ''}</small>
      </button>`).join('') || '<div class="empty">Chưa có nhóm nhạc nào.</div>'}</div>`;
    $('#g-new', body).onclick = () => create(ctx);
    body.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => open(b.dataset.g, ctx)));
  }

  function create(ctx) {
    const st = S();
    let type = 'girl', sel = new Set(), name = '';
    AG.UI.modal({
      title: '👯 Lập nhóm nhạc', variant: 'sheet',
      html: `<label class="lbl">Tên nhóm</label><input class="input" id="gn" maxlength="24" placeholder="VD: Mây Hồng, Starlight…">
        <label class="lbl mt-2">Loại nhóm</label><div class="flex gap-2"><button class="chip-btn" data-type="girl">Nhóm nữ</button><button class="chip-btn" data-type="boy">Nhóm nam</button></div>
        <label class="lbl mt-2">Thành viên <small class="opacity-60 font-normal">(${D.GROUP_MIN}–${D.GROUP_MAX} người)</small></label>
        <div class="pick-row wrap" id="gm"></div>
        <div class="text-center text-[13px] mt-1" id="gcount"></div>
        <button class="btn btn-peach btn-xl w-full mt-3" id="gok">🎉 Lập nhóm</button>`,
      onMount(body, close) {
        const draw = () => {
          body.querySelectorAll('[data-type]').forEach((b) => b.classList.toggle('on', b.dataset.type === type));
          const g = type === 'boy' ? 'M' : 'F';
          const pool = st.artists.filter((a) => a.gender === g);
          sel = new Set([...sel].filter((id) => pool.some((a) => a.id === id)));
          $('#gm', body).innerHTML = pool.map((a) => {
            const other = G().of(a.id);
            return `<button class="pick-ava ${sel.has(a.id) ? 'on' : ''}" data-aid="${a.id}" ${other ? 'disabled' : ''}><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div><b>${esc(A.displayName(a))}</b><small>${other ? esc(other.name) : a.status === 'debuted' ? 'Nghệ sĩ' : 'Thực tập'}</small></button>`;
          }).join('') || `<div class="empty">Chưa có ${type === 'boy' ? 'nam' : 'nữ'} nào trong công ty.</div>`;
          $('#gcount', body).innerHTML = `Đã chọn <b>${sel.size}</b> người`;
        };
        body.querySelectorAll('[data-type]').forEach((b) => (b.onclick = () => { type = b.dataset.type; draw(); }));
        $('#gm', body).onclick = (e) => { const b = e.target.closest('[data-aid]'); if (!b || b.disabled) return; sel.has(b.dataset.aid) ? sel.delete(b.dataset.aid) : sel.add(b.dataset.aid); draw(); };
        $('#gn', body).oninput = (e) => { name = e.target.value; };
        $('#gok', body).onclick = () => {
          const aids = [...sel];
          const err = G().validate({ name, type, aids });
          if (err) return AG.UI.toast(err, 'warn');
          const g = G().create({ name, type, aids });
          AG.News.add({ tag: 'Nhóm nhạc', hot: 40 + aids.length, title: `${st.ceo.company} công bố đội hình ${G().typeName(type).toLowerCase()} ${g.name}`, body: `${aids.length} thành viên, vai trò đã được phân công.` });
          AG.S.save(); AG.bus.emit('changed');
          AG.UI.toast(`Nhóm ${esc(g.name)} ra đời! 👯`, 'ok');
          close(); ctx && ctx.rerender(); open(g.id, ctx);
        };
        draw();
      },
    });
  }

  /** Chi tiết nhóm: thành viên (bấm để xem hồ sơ), vai trò, Unit, fandom */
  function open(gid, ctx) {
    const g = G().get(gid); if (!g) return;
    AG.UI.modal({
      title: `👯 ${esc(g.name)}`, cls: 'profile-panel',
      html: '<div id="gd"></div>',
      onMount(body, close) {
        const draw = () => {
          if (!G().get(gid)) return close();
          const mgr = AG.Staff.managers().find((m) => m.gid === g.id);
          $('#gd', body).innerHTML = `
            <div class="flex gap-1.5 flex-wrap mb-2"><span class="tag ${g.type === 'boy' ? 'tag-lav' : 'tag-pink'}">${G().typeName(g.type)}</span><span class="tag tag-butter">${g.members.length} thành viên</span>
              <span class="tag tag-mint">${g.debutDay != null ? 'Đã ra mắt' : 'Chưa ra mắt'}</span>${mgr ? `<span class="tag tag-lav">👀 Quản lý: ${esc(mgr.name)}</span>` : ''}</div>
            <div class="sec-label">Thành viên <small class="opacity-60 font-normal">(chạm để xem hồ sơ)</small></div>
            <div class="member-grid">${G().members(g).map((a) => `<button class="member" data-prof="${a.id}"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div><b>${esc(A.displayName(a))}</b><div class="roles">${roleChips(g, a.id)}</div></button>`).join('')}</div>
            <div class="flex gap-2 mt-2"><button class="btn btn-sm btn-ghost flex-1" id="g-auto">🎲 Phân vai tự động</button><button class="btn btn-sm btn-lav flex-1" id="g-roles">✏️ Chỉnh vai trò</button></div>
            <div class="sec-label mt-3">Unit</div>
            ${G().canUnit(g) ? `${g.units.map((u) => `<div class="unit-row"><b>${esc(u.name)}</b><div class="g-faces">${u.members.map((id) => AG.S.artist(id)).filter(Boolean).map((a) => `<div class="ava ava-xxs">${AG.Avatar.forArtist(a)}</div>`).join('')}</div><button class="link-btn" data-unrm="${u.id}">Xóa</button></div>`).join('') || '<div class="empty">Chưa có Unit nào.</div>'}
              <button class="btn btn-sm btn-mint w-full mt-1" id="g-unit">＋ Lập Unit (tối đa ${G().unitMax(g)} người)</button>`
              : '<div class="empty">Nhóm 2, 3 hoặc 4 thành viên không thể lập Unit.</div>'}
            <div class="sec-label mt-3">Fan & Fandom</div>
            ${AG.Fandom.breakdownHTML(g)}<div class="mt-2">${AG.Fandom.cardHTML(g)}</div>
            <button class="btn btn-ghost w-full mt-3 danger-btn" id="g-disband">💔 Giải tán nhóm</button>`;
          body.querySelectorAll('[data-prof]').forEach((b) => (b.onclick = () => AG.Profile.open(b.dataset.prof)));
          $('#g-auto', body).onclick = () => { G().autoRoles(g); AG.S.save(); draw(); };
          $('#g-roles', body).onclick = () => editRoles(g, draw);
          const un = $('#g-unit', body); if (un) un.onclick = () => createUnit(g, draw);
          body.querySelectorAll('[data-unrm]').forEach((b) => (b.onclick = () => { G().removeUnit(g, b.dataset.unrm); AG.S.save(); draw(); }));
          AG.Fandom.bind(body, g, draw);
          $('#g-disband', body).onclick = async () => {
            if (!(await AG.UI.confirm({ title: 'Giải tán nhóm?', text: `Nhóm <b>${esc(g.name)}</b> sẽ tan rã. Các thành viên vẫn ở lại công ty với tư cách nghệ sĩ solo.`, ok: 'Giải tán', danger: true }))) return;
            G().disband(g); AG.S.save(); AG.bus.emit('changed');
            AG.UI.toast(`Nhóm ${esc(g.name)} đã giải tán 💔`);
            close(); ctx && ctx.rerender();
          };
        };
        draw();
      },
    });
  }

  function editRoles(g, redraw) {
    AG.UI.modal({
      title: '✏️ Vai trò trong nhóm', cls: 'max-w-[400px]',
      html: '<div id="er"></div><p class="text-[11px] opacity-60 mt-2">Visual và Center: mỗi nhóm một người.</p>',
      onMount(body) {
        const draw = () => {
          $('#er', body).innerHTML = G().members(g).map((a) => {
            const r = g.roles[a.id] || [];
            const sel = (cat) => `<select class="c-select" data-cat="${cat}" data-aid="${a.id}"><option value="">–</option>${D.ROLES[cat].map((x) => `<option ${r.includes(x) ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
            return `<div class="role-edit"><div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div><div class="flex-1 min-w-0"><b class="block truncate">${esc(A.displayName(a))}</b>
              <small>🎤${a.stats.vocals} 💃${a.stats.dance} ✨${a.stats.visuals}</small>
              <div class="flex flex-wrap gap-1 mt-1">${sel('vocal')}${sel('dance')}
              ${D.ROLES.extra.map((x) => `<button class="chip-btn chip-xs ${r.includes(x) ? 'on' : ''}" data-x="${x}" data-aid="${a.id}">${x}</button>`).join('')}</div></div></div>`;
          }).join('');
          body.querySelectorAll('select').forEach((s) => (s.onchange = () => { G().setRole(g, s.dataset.aid, s.dataset.cat, s.value); AG.S.save(); redraw(); }));
          body.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { G().setRole(g, b.dataset.aid, b.dataset.x); AG.S.save(); draw(); redraw(); }));
        };
        draw();
      },
    });
  }

  function createUnit(g, redraw) {
    const sel = new Set(); let name = '';
    AG.UI.modal({
      title: `＋ Unit của ${esc(g.name)}`, cls: 'max-w-[380px]',
      html: `<input class="input" id="un" maxlength="20" placeholder="Tên Unit">
        <p class="text-[12px] opacity-70 my-2">Chọn 2–${G().unitMax(g)} thành viên (tối đa một nửa nhóm).</p>
        <div class="pick-row wrap" id="um"></div>
        <button class="btn btn-peach w-full mt-3" id="uok">Lập Unit</button>`,
      onMount(body, close) {
        const draw = () => {
          $('#um', body).innerHTML = G().members(g).map((a) => `<button class="pick-ava ${sel.has(a.id) ? 'on' : ''}" data-aid="${a.id}"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div><b>${esc(A.displayName(a))}</b></button>`).join('');
        };
        $('#um', body).onclick = (e) => {
          const b = e.target.closest('[data-aid]'); if (!b) return;
          if (sel.has(b.dataset.aid)) sel.delete(b.dataset.aid);
          else if (sel.size >= G().unitMax(g)) return AG.UI.toast(`Unit tối đa ${G().unitMax(g)} người`, 'warn');
          else sel.add(b.dataset.aid);
          draw();
        };
        $('#un', body).oninput = (e) => { name = e.target.value; };
        $('#uok', body).onclick = () => {
          const r = G().createUnit(g, { name, aids: [...sel] });
          if (typeof r === 'string') return AG.UI.toast(r, 'warn');
          AG.S.save(); AG.UI.toast(`Unit ${esc(r.name)} ra đời ✨`, 'ok'); close(); redraw();
        };
        draw();
      },
    });
  }

  AG.Phone.register('groups', { title: 'Nhóm nhạc', render: list });
  return { open, create, roleChips };
})();
