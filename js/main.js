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
            <li>🗺️ Bấm <b>Di chuyển</b> để ra phố gặp đối tác khi nghệ sĩ đã ra mắt.</li>
            <li>📱 Điện thoại có Phở bò, Báo chí, Tuyển dụng, Nhóm nhạc, Âm nhạc, Diễn xuất…</li>
            <li>📢 Nhớ công khai thực tập sinh trên Phở bò để các bạn có fan!</li>
          </ul>
          <button class="btn btn-peach w-full mt-3" data-ok>Bắt đầu làm việc!</button>`,
        onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); AG.Sim.setSpeed(1); }; },
      });
    } else if (!st.v2Intro) {
      v2Intro(() => st.events.length && AG.Summary.processEvents());
    } else if (st.events.length) {
      AG.Summary.processEvents();
    }
  }

  /** Giới thiệu phiên bản 2 cho bản lưu cũ (hiện một lần) */
  function v2Intro(done) {
    const st = AG.S.get(), F = AG.S.ceoFirst();
    st.v2Intro = true;
    AG.News.add({ tag: 'Doanh nghiệp', hot: 45, title: `${st.ceo.company} mở rộng hoạt động: âm nhạc, phim ảnh, quảng cáo`, body: '' });
    AG.S.save();
    AG.UI.modal({
      title: '✨ Phiên bản 2 đã tới!', closable: false, cls: 'max-w-[380px]',
      html: `<div class="ava ava-lg mx-auto">${AG.Avatar.svg(AG.Avatar.staffLook())}</div>
        <div class="speech mt-2">${F} ơi, công ty mình có nhiều thứ mới lắm! Dữ liệu cũ vẫn giữ nguyên hết nha.</div>
        <ul class="tips">
          <li>🗺️ <b>Ra phố</b>: 3 khu phố, 12 đối tác, đàm phán việc. Anh Khải (Trưởng phòng quản lý nghệ sĩ) sẽ báo khi có lời mời.</li>
          <li>💖 <b>Fan & fandom</b>: fan thường, fan cứng, antifan; đủ 5.000 fan thì lập fandom & lightstick.</li>
          <li>📱 App mới: Phở bò, Báo chí, Tuyển dụng, Bất động sản, Ký túc xá, Nhóm nhạc, Âm nhạc, Diễn xuất.</li>
          <li>📢 Thực tập sinh cần được <b>công khai trên Phở bò</b> mới có fan.</li>
        </ul>
        <button class="btn btn-peach w-full mt-3" data-ok>Khám phá thôi!</button>`,
      onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); done && done(); }; },
    });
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
