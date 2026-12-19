/* ==========================================================
 * profile.js — hồ sơ nghệ sĩ: Thông tin / Nhật ký / Quan hệ
 * Dùng lại cho màn chọn ứng viên (mode 'candidate').
 * ========================================================== */
AG.Profile = (() => {
  const { esc, fmtDate, $ } = AG.U;
  const D = AG.D, A = AG.Artist;

  function infoHTML(a, { candidate = false } = {}) {
    const age = candidate ? A.age(a, 0) : A.age(a);
    const dob = `${String(a.dob.d).padStart(2, '0')}/${String(a.dob.m).padStart(2, '0')}/${a.dob.y}`;
    const term = candidate ? { label: 'Thời gian thực tập', value: 'Chưa gia nhập' } : A.termLine(a);
    const row = (k, v) => `<div class="info-row"><span>${k}</span><b>${v}</b></div>`;
    const talents = a.talents.length
      ? a.talents.map((t) => `<span class="chip chip-talent" title="${esc(D.TALENTS[t].desc)}">${D.TALENTS[t].icon} ${D.TALENTS[t].name}</span>`).join('')
      : '<span class="text-[13px] opacity-60">Chưa bộc lộ tài năng đặc biệt</span>';
    return `
      <div class="info-card">
        ${row('Tên thật', esc(a.realName))}
        ${row('Nghệ danh', `<span id="stage-name">${a.stageName ? esc(a.stageName) : '<i class="opacity-50 font-normal">Chưa đặt</i>'}</span>${candidate ? '' : ' <button class="link-btn" id="edit-stage">✏️</button>'}`)}
        <div class="grid grid-cols-2 gap-x-3">
          ${row('Tuổi', `${age} tuổi`)}${row('Giới tính', a.gender === 'F' ? 'Nữ' : 'Nam')}
          ${row('Ngày sinh', dob)}${row('Quốc tịch', `${a.flag} ${esc(a.nationality)}`)}
          ${row('Chiều cao', `${a.height} cm`)}${row('Cân nặng', `${a.weight.toFixed(1)} kg`)}
        </div>
        ${row('Quê quán', esc(a.hometown))}
      </div>
      <div class="info-card">
        ${row('Tính cách', a.traits.map(esc).join(', '))}
        <div class="info-row"><span>Sở thích</span><b>💗 ${a.likes.map(esc).join(', ')} <span class="opacity-40 mx-1">|</span> 💔 ${a.dislikes.map(esc).join(', ')}</b></div>
        ${row('MBTI', `<span class="chip chip-lav">${a.mbti}</span>`)}
        ${row(term.label, term.value)}
        ${row('Ngôn ngữ', a.languages.map(esc).join(', '))}
      </div>
      ${candidate ? '' : workHTML(a)}
      <div class="info-card">
        <div class="text-[12px] font-bold opacity-70 mb-1.5">TÀI NĂNG</div>
        <div class="flex flex-wrap gap-1.5">${talents}</div>
        ${a.titles.length ? `<div class="flex flex-wrap gap-1.5 mt-2">${a.titles.map((t) => `<span class="chip chip-gold">🏆 ${esc(t)}</span>`).join('')}</div>` : ''}
      </div>
      <div class="info-card">
        <div class="flex gap-2 mb-2">
          <div class="mini-stat"><small>Danh tiếng</small><b>${a.rep}<span class="opacity-50 text-[11px]">/100</span></b></div>
          <div class="mini-stat"><small>Người hâm mộ</small><b>${a.fans.toLocaleString('vi-VN')}</b></div>
        </div>
        ${D.STAT_KEYS.map((k) => AG.UI.statBar(k, a.stats[k])).join('')}
        ${candidate ? '' : `<div class="stat-row"><span class="stat-ico">😊</span><span class="stat-name">Tâm trạng</span><div class="bar"><i style="width:${a.mood}%;background:#FFB677"></i></div><b class="stat-val">${a.mood}</b></div>`}
        ${!candidate && a.stats.stamina <= 20 && !A.isHosp(a) ? '<div class="warn-box mt-2">⚠️ Thể lực quá thấp! Dưới 5 sẽ phải nhập viện 30 ngày.</div>' : ''}
        ${!candidate && A.isHosp(a) ? `<div class="warn-box mt-2">🚑 Đang nằm viện tới ${fmtDate(a.hospitalUntil)}.</div>` : ''}
      </div>
      ${candidate || (a.status !== 'debuted' && !a.publicized) ? '' : `<div class="info-card"><div class="text-[12px] font-bold opacity-70 mb-1.5">FAN & FANDOM</div>
        ${AG.Fandom.breakdownHTML(a)}<div class="mt-2">${AG.Fandom.cardHTML(a)}</div>
        ${AG.Groups.of(a.id) && AG.Groups.of(a.id).fandom ? `<small class="block mt-1 opacity-75">Cũng thuộc fandom nhóm: 🪄 ${esc(AG.Groups.of(a.id).fandom.name)}</small>` : ''}</div>`}
      ${!candidate && a.status === 'trainee' && !a.publicized ? '<div class="info-card text-[13px]">🔒 Chưa công khai. Đăng bài <b>Công khai thực tập sinh</b> trên app <b>Phở bò</b> để bạn ấy bắt đầu có fan.</div>' : ''}`;
  }

  /** Nhóm / Unit / vai trò / quản lý / phòng ký túc xá */
  function workHTML(a) {
    const row = (k, v) => `<div class="info-row"><span>${k}</span><b>${v}</b></div>`;
    const g = AG.Groups.of(a.id);
    const units = AG.Groups.unitsOf(a.id);
    const mgr = AG.Staff.managerOf(a);
    const room = AG.Dorm.roomOf(a.id);
    const films = AG.Acting.activeFilms(a.id);
    return `<div class="info-card">
      ${row('Nhóm nhạc', g ? `<button class="link-btn" data-group="${g.id}">👯 ${esc(g.name)}</button>` : '<span class="opacity-60 font-normal">Solo</span>')}
      ${g ? row('Unit', units.length ? units.map((u) => esc(u.name)).join(', ') : '<span class="opacity-60 font-normal">Không</span>') : ''}
      ${g ? `<div class="info-row"><span>Vai trò</span><b class="flex flex-wrap gap-1 justify-end">${AG.GroupsUI.roleChips(g, a.id) || '–'}</b></div>` : ''}
      ${row('Quản lý', mgr ? `💼 ${esc(mgr.name)}` : '<span class="opacity-60 font-normal">Chưa có</span>')}
      ${row('Ký túc xá', room >= 0 ? `🛏️ Phòng ${room + 1}` : '<span class="opacity-60 font-normal">Chưa xếp phòng</span>')}
      ${films.length ? row('Đang quay', films.map((f) => `“${esc(f.title)}”`).join(', ')) : ''}
    </div>`;
  }

  function diaryHTML(a) {
    if (!a.diary.length) return '<div class="empty">Nhật ký còn trống trơn~</div>';
    let lastDay = null;
    return `<div class="diary">${a.diary.map((e) => {
      const head = e.day !== lastDay ? `<div class="diary-date">${AG.U.weekday(e.day)}, ${fmtDate(e.day)}</div>` : '';
      lastDay = e.day;
      return `${head}<div class="diary-item">${esc(e.text)}</div>`;
    }).join('')}</div>`;
  }

  function relHTML(a) {
    const st = AG.S.get();
    const others = st.artists.filter((o) => o.id !== a.id);
    const item = (avatar, name, v, sub) => `<div class="rel-item">
      <div class="ava ava-xs">${avatar}</div>
      <div class="flex-1 min-w-0"><b class="block truncate">${name}</b><small class="opacity-70">${sub}</small></div>
      <div class="text-right">${AG.UI.heartsHTML(v)}<div class="text-[11px] opacity-70">${A.heartLabel(A.hearts(v))}</div></div></div>`;
    return `<div class="space-y-2">
      ${item('<div class="ceo-ava">👑</div>', `${esc(AG.S.ceoFirst())} (CEO)`, a.closeness, 'Sếp của mình')}
      ${others.map((o) => item(AG.Avatar.forArtist(o), esc(A.displayName(o)), A.getRel(a.id, o.id), o.status === 'debuted' ? 'Nghệ sĩ' : 'Thực tập sinh')).join('')}
      ${others.length ? '' : '<div class="empty">Chưa có đồng nghiệp nào khác.</div>'}
      <p class="text-[12px] opacity-60 px-1">1 ♥ Người quen · 2–3 ♥ Hơi thân · 4–5 ♥ Thân thiết · 6 ♥ Tri kỷ (tình thân, không phải tình yêu)</p>
    </div>`;
  }

  function headerHTML(a, candidate) {
    return `<div class="profile-head">
      <div class="ava-frame">${AG.Avatar.forArtist(a)}</div>
      <div class="flex-1 min-w-0">
        <div class="speech">${esc(candidate ? candidateLine(a) : A.speak(a))}</div>
        ${candidate ? '' : `<div class="flex items-center justify-between mt-2">
          <div><div class="text-[11px] opacity-70">Thân thiết với CEO</div>${AG.UI.heartsHTML(a.closeness)}</div>
          <button class="btn btn-sm btn-mint" id="btn-talk">💬 Trò chuyện</button></div>`}
      </div></div>`;
  }

  function candidateLine(a) {
    return AG.U.pick([`Em chào anh chị ạ! Em là ${a.realName}, mong được chọn ạ!`, `Em thích ${a.likes[0].toLowerCase()} lắm, và còn thích sân khấu hơn nữa!`, `Em tuy ${a.traits[0].toLowerCase()} nhưng em sẽ cố gắng hết mình!`]);
  }

  /** Mở hồ sơ nghệ sĩ trong công ty */
  function open(aid) {
    const a = AG.S.artist(aid); if (!a) return;
    let tab = 'info';
    AG.UI.modal({
      title: `${esc(A.displayName(a))} ${AG.Office.statusTag(a).replace('class="tag', 'class="align-middle tag')}`,
      cls: 'profile-panel',
      html: `<div id="p-head"></div>
        <div class="tabs"><button data-tab="info" class="on">Thông tin</button><button data-tab="diary">Nhật ký</button><button data-tab="rel">Quan hệ</button></div>
        <div id="p-body"></div>`,
      onMount(body) {
        const draw = () => {
          $('#p-head', body).innerHTML = headerHTML(a, false);
          const pb = $('#p-body', body);
          pb.innerHTML = tab === 'info' ? infoHTML(a) : tab === 'diary' ? diaryHTML(a) : relHTML(a);
          AG.Fandom.bind(pb, a, draw);
          pb.querySelectorAll('[data-group]').forEach((b) => (b.onclick = () => AG.GroupsUI.open(b.dataset.group)));
          body.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
          const talk = $('#btn-talk', body);
          if (talk) {
            const st = AG.S.get();
            if (a.talkedDay === st.day) talk.disabled = true;
            talk.onclick = () => {
              if (a.talkedDay === st.day) return;
              a.talkedDay = st.day;
              const g = AG.U.rand(2, 5) + (a.talents.includes('silver') ? 1 : 0);
              A.addCloseness(a, g);
              if (g >= 5) A.diary(a, `☕ Được ${AG.S.ceoFirst()} rủ tâm sự, vui cả ngày.`);
              $('.speech', body).textContent = A.talkReply(a);
              talk.disabled = true;
              const hearts = body.querySelector('.profile-head .hearts');
              if (hearts) hearts.outerHTML = AG.UI.heartsHTML(a.closeness);
              AG.S.save(); AG.bus.emit('changed');
            };
          }
          const edit = $('#edit-stage', body);
          if (edit) edit.onclick = () => editStageName(a, draw);
        };
        body.querySelector('.tabs').addEventListener('click', (e) => {
          const b = e.target.closest('[data-tab]'); if (!b) return;
          tab = b.dataset.tab; draw();
        });
        draw();
      },
    });
  }

  function editStageName(a, redraw) {
    AG.UI.modal({
      title: '✏️ Đặt nghệ danh',
      cls: 'max-w-[340px]',
      html: `<p class="text-[13px] opacity-75 mb-2">Bỏ trống thì mọi nơi sẽ dùng tên thật <b>${esc(a.realName)}</b>.</p>
        <input class="input" id="sn" maxlength="24" placeholder="VD: Sunny, Bo, Mochi…" value="${esc(a.stageName)}">
        <button class="btn btn-mint w-full mt-3" id="sn-ok">Lưu nghệ danh</button>`,
      onMount(body, close) {
        const inp = $('#sn', body); inp.focus();
        $('#sn-ok', body).onclick = () => {
          a.stageName = inp.value.trim();
          AG.S.save(); close(); redraw(); AG.bus.emit('changed');
          AG.UI.toast(a.stageName ? `Đã đổi nghệ danh thành “${esc(a.stageName)}” ✨` : 'Đã dùng lại tên thật');
        };
      },
    });
  }

  /** Hồ sơ ứng viên ở màn chọn đội hình ban đầu */
  function openCandidate(a, { selected, onToggle, canSelect, okText = '💖 Chọn bạn này', fullText = 'Đã đủ 2 người' }) {
    AG.UI.modal({
      title: `Hồ sơ ứng viên`,
      cls: 'profile-panel',
      html: `${headerHTML(a, true)}<div class="mt-3">${infoHTML(a, { candidate: true })}</div>
        <div class="sticky-actions"><button class="btn ${selected ? 'btn-ghost' : 'btn-peach'} w-full" id="c-toggle">${selected ? 'Bỏ chọn' : canSelect ? okText : fullText}</button></div>`,
      onMount(body, close) {
        const b = $('#c-toggle', body);
        if (!selected && !canSelect) b.disabled = true;
        b.onclick = () => { onToggle(); close(); };
      },
    });
  }

  return { open, openCandidate, infoHTML };
})();
