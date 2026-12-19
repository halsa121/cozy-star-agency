/* ==========================================================
 * main.js — khởi động game
 * ========================================================== */
AG.Main = (() => {
  function enterGame(isNew) {
    const st = AG.S.get();
    AG.Office.render();
    if (st.phase === 'summary') { AG.Summary.open(); return; }
    if (isNew) {
      const F = AG.S.ceoFirst();
      AG.UI.modal({
        title: '🎉 Chào mừng sếp mới!', closable: false, cls: 'max-w-[360px]',
        html: `<div class="ava ava-lg mx-auto">${AG.Avatar.svg(AG.Avatar.staffLook())}</div>
          <div class="speech mt-2">${F} ơi! Em là Mai, trợ lý của công ty. Trụ sở tạm thời là tầng hầm hơi chật, thuê 8 triệu/tháng, ở được tối đa 2 bạn thôi nha.</div>
          <ul class="tips">
            <li>📅 Bấm <b>Xếp lịch nghệ sĩ</b> để giao việc cho các bạn.</li>
            <li>⚡ Thể lực ≤ 20 là báo động, ≤ 5 phải nằm viện 30 ngày!</li>
            <li>🌙 22:00 mỗi ngày sẽ có bảng tổng kết.</li>
            <li>📱 Điện thoại có Lịch, Ngân hàng và app công ty.</li>
          </ul>
          <button class="btn btn-peach w-full mt-3" data-ok>Bắt đầu làm việc!</button>`,
        onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); AG.Sim.setSpeed(1); }; },
      });
    } else if (st.events.length) {
      AG.Summary.processEvents();
    }
  }

  function init() {
    AG.Icon.watch(document.body);
    AG.Sim.start();
    const st = AG.S.load();
    if (st && st.ceo) enterGame(false);
    else AG.Setup.start();

    // Lưu khi rời trang
    const flush = () => AG.S.save();
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

    // Sự kiện phát sinh trong ngày (nhập viện, danh hiệu…) → hiện ngay khi đang chơi
    AG.bus.on('session', () => setTimeout(() => {
      const s = AG.S.get();
      if (s && s.phase === 'play' && s.events.length && !document.querySelector('.overlay .panel:not(.panel-sheet)')) {
        const prev = s.speed;
        AG.Summary.processEvents(() => AG.Sim.setSpeed(prev || s.lastSpeed));
      }
    }, 0));
  }

  return { init, enterGame };
})();

document.addEventListener('DOMContentLoaded', AG.Main.init);
