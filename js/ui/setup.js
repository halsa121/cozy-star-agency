/* ==========================================================
 * setup.js — màn hình bắt đầu: hồ sơ CEO + chọn đội hình đầu tiên
 * ========================================================== */
AG.Setup = (() => {
  const { esc, $ } = AG.U;
  const A = AG.Artist, D = AG.D;
  let ceo = { last: '', first: '', company: '' };
  let cands = [], picked = new Set(), rerolls = 0;

  function start() {
    const app = document.getElementById('app');
    app.innerHTML = `
    <div class="screen setup-screen">
      <div class="text-center pt-6 pb-3">
        <div class="hero-ava">${AG.Avatar.svg(AG.Avatar.staffLook())}</div>
        <h1 class="text-[26px] font-bold leading-tight mt-1">Cozy Star Agency</h1>
        <p class="text-[14px] opacity-75">Mô phỏng quản lý công ty giải trí</p>
      </div>
      <div class="card p-4">
        <div class="speech mb-4">Xin chào! Em là Mai, trợ lý của công ty mới. Cho em xin thông tin của sếp để làm giấy tờ nha~</div>
        <label class="field"><span>Họ và tên đệm</span><input class="input" id="in-last" maxlength="30" placeholder="VD: Nguyễn Văn" value="${esc(ceo.last)}"></label>
        <label class="field"><span>Tên</span><input class="input" id="in-first" maxlength="15" placeholder="VD: Minh" value="${esc(ceo.first)}"></label>
        <label class="field"><span>Tên công ty</span><input class="input" id="in-company" maxlength="28" placeholder="VD: Mây Hồng Entertainment" value="${esc(ceo.company)}"></label>
        <p class="text-[12px] opacity-60 mb-3">Giấy tờ, hợp đồng và ngân hàng sẽ ghi họ tên đầy đủ. Mọi người trong công ty sẽ gọi sếp bằng tên thôi nha.</p>
        <button class="btn btn-peach btn-xl w-full" id="btn-next">Tiếp tục ➜</button>
      </div>
      <p class="text-center text-[12px] opacity-50 mt-4">Tiến trình được tự động lưu trên trình duyệt.</p>
    </div>`;
    $('#btn-next').onclick = () => {
      ceo = { last: $('#in-last').value.trim(), first: $('#in-first').value.trim(), company: $('#in-company').value.trim() };
      if (!ceo.last || !ceo.first || !ceo.company) { AG.UI.toast('Sếp điền đủ 3 ô giúp em nha!', 'warn'); return; }
      cands = A.candidates(); picked = new Set();
      roster();
    };
  }

  function roster() {
    const app = document.getElementById('app');
    const cap = D.OFFICE_LEVELS[0].cap;
    app.innerHTML = `
    <div class="screen setup-screen">
      <div class="flex items-center justify-between pt-3 pb-2">
        <button class="icon-btn" id="btn-back">←</button>
        <h2 class="font-bold text-[18px]">Chọn thực tập sinh đầu tiên</h2>
        <span class="w-9"></span>
      </div>
      <div class="speech mb-3">${esc(ceo.first)} ơi, tầng hầm chỉ đủ chỗ cho <b>${cap} bạn</b> thôi. Bấm vào từng bạn để xem kỹ hồ sơ nha!</div>
      <div class="grid grid-cols-2 gap-2.5" id="cand-grid"></div>
      <button class="btn btn-butter w-full mt-3" id="btn-reroll">🎲 Đổi danh sách khác ${rerolls ? `(đã đổi ${rerolls} lần)` : ''}</button>
      <div class="h-28"></div>
      <div class="bottom-bar">
        <div class="text-[13px]"><b id="pick-count">0</b>/${cap} đã chọn</div>
        <button class="btn btn-peach flex-1" id="btn-found">🎉 Thành lập công ty</button>
      </div>
    </div>`;
    $('#btn-back').onclick = start;
    $('#btn-reroll').onclick = () => { cands = A.candidates(); picked = new Set(); rerolls++; roster(); };
    $('#btn-found').onclick = found;
    drawGrid();
  }

  function drawGrid() {
    const cap = D.OFFICE_LEVELS[0].cap;
    const grid = $('#cand-grid');
    grid.innerHTML = cands.map((a) => {
      const best = ['vocals', 'dance', 'acting', 'improv'].sort((x, y) => a.stats[y] - a.stats[x])[0];
      const on = picked.has(a.id);
      return `<button class="cand card ${on ? 'on' : ''}" data-id="${a.id}">
        ${on ? '<span class="cand-check">✓</span>' : ''}
        <div class="ava ava-md mx-auto">${AG.Avatar.forArtist(a)}</div>
        <b class="block text-[14px] leading-tight mt-1 truncate">${esc(a.realName)}</b>
        <div class="text-[12px] opacity-75">${a.flag} ${A.age(a, 0)} tuổi · ${a.gender === 'F' ? 'Nữ' : 'Nam'} · ${a.mbti}</div>
        <div class="text-[12px] mt-1">${D.STAT_ICONS[best]} ${D.STAT_NAMES[best]} <b>${a.stats[best]}</b></div>
        <div class="flex flex-wrap justify-center gap-1 mt-1 min-h-[22px]">${a.talents.map((t) => `<span class="chip chip-talent chip-xs">${D.TALENTS[t].icon} ${D.TALENTS[t].name}</span>`).join('')}</div>
      </button>`;
    }).join('');
    $('#pick-count').textContent = picked.size;
    grid.querySelectorAll('[data-id]').forEach((b) => (b.onclick = () => {
      const a = cands.find((c) => c.id === b.dataset.id);
      const sel = picked.has(a.id);
      AG.Profile.openCandidate(a, {
        selected: sel, canSelect: picked.size < cap,
        onToggle() { sel ? picked.delete(a.id) : picked.add(a.id); drawGrid(); },
      });
    }));
  }

  async function found() {
    if (!picked.size) { AG.UI.toast('Chọn ít nhất 1 bạn nha!', 'warn'); return; }
    const chosen = cands.filter((c) => picked.has(c.id));
    const ok = await AG.UI.confirm({ title: 'Thành lập công ty', text: `Thành lập <b>${esc(ceo.company)}</b> với ${chosen.map((c) => `<b>${esc(c.realName)}</b>`).join(' và ')}?`, ok: 'Bắt đầu thôi!' });
    if (!ok) return;
    AG.S.create({ ...ceo, artists: chosen });
    AG.Main.enterGame(true);
  }

  return { start };
})();
