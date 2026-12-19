/* ==========================================================
 * office.js — màn hình chính: văn phòng công ty
 * ========================================================== */
AG.Office = (() => {
  const { esc, fmtDate, fmtTime, weekday, money, moneyShort, $ } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();
  let root = null;

  function render() {
    const st = S();
    root = document.getElementById('app');
    root.innerHTML = `
    <div class="screen office-screen">
      <header class="hud card">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="logo-badge">⭐</div>
            <div class="min-w-0">
              <div class="font-bold text-[15px] truncate leading-tight">${esc(st.ceo.company)}</div>
              <div class="text-[11px] opacity-70 leading-tight">Cấp ${st.office.level} · ${esc(st.office.name)}</div>
            </div>
          </div>
          <button class="icon-btn press-btn" id="btn-press" title="Báo sáng nay">📰</button>
          <div class="money-pill" id="hud-money"></div>
        </div>
        <div class="flex items-center justify-between mt-2 gap-2">
          <div class="date-pill" id="hud-date"></div>
          <div class="speed-group" id="hud-speed">
            ${[[0, '❚❚'], [1, 'x1'], [2, 'x2'], [4, 'x4'], [8, 'x8']].map(([v, t]) => `<button data-speed="${v}">${t}</button>`).join('')}
          </div>
          <button class="btn btn-sm btn-butter" id="btn-skip" title="Tua nhanh tới 22:00">⏭</button>
        </div>
        <div class="day-progress"><i id="hud-progress"></i></div>
      </header>

      <section class="scene card" id="scene"></section>
      <section id="district-panel"></section>

      <section class="mt-3">
        <div class="flex items-center justify-between px-1 mb-1.5">
          <h2 class="section-title">Nghệ sĩ hôm nay</h2>
          <span class="text-[12px] opacity-70">${st.artists.length}/${st.office.cap} chỗ</span>
        </div>
        <div id="today-list" class="today-list"></div>
      </section>

      <button class="btn btn-peach btn-xl w-full mt-3" id="btn-schedule">📅 Xếp lịch nghệ sĩ</button>
      <div class="h-24"></div>
      <button class="phone-fab" id="btn-phone" aria-label="Mở điện thoại"><span>📱</span></button>
    </div>`;

    $('#hud-speed').addEventListener('click', (e) => {
      const b = e.target.closest('[data-speed]'); if (!b) return;
      AG.Sim.setSpeed(+b.dataset.speed);
    });
    $('#btn-skip').onclick = async () => {
      const ok = await AG.UI.confirm({ title: 'Qua ngày nhanh', text: 'Tua nhanh tới 22:00 và tổng kết ngày hôm nay nhé?', ok: 'Tua luôn' });
      if (ok) AG.Sim.skipDay();
    };
    $('#btn-schedule').onclick = () => AG.SchedulePanel.open();
    $('#btn-phone').onclick = () => AG.Phone.open();
    $('#btn-press').onclick = () => AG.Press.open();

    updateHud(); renderScene(); renderToday();
  }

  function updateHud() {
    if (!root || !$('#hud-money')) return;
    const st = S();
    const m = $('#hud-money');
    m.textContent = money(st.money);
    m.classList.toggle('neg', st.money < 0);
    $('#hud-date').innerHTML = `<span>${weekday(st.day)}, ${fmtDate(st.day)}</span><b>${fmtTime(st.minute)}</b>`;
    $('#hud-progress').style.width = `${((st.minute - D.DAY_START) / (D.DAY_END - D.DAY_START)) * 100}%`;
    const tint = $('#scene-tint'); if (tint) tint.style.background = AG.Rooms.tint(st.minute);
    AG.U.$$('#hud-speed button').forEach((b) => b.classList.toggle('on', +b.dataset.speed === st.speed));
  }

  /* -------- cảnh phòng -------- */
  function whoInRoom(room) {
    if (room === 'ceo') return [];
    if (AG.Outside.isDistrict(room)) return AG.Outside.whoIn(room);
    return S().artists.filter((a) => {
      const act = AG.Sched.activityOf(a);
      if (act === 'hospital') return false;
      return D.ACTIVITIES[act].room === room;
    });
  }

  function maiTip() {
    const st = S(), F = AG.S.ceoFirst();
    const tired = st.artists.find((a) => !A.isHosp(a) && a.stats.stamina <= 20);
    if (tired) return `${F} ơi, ${A.displayName(tired)} đuối sức lắm rồi, xếp lịch nghỉ ngơi cho bạn ấy đi!`;
    if (st.money < 20000000) return `${F} ơi, tài khoản sắp cạn rồi. Mở app Ngân hàng vay tạm nha?`;
    const ready = st.artists.find((a) => a.status === 'trainee' && st.day - a.joinDay + 1 >= D.ECON.debutMinDays);
    if (ready) return `${A.displayName(ready)} tập đủ lâu rồi đó ${F}. Vào app công ty để cho bạn ấy ra mắt nha!`;
    const idle = st.artists.find((a) => AG.Sched.activityOf(a) === 'idle');
    if (idle) return `${A.displayName(idle)} đang rảnh nè ${F}. Bấm “Xếp lịch nghệ sĩ” để giao việc nha.`;
    return AG.U.pick([`Hôm nay mọi thứ ổn áp lắm ${F} ơi!`, `${F} nhớ uống nước nha, làm sếp cực lắm á.`, `Cuối tháng nhớ chừa tiền thuê nhà với lương nha ${F}.`]);
  }

  function renderScene() {
    const st = S();
    const scene = $('#scene'); if (!scene) return;
    const room = st.room;
    const people = whoInRoom(room);
    const slots = [[18, 0], [50, 3], [82, 0], [34, 6], [66, 6]];
    let sprites = people.map((a, i) => {
      const [x, b] = slots[i % slots.length];
      const act = D.ACTIVITIES[AG.Sched.activityOf(a)];
      const lb = AG.Sched.label(a);
      return `<button class="sprite" style="left:${x}%;bottom:${4 + b}%" data-aid="${a.id}">
        <span class="sprite-bubble">${lb.icon}</span>
        <div class="sprite-ava ${act.type === 'train' || act.type === 'gig' ? 'bounce' : 'sway'}">${AG.Avatar.forArtist(a)}</div>
        <span class="name-tag">${esc(A.displayName(a))}</span>
      </button>`;
    }).join('');
    if (room === 'ceo') {
      sprites = `<div class="sprite npc" style="left:24%;bottom:4%">
        <div class="sprite-ava sway">${AG.Avatar.svg(AG.Avatar.staffLook())}</div>
        <span class="name-tag">Trợ lý Mai</span></div>
        <div class="npc-bubble">${esc(maiTip())}</div>`;
    } else if (!people.length) {
      sprites = `<div class="empty-room">${AG.Outside.isDistrict(room) ? 'Hôm nay chưa có nghệ sĩ nào làm việc ở đây' : 'Phòng đang trống…'} 🍃</div>`;
    }
    const R = D.ROOMS[room] || D.DISTRICTS[room];
    scene.innerHTML = `
      <div class="scene-bg">${AG.Rooms.svg(room)}</div>
      <div class="scene-tint" id="scene-tint"></div>
      ${sprites}
      <div class="room-label">${R.icon} ${R.name}</div>
      <button class="btn btn-sm btn-lav map-btn" id="btn-map">🗺️ Di chuyển</button>`;
    scene.querySelector('#scene-tint').style.background = AG.Rooms.tint(st.minute);
    scene.querySelector('#btn-map').onclick = () => AG.Outside.openMap(refresh);
    const dp = $('#district-panel');
    if (dp) { dp.innerHTML = AG.Outside.isDistrict(room) ? AG.Outside.panelHTML(room) : ''; AG.Outside.bindPanel(dp); }
    scene.querySelectorAll('[data-aid]').forEach((b) => (b.onclick = () => AG.Profile.open(b.dataset.aid)));
  }

  /* -------- danh sách hôm nay -------- */
  function renderToday() {
    const list = $('#today-list'); if (!list) return;
    const st = S();
    if (!st.artists.length) { list.innerHTML = '<div class="card p-4 text-center opacity-70">Chưa có nghệ sĩ nào.</div>'; return; }
    list.innerHTML = st.artists.map((a) => {
      const actKey = AG.Sched.activityOf(a);
      const sc = AG.Sched.current(a.id);
      const lb = AG.Sched.label(a);
      const film = actKey === 'film' || actKey === 'cinetour' ? AG.Sched.filmsOn(a.id)[0] : null;
      const until = film ? (actKey === 'film' ? film.end : film.tour.end) : sc ? sc.end : null;
      const label = actKey === 'hospital' ? `🚑 Nằm viện (còn ${a.hospitalUntil - st.day} ngày)` : `${lb.icon} ${esc(['hospital', 'idle', 'rest'].includes(lb.key) || D.ACTIVITIES[lb.key].type === 'train' || D.ACTIVITIES[lb.key].type === 'care' || D.ACTIVITIES[lb.key].type === 'job' ? lb.short : lb.name)}${until != null ? ` · tới ${AG.U.fmtDateShort(until)}` : ''}`;
      const stam = a.stats.stamina;
      return `<button class="today-card card ${stam <= 20 && actKey !== 'hospital' ? 'danger' : ''}" data-aid="${a.id}">
        <div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div>
        <div class="flex-1 min-w-0 text-left">
          <div class="flex items-center gap-1.5"><b class="truncate">${esc(A.displayName(a))}</b>
            ${AG.Office.statusTag(a)}</div>
          <div class="text-[12px] opacity-80 truncate">${label}</div>
          <div class="mini-bar ${stam <= 20 ? 'warn' : ''}"><i style="width:${stam}%"></i></div>
        </div>
        <div class="text-right text-[12px] leading-tight"><b>⚡${stam}</b><br>${AG.UI.heartsHTML(a.closeness).replace('hearts', 'hearts hearts-xs')}</div>
      </button>`;
    }).join('');
    list.querySelectorAll('[data-aid]').forEach((b) => (b.onclick = () => AG.Profile.open(b.dataset.aid)));
  }

  function refresh() { renderScene(); renderToday(); updateHud(); }

  /** Nhãn trạng thái: Nghệ sĩ / Thực tập (đã công khai hay chưa) */
  function statusTag(a) {
    if (a.status === 'debuted') return '<span class="tag tag-pink">Nghệ sĩ</span>';
    return a.publicized ? '<span class="tag tag-lav">TTS · Đã công khai</span>' : '<span class="tag tag-mint">Thực tập</span>';
  }

  AG.bus.on('tick', updateHud);
  AG.bus.on('speed', updateHud);
  AG.bus.on('session', refresh);
  AG.bus.on('dayStart', refresh);
  AG.bus.on('changed', refresh);

  return { render, refresh, updateHud, whoInRoom, statusTag };
})();
