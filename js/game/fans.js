/* ==========================================================
 * fans.js — fan thường / fan cứng / antifan, fandom chính thức,
 * lightstick & merch, dự án hỗ trợ của fandom.
 * Một "thực thể có fan" là nghệ sĩ hoặc nhóm nhạc, cùng có các
 * trường: fans (tổng), fanH (fan cứng), anti, loyalty, fandom.
 * ========================================================== */
AG.Fan = (() => {
  const U = AG.U, D = AG.D;
  const S = () => AG.S.get();

  /** Làm tròn ngẫu nhiên: 2,3 → 2 (70%) hoặc 3 (30%) để số nhỏ vẫn tăng dần */
  const pr = (x) => { const f = Math.floor(x); return f + (Math.random() < x - f ? 1 : 0); };
  const casual = (e) => Math.max(0, (e.fans || 0) - (e.fanH || 0));

  /** Sức mạnh fandom 0–100 (dựa vào quy mô, tỉ lệ fan cứng, độ trung thành) */
  function power(e) {
    if (!e.fans) return 0;
    const ratio = e.fanH / e.fans;
    return U.clamp(Math.round(Math.log10(e.fans + 1) * 12 * (0.4 + ratio * 2) * (0.5 + e.loyalty / 100)), 0, 100);
  }
  const loyaltyMul = (e) => 0.6 + (e.loyalty || 0) / 100; // 0,6 → 1,6

  /** Thêm fan (n có thể âm). hard = tỉ lệ thành fan cứng ngay */
  function add(e, n, hard = 0.05) {
    n = Math.round(n);
    if (!n) return 0;
    if (n < 0) n = -Math.min(casual(e), -n);
    e.fans = Math.max(0, e.fans + n);
    if (n > 0) e.fanH += pr(n * hard);
    e.fanH = U.clamp(e.fanH, 0, e.fans);
    return n;
  }
  const addAnti = (e, n) => { e.anti = Math.max(0, Math.round((e.anti || 0) + n)); };
  const loyal = (e, v) => { e.loyalty = U.clamp((e.loyalty || 0) + v, 0, 100); };

  /** Tăng trưởng mỗi ngày (chậm & thực tế). opts.base = lượng fan mới gốc */
  function daily(e, base) {
    const g = pr(base + e.fans * 0.0015);
    add(e, g, 0.02);
    // fan thường dần thành fan cứng nếu fandom gắn bó
    e.fanH = Math.min(e.fans, e.fanH + pr(casual(e) * 0.0015 * (0.5 + e.loyalty / 100)));
    // antifan: lớn lên theo độ nổi tiếng, nguội dần theo thời gian
    e.anti = Math.max(0, Math.round(e.anti * 0.99) + pr(e.fans * 0.00015 * U.randf(0, 2)));
    // độ trung thành trôi dần về 30
    e.loyalty = U.clamp(e.loyalty + (30 - e.loyalty) * 0.02, 0, 100);
    return g;
  }

  /* ---------------- Fandom chính thức ---------------- */
  const canCreate = (e) => !e.fandom && e.fans >= D.FAN_FANDOM_MIN;
  function create(e, { name, color, stick }) {
    e.fandom = { name, color, stick, day: S().day, sold: 0 };
    loyal(e, 12);
    add(e, Math.round(e.fans * 0.03), 0.5);
  }
  /** Doanh thu lightstick & merch mỗi ngày */
  function merch(e) {
    if (!e.fandom) return 0;
    const sticks = pr(e.fanH * 0.003 * loyaltyMul(e));
    e.fandom.sold = (e.fandom.sold || 0) + sticks;
    return sticks * 350000 + Math.round(e.fanH * 120 * loyaltyMul(e));
  }

  /** Mọi thực thể có fan (nghệ sĩ + nhóm) */
  const entities = () => [...S().artists, ...(S().groups || [])];
  const nameOf = (e) => (e.members ? e.name : AG.Artist.displayName(e));
  const isGroup = (e) => !!e.members;
  /** Fandom gắn với nghệ sĩ: của riêng họ hoặc của nhóm họ */
  function fandomFor(a) {
    if (a.fandom) return a;
    const g = AG.Groups && AG.Groups.of(a.id);
    return g && g.fandom ? g : null;
  }

  /* ---------------- Dự án hỗ trợ của fandom ---------------- */
  /** Xe cà phê tới phim trường / nơi làm việc: chạy ở buổi đầu tiên mỗi ngày */
  function coffeeTrucks() {
    const st = S();
    st.artists.forEach((a) => {
      if (AG.Artist.isHosp(a)) return;
      const k = AG.Sched.activityOf(a);
      const X = D.ACTIVITIES[k];
      if (!X || !['gig', 'film'].includes(X.type)) return;
      const f = fandomFor(a);
      if (!f || f.loyalty < 40 || f.fanH < 300) return;
      if ((a.truckDay || -99) > st.day - 10) return;
      if (!U.chance(0.12 + f.loyalty / 500)) return;
      a.truckDay = st.day;
      a.stats.stamina = Math.min(100, a.stats.stamina + 15);
      a.mood = Math.min(100, (a.mood || 70) + 15);
      loyal(f, 2);
      const lb = AG.Sched.label(a);
      AG.Artist.diary(a, `🚚 Fandom ${f.fandom.name} gửi xe cà phê tới “${lb.name}”! Thể lực +15, vui hết cỡ.`);
      AG.News.add({ tag: 'Fandom', hot: 58, title: `${f.fandom.name} gửi xe cà phê cổ vũ ${AG.Artist.displayName(a)}`, body: `Chiếc xe cà phê in hình ${AG.Artist.displayName(a)} xuất hiện tại “${lb.name}”, cả ê-kíp được mời đồ uống miễn phí.` });
      AG.UI.toast(`🚚 Fandom ${U.esc(f.fandom.name)} gửi xe cà phê cho ${U.esc(AG.Artist.displayName(a))}! (+15 thể lực)`, 'ok');
    });
  }
  /** Bảng quảng cáo mừng sinh nhật (gọi khi nghệ sĩ sinh nhật) */
  function birthdayBillboard(a) {
    const f = fandomFor(a);
    if (!f || f.loyalty < 30 || f.fanH < 200) return false;
    a.rep = Math.min(100, a.rep + 2);
    const g = add(a, Math.round(20 + a.fans * 0.01), 0.05);
    if (f !== a) add(f, Math.round(g / 2), 0.05);
    loyal(f, 3);
    AG.Artist.diary(a, `🎂 Fandom ${f.fandom.name} thuê bảng quảng cáo mừng sinh nhật! Danh tiếng +2, +${g} fan.`);
    AG.News.add({ tag: 'Fandom', hot: 64, title: `Bảng quảng cáo khổng lồ mừng sinh nhật ${AG.Artist.displayName(a)}`, body: `Fandom ${f.fandom.name} phủ kín màn hình ngã tư trung tâm để chúc mừng sinh nhật thần tượng.` });
    return true;
  }

  return { pr, casual, power, loyaltyMul, add, addAnti, loyal, daily, canCreate, create, merch, entities, nameOf, isGroup, fandomFor, coffeeTrucks, birthdayBillboard };
})();
