/* ==========================================================
 * acting.js — diễn xuất: Cameo, Phim truyền hình (12 tập = 1 tháng),
 * Phim điện ảnh (3 tháng – 3 năm + Cine Tour). Thử vai 1 ngày (đậu
 * hoặc rớt), được thử nhiều vai và có quyền từ chối.
 * Nhận nhiều phim cùng lúc → giảm danh tiếng, tăng antifan.
 * ========================================================== */
AG.Acting = (() => {
  const U = AG.U, D = AG.D, A = AG.Artist, F = () => AG.Fan;
  const S = () => AG.S.get();

  const ROLE_MUL = { 'Vai chính': 1.6, 'Vai thứ chính': 1.2, 'Vai phụ': 0.8, 'Khách mời': 0.6 };

  function genCall() {
    const st = S();
    const r = Math.random();
    const kind = r < 0.35 ? 'cameo' : r < 0.75 ? 'drama' : 'movie';
    const child = U.chance(0.3);
    const role = kind === 'cameo' ? 'Khách mời' : U.pick(D.CAST_ROLES);
    const call = { id: U.uid(), kind, child, role, title: U.pick(D.CAST_TITLES[kind]), deadline: st.day + U.rand(5, 12) };
    if (kind === 'cameo') {
      Object.assign(call, { req: U.rand(15, 40), days: 1, pay: U.rand(3, 10) * 1000000 });
    } else if (kind === 'drama') {
      const eps = U.pick([12, 12, 24, 36]);
      Object.assign(call, { eps, req: U.rand(25, 65) + (role === 'Vai chính' ? 10 : 0), days: (eps / 12) * 30, pay: Math.round((eps / 12) * U.rand(20, 80) * ROLE_MUL[role]) * 1000000 });
    } else {
      const months = U.pick([3, 3, 4, 6, 6, 9, 12, 18, 24, 36]);
      Object.assign(call, { months, req: U.rand(35, 80) + (role === 'Vai chính' ? 8 : 0), days: months * 30, pay: Math.round(U.rand(60, 160) * Math.sqrt(months) * ROLE_MUL[role]) * 1000000 });
    }
    call.req = Math.min(95, call.req);
    call.startIn = U.rand(3, 10);
    return call;
  }
  /** Danh sách casting làm mới mỗi 7 ngày */
  function refresh(force) {
    const st = S(), c = st.casting;
    if (!force && st.day - c.day < 7 && c.calls.length) return;
    c.day = st.day;
    c.calls = c.calls.filter((x) => x.deadline >= st.day - 3 && Object.keys(c.tried).some((k) => k.endsWith(':' + x.id))).concat(Array.from({ length: 5 }, genCall)).slice(0, 8);
  }
  const call = (cid) => S().casting.calls.find((x) => x.id === cid);
  const ageOk = (a, c) => (c.child ? A.age(a) < 18 : A.age(a) >= 18);

  /** Lý do không thử vai được */
  function blockReason(a, c, day) {
    if (A.isHosp(a)) return 'Đang nằm viện';
    if (!ageOk(a, c)) return c.child ? 'Vai diễn viên nhí: dưới 18 tuổi' : 'Vai người lớn: từ 18 tuổi';
    if (S().casting.tried[`${a.id}:${c.id}`]) return 'Đã thử vai này rồi';
    if (day > c.deadline) return 'Quá hạn thử vai';
    const b = AG.Sched.busy(a.id, day, day);
    if (b) return `Kín lịch: ${b}`;
    return null;
  }
  function audition(a, c, day) {
    const err = blockReason(a, c, day);
    if (err) return err;
    S().casting.tried[`${a.id}:${c.id}`] = 'pending';
    AG.Sched.add(a.id, 'audition', day, day, { gig: { kind: 'audition', ref: c.id, title: `Thử vai “${c.title}”`, short: 'Thử vai', icon: '🎬', where: `${D.CAST_KINDS[c.kind].name} · ${c.role}` } });
    A.diary(a, `🎬 Đăng ký thử vai ${c.role.toLowerCase()} phim “${c.title}”.`);
    return null;
  }
  const passChance = (a, c) => U.clamp(0.25 + (a.stats.acting - c.req) / 60 + a.stats.visuals / 400 + a.rep / 300, 0.05, 0.92);

  /** Kết quả thử vai (22:00) */
  function auditionDone(sc, a) {
    const c = call(sc.gig.ref);
    if (!c) return;
    const key = `${a.id}:${c.id}`;
    if (U.chance(passChance(a, c))) {
      S().casting.tried[key] = 'pass';
      S().events.push({ type: 'castOffer', aid: a.id, cid: c.id });
    } else {
      S().casting.tried[key] = 'fail';
      a.mood = Math.max(0, (a.mood || 70) - 8);
      A.diary(a, `😢 Trượt vai trong phim “${c.title}”. Lần sau nhất định sẽ được!`);
      S().events.push({ type: 'castFail', aid: a.id, cid: c.id });
    }
  }

  /** Nhận vai → lịch quay. Trả về { overlap } */
  function accept(a, c) {
    const st = S();
    const start = st.day + c.startIn, end = start + c.days - 1;
    const overlap = st.films.filter((f) => f.aid === a.id && f.start <= end && (f.tour ? f.tour.end : f.end) >= start);
    const film = { id: U.uid(), aid: a.id, cid: c.id, kind: c.kind, title: c.title, role: c.role, start, end, pay: c.pay, req: c.req, eps: c.eps || 0, tour: null, status: 'shoot' };
    st.films.push(film);
    st.casting.tried[`${a.id}:${c.id}`] = 'accepted';
    A.diary(a, `🎬 Nhận ${c.role.toLowerCase()} trong ${D.CAST_KINDS[c.kind].name.toLowerCase()} “${c.title}” – quay từ ${U.fmtDate(start)}.`);
    if (overlap.length) {
      a.rep = Math.max(0, a.rep - 5);
      F().addAnti(a, a.fans * 0.03 + 20);
      F().loyal(a, -3);
      A.diary(a, '😢 Bị chê “ôm đồm” vì nhận nhiều phim cùng lúc. Danh tiếng -5.');
      AG.News.add({ tag: 'Ồn ào', hot: 88, title: `${A.displayName(a)} bị chỉ trích vì “chạy show” ${overlap.length + 1} phim cùng lúc`, body: 'Khán giả lo ngại chất lượng diễn xuất khi diễn viên ôm đồm quá nhiều dự án.' });
    } else if (c.kind !== 'cameo') {
      AG.News.add({ tag: 'Điện ảnh', hot: 35 + (c.role === 'Vai chính' ? 20 : 5), title: `${A.displayName(a)} được chọn vào ${c.role.toLowerCase()} “${c.title}”`, body: D.CAST_KINDS[c.kind].note });
    }
    return { overlap: overlap.length, film };
  }
  function decline(a, c) {
    S().casting.tried[`${a.id}:${c.id}`] = 'declined';
    A.diary(a, `📝 Từ chối vai trong “${c.title}”.`);
  }

  /** Phim đang song song (để phạt "ôm đồm") */
  const activeFilms = (aid, day = S().day) => S().films.filter((f) => f.aid === aid && f.start <= day && f.end >= day);

  /** 22:00 mỗi ngày: đóng máy, lên sóng, Cine Tour, phòng vé */
  function endOfDay() {
    const st = S();
    st.films.forEach((f) => {
      const a = AG.S.artist(f.aid); if (!a) return;
      const share = a.contract ? a.contract.share / 100 : 0.7;
      const q = U.clamp(a.stats.acting / Math.max(20, f.req), 0.5, 1.4);
      const mul = ROLE_MUL[f.role] || 1;
      if (f.status === 'shoot' && f.end <= st.day) {
        AG.S.earn(`Cát-xê phim “${f.title}”`, Math.round((f.pay * share) / 1000) * 1000);
        if (f.kind === 'movie') {
          f.status = 'tour';
          f.tour = { start: st.day + 1, end: st.day + 7 };
          A.diary(a, `🎬 Đóng máy “${f.title}”! Tuần sau đi Cine Tour giao lưu khán giả.`);
          AG.News.add({ tag: 'Điện ảnh', hot: 45, title: `“${f.title}” đóng máy, ê-kíp chuẩn bị Cine Tour`, body: `${A.displayName(a)} đảm nhận ${f.role.toLowerCase()}.` });
        } else {
          f.status = 'done';
          const g = F().add(a, Math.round((f.kind === 'cameo' ? 60 : 300 + f.eps * 25) * mul * q * U.randf(0.8, 1.3)), 0.06);
          const rep = f.kind === 'cameo' ? 1 : Math.round(3 * mul * q);
          a.rep = Math.min(100, a.rep + rep);
          f.result = { fans: g, rep };
          A.diary(a, `📺 ${f.kind === 'cameo' ? 'Cảnh cameo' : 'Phim'} “${f.title}” lên sóng! +${g} fan, Danh tiếng +${rep}.`);
          AG.News.add({ tag: 'Truyền hình', hot: f.kind === 'cameo' ? 22 : 40 + q * 20, title: f.kind === 'cameo' ? `${A.displayName(a)} xuất hiện bất ngờ trong “${f.title}”` : `“${f.title}” lên sóng, ${A.displayName(a)} được khen diễn tròn vai`, body: '' });
        }
      } else if (f.status === 'tour' && f.tour.end <= st.day) {
        f.status = 'done';
        const box = Math.round(f.pay * U.randf(3, 12) * q);
        const g = F().add(a, Math.round((800 + f.req * 30) * mul * q * U.randf(0.8, 1.4)), 0.08);
        const rep = Math.round(5 * mul * q);
        a.rep = Math.min(100, a.rep + rep);
        AG.S.earn(`Thưởng doanh thu phòng vé “${f.title}”`, Math.round(box * 0.02 * share));
        f.result = { fans: g, rep, box };
        A.diary(a, `🎫 Kết thúc Cine Tour “${f.title}”. Doanh thu ${U.moneyShort(box)}, +${g} fan.`);
        AG.News.add({ tag: 'Phòng vé', hot: 50 + q * 25, title: `“${f.title}” thu ${U.moneyShort(box)}, ${A.displayName(a)} tỏa sáng`, body: '' });
      }
    });
    st.films = st.films.filter((f) => f.status !== 'done' || st.day - f.end < 120);
  }

  /** Mỗi tuần đang quay 2+ phim: danh tiếng -1, antifan tăng */
  function weeklyPenalty() {
    const st = S();
    if (st.day % 7) return;
    st.artists.forEach((a) => {
      if (activeFilms(a.id).length < 2) return;
      a.rep = Math.max(0, a.rep - 1);
      F().addAnti(a, a.fans * 0.005 + 5);
    });
  }

  return { refresh, call, ageOk, blockReason, audition, passChance, auditionDone, accept, decline, activeFilms, endOfDay, weeklyPenalty, ROLE_MUL };
})();
