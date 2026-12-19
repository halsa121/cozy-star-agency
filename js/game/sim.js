/* ==========================================================
 * sim.js — vòng lặp thời gian, buổi tập, cuối ngày, sang ngày mới
 * 1 phút trong game = 1 giây thật ở tốc độ x1.
 * ========================================================== */
AG.Sim = (() => {
  const D = AG.D, U = AG.U, A = AG.Artist;
  const S = () => AG.S.get();
  let acc = 0, lastTs = 0, saveTimer = 0;

  /* ---------------- vòng lặp ---------------- */
  function loop(ts) {
    const dt = lastTs ? Math.min(250, ts - lastTs) : 0;
    lastTs = ts;
    const st = S();
    if (st && st.phase === 'play' && st.speed > 0) {
      acc += (dt / 1000) * st.speed;
      let steps = 0;
      while (acc >= 1 && st.phase === 'play' && st.speed > 0 && steps < 60) {
        acc -= 1; steps++;
        advanceMinute();
      }
      if (steps) AG.bus.emit('tick');
      saveTimer += dt;
      if (saveTimer > 10000) { saveTimer = 0; AG.S.save(); }
    }
    requestAnimationFrame(loop);
  }
  function start() { requestAnimationFrame(loop); }

  function setSpeed(v) {
    const st = S();
    if (st.phase !== 'play') return;
    st.speed = v;
    if (v > 0) st.lastSpeed = v;
    acc = 0;
    AG.bus.emit('speed');
  }

  function advanceMinute() {
    const st = S();
    st.minute++;
    if (D.SESSIONS.includes(st.minute)) runSession();
    if (st.minute >= D.DAY_END) endDay();
  }

  /** Tua nhanh tới 22:00 */
  function skipDay() {
    const st = S();
    if (st.phase !== 'play') return;
    while (st.phase === 'play') advanceMinute();
    AG.bus.emit('tick');
  }

  /* ---------------- một buổi hoạt động ---------------- */
  function ensureLog(a) {
    if (!a.dayLog || a.dayLog.day !== S().day) a.dayLog = { day: S().day, gains: {}, earned: 0, fans: 0, sessions: 0, act: null };
    return a.dayLog;
  }

  function runSession() {
    const st = S();
    const byAct = {};
    if (st.minute === D.SESSIONS[0]) AG.Fan.coffeeTrucks();
    st.artists.forEach((a) => {
      let actKey = AG.Sched.activityOf(a);
      if (actKey === 'hospital') return;
      let act = D.ACTIVITIES[actKey];
      const log = ensureLog(a);
      log.act = actKey; log.sessions++;
      const iron = a.talents.includes('iron');
      const mgr = AG.Staff.managerOf(a);
      const costMul = (iron ? 0.6 : 1) * (mgr ? 0.85 : 1);

      // Quản lý theo dõi sức khỏe: cho nghỉ khi thể lực xuống thấp
      if (mgr && ((['train', 'job', 'idle'].includes(act.type) && a.stats.stamina <= 25) || a.stats.stamina <= 10)) {
        if (a.mgrDay !== st.day) {
          a.mgrDay = st.day;
          A.diary(a, `💼 Quản lý ${mgr.name} thấy em đuối sức nên cho nghỉ ngơi.`);
          AG.UI.toast(`💼 Quản lý ${U.esc(mgr.name)} cho ${U.esc(A.displayName(a))} nghỉ vì thể lực thấp (${a.stats.stamina}).`, 'ok');
        }
        actKey = 'rest'; act = D.ACTIVITIES.rest;
      }
      (byAct[actKey] = byAct[actKey] || []).push(a);

      switch (act.type) {
        case 'train': {
          a.stats.stamina = U.clamp(a.stats.stamina - Math.round(act.cost * costMul), 0, 100);
          AG.S.spend('Học phí luyện tập', act.fee);
          train(a, act.stat, log);
          break;
        }
        case 'rest': a.stats.stamina = U.clamp(a.stats.stamina + act.regen + (iron ? 2 : 0), 0, 100); a.mood = Math.min(100, a.mood + 1); break;
        case 'idle': a.stats.stamina = U.clamp(a.stats.stamina + 3, 0, 100); break;
        case 'care': {
          const sc = AG.Sched.current(a.id);
          if (sc && !sc.applied) {
            sc.applied = true;
            let g = U.rand(act.gain[0], act.gain[1]);
            if (a.talents.includes('camera')) g += 1;
            a.stats.visuals = U.clamp(a.stats.visuals + g, 0, 100);
            log.gains.visuals = (log.gains.visuals || 0) + g;
            A.diary(a, `${act.icon} Làm ${act.name.toLowerCase()} – Ngoại hình +${g}.${act.days > 1 ? ` Cần nghỉ hồi phục ${act.days} ngày.` : ''}`);
          }
          a.stats.stamina = U.clamp(a.stats.stamina + 4, 0, 100);
          break;
        }
        case 'job': {
          a.stats.stamina = U.clamp(a.stats.stamina - Math.round(act.cost * costMul), 0, 100);
          const stat = a.stats[act.stat];
          const gross = act.base * (0.5 + stat / 50) * (1 + a.fans / 10000) * (1 + a.rep / 200);
          const share = a.contract ? a.contract.share / 100 : 0.7;
          const income = Math.round((gross * share) / 1000) * 1000;
          AG.S.earn(`Thù lao: ${act.short}`, income);
          log.earned += income;
          const f = AG.Fan.add(a, Math.round(U.rand(2, 8) * (1 + a.rep / 40) * (a.talents.includes('camera') ? 1.3 : 1)), 0.03);
          log.fans += f;
          if (U.chance(0.15)) a.rep = U.clamp(a.rep + 1, 0, 100);
          break;
        }
        case 'gig':
        case 'film': {
          // lịch đối tác / thu âm / biểu diễn / thử vai / quay phim
          const many = act.type === 'film' ? AG.Acting.activeFilms(a.id).length : 1;
          a.stats.stamina = U.clamp(a.stats.stamina - Math.round(act.cost * costMul * (many > 1 ? 1.5 : 1)), 0, 100);
          if (act.stat && U.chance(0.25)) train(a, act.stat, log, 0.5);
          break;
        }
        default: break;
      }

      if (a.stats.stamina <= 5) hospitalize(a);
      else if (a.stats.stamina <= 20 && a.warnDay !== st.day) {
        a.warnDay = st.day;
        A.addCloseness(a, -2);
        a.mood = Math.max(0, a.mood - 5);
        AG.UI.toast(`⚠️ ${A.displayName(a)} kiệt sức rồi (thể lực ${a.stats.stamina})! Cho nghỉ ngay nhé.`, 'warn');
      }
    });

    // Cùng hoạt động → thân nhau hơn
    Object.values(byAct).forEach((arr) => {
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) A.addRel(arr[i].id, arr[j].id, 0.6);
    });
    AG.Social.grow(0.25);
    AG.bus.emit('session');
  }

  function train(a, stat, log, mul = 1) {
    const cur = a.stats[stat];
    if (cur >= 100) return;
    let p = 0.5 * (1 - cur / 125) * mul * (1 + AG.Staff.trainBoost(stat)) * (0.85 + (a.mood == null ? 70 : a.mood) / 350);
    if (a.stats.stamina <= 20) p *= 0.5;
    if (!U.chance(p)) return;
    let g = 1; // tối đa +1 mỗi buổi
    if (A.hasTalentFor(a, stat) && U.chance(0.5)) g = 2; // có tài năng phù hợp: tối đa +2
    a.stats[stat] = Math.min(100, cur + g);
    log.gains[stat] = (log.gains[stat] || 0) + (a.stats[stat] - cur);
    if (a.stats[stat] === 100 && D.STAT_TITLES[stat] && !a.titles.includes(D.STAT_TITLES[stat])) {
      a.titles.push(D.STAT_TITLES[stat]);
      A.diary(a, `🏆 Đạt 100 ${D.STAT_NAMES[stat]}! Nhận danh hiệu “${D.STAT_TITLES[stat]}”.`);
      S().events.push({ type: 'title', aid: a.id, title: D.STAT_TITLES[stat] });
    }
  }

  function hospitalize(a) {
    const st = S();
    a.hospitalUntil = st.day + D.ECON.hospitalDays;
    a.stats.stamina = Math.max(a.stats.stamina, 0);
    AG.Sched.clearFor(a.id);
    AG.S.spend('Viện phí', D.ECON.hospitalFee);
    A.addCloseness(a, -6);
    A.diary(a, `🚑 Ngất xỉu vì kiệt sức, phải nhập viện ${D.ECON.hospitalDays} ngày. Toàn bộ lịch trình bị hủy.`);
    st.events.push({ type: 'hospital', aid: a.id });
    AG.UI.toast(`🚑 ${A.displayName(a)} đã ngất xỉu và phải nhập viện!`, 'error');
    AG.bus.emit('session');
  }

  /* ---------------- 22:00: tổng kết ngày ---------------- */
  function endDay() {
    const st = S();
    st.minute = D.DAY_END;
    st.speed = 0;
    st.phase = 'summary';

    st.artists.forEach((a) => {
      const log = a.dayLog && a.dayLog.day === st.day ? a.dayLog : null;
      // Fan tăng chậm & thực tế: nghệ sĩ đã ra mắt, hoặc thực tập sinh đã được công khai
      if (!A.isHosp(a) && (a.status === 'debuted' || a.publicized)) {
        const cam = a.talents.includes('camera') ? 1.3 : 1;
        const base = a.status === 'debuted' ? (a.rep / 8 + a.stats.visuals / 25) * U.randf(0.6, 1.6) * cam : (a.rep / 16 + a.stats.visuals / 40) * U.randf(0.3, 1.2) * cam;
        const g = AG.Fan.daily(a, base);
        if (log) log.fans += g;
      }
      // tâm trạng trôi dần về 65
      a.mood = U.clamp(Math.round(a.mood + (65 - a.mood) * 0.1), 0, 100);
      // Cân nặng dao động nhẹ theo hoạt động
      const act = log ? log.act : null;
      if (act === 'dance') a.weight -= 0.04;
      else if (act === 'rest' || act === 'idle' || !act) a.weight += 0.05;
      if (a.diet) {
        a.weight -= a.diet.rate;
        a.stats.stamina = U.clamp(a.stats.stamina - a.diet.stamina, 0, 100);
        a.diet.days--;
        if (a.diet.days <= 0) { A.diary(a, `🥗 Hoàn thành chế độ giảm cân, hiện nặng ${a.weight.toFixed(1)}kg.`); a.diet = null; }
      }
      a.weight = Math.round(a.weight * 100) / 100;
      // Nhật ký trong ngày
      if (log) {
        const parts = [];
        const actA = D.ACTIVITIES[log.act];
        if (actA && actA.type === 'train') parts.push(`Cả ngày ${actA.short.toLowerCase()}`);
        if (actA && actA.type === 'job') parts.push(`Đi ${actA.name.toLowerCase()}, kiếm ${U.moneyShort(log.earned)}`);
        Object.entries(log.gains).forEach(([k, v]) => { if (v && log.act && D.ACTIVITIES[log.act].type !== 'care') parts.push(`${D.STAT_NAMES[k]} +${v}`); });
        if (log.fans > 20) parts.push(`+${log.fans} fan`);
        if (parts.length) A.diary(a, parts.join(' • ') + '.');
      }
    });

    // Lịch đặc biệt kết thúc hôm nay: việc đối tác, thử vai
    st.schedules.forEach((sc) => {
      if (sc.end !== st.day || !sc.gig || sc.done) return;
      const a = AG.S.artist(sc.aid); if (!a) return;
      sc.done = true;
      if (sc.gig.kind === 'job') AG.Jobs.finish(sc, a);
      else if (sc.gig.kind === 'audition') AG.Acting.auditionDone(sc, a);
    });
    AG.Music.endOfDay();
    AG.Acting.endOfDay();
    // Nhóm nhạc đã ra mắt cũng có fan riêng; một phần lan sang thành viên
    (st.groups || []).forEach((g) => {
      if (g.debutDay == null) return;
      const ms = AG.Groups.members(g); if (!ms.length) return;
      const avg = (f) => ms.reduce((s2, a) => s2 + f(a), 0) / ms.length;
      const gain = AG.Fan.daily(g, (avg((a) => a.rep) / 8 + avg((a) => a.stats.visuals) / 25) * U.randf(0.6, 1.6));
      ms.forEach((a) => AG.Fan.add(a, AG.Fan.pr(gain * 0.1), 0.05));
    });
    // Lightstick & merch của các fandom
    AG.Fan.entities().forEach((e) => { const m = AG.Fan.merch(e); if (m) AG.S.earn(`Lightstick & merch (${AG.Fan.nameOf(e)})`, m); });
    AG.Social.grow(0.5);
    AG.Social.dailyFollowers();
    AG.Dorm.nightly();

    const monthLines = [];
    if (U.isLastDayOfMonth(st.day)) monthEnd(monthLines);

    st.lastSummary = {
      day: st.day,
      income: { ...st.ledger.income },
      expense: { ...st.ledger.expense },
      balance: st.money,
      monthLines,
      roster: st.artists.map((a) => ({ id: a.id, act: AG.Sched.activityOf(a), label: AG.Sched.label(a), stamina: a.stats.stamina, gains: a.dayLog && a.dayLog.day === st.day ? a.dayLog.gains : {} })),
    };
    AG.S.save();
    AG.bus.emit('dayEnd');
  }

  function monthEnd(lines) {
    const st = S();
    const E = D.ECON;
    const sp = (label, amt) => { if (amt > 0) { AG.S.spend(label, amt); lines.push([label, -amt]); } };
    if (!st.office.owned) sp(`Tiền thuê ${st.office.name}`, st.office.rent);
    st.staff.forEach((p) => sp(`Lương ${p.role.toLowerCase()} ${p.name}`, p.salary));
    st.artists.filter((a) => a.status === 'debuted').forEach((a) => sp(`Lương ${A.displayName(a)}`, a.contract.salary));
    sp(`Sinh hoạt phí (${st.artists.length} người)`, st.artists.length * E.allowance);
    sp(`Ký túc xá: ${AG.Dorm.info().name}`, AG.Dorm.info().cost);
    if (st.bank.loan > 0) {
      const interest = Math.round(st.bank.loan * E.loanRate);
      sp('Lãi vay ngân hàng (1,2%)', interest);
      AG.S.bankTx('Trả lãi vay tháng', -interest);
    }
    if (st.bank.savings > 0) {
      const gain = Math.round(st.bank.savings * E.saveRate);
      st.bank.savings += gain;
      lines.push(['Lãi tiết kiệm (cộng vào sổ)', gain]);
      AG.S.bankTx('Lãi tiết kiệm 0,5%', gain);
    }
  }

  /* ---------------- sang ngày mới ---------------- */
  function newDay() {
    const st = S();
    st.day++;
    st.minute = D.DAY_START;
    st.ledger = { income: {}, expense: {} };
    st.phase = 'play';

    st.artists.forEach((a) => {
      if (A.isHosp(a)) {
        if (st.day >= a.hospitalUntil) {
          a.hospitalUntil = null;
          a.stats.stamina = 60;
          A.diary(a, '🌷 Xuất viện rồi! Cảm giác như được sống lại.');
          st.events.push({ type: 'discharge', aid: a.id });
        }
        return; // nằm viện: không hồi +25
      }
      // hồi thể lực qua đêm: ký túc xá tốt hồi nhiều hơn, chưa có phòng thì hồi ít
      const room = AG.Dorm.roomOf(a.id);
      a.stats.stamina = Math.min(100, a.stats.stamina + 25 + (room >= 0 ? AG.Dorm.bonus() : -5));

      // Sinh nhật (fandom mạnh tự thuê bảng quảng cáo)
      const t = U.ymd(st.day);
      if (t.d === a.dob.d && t.m === a.dob.m) {
        A.diary(a, `🎂 Sinh nhật lần thứ ${A.age(a)}! Mọi người cùng tổ chức tiệc nhỏ.`);
        A.addCloseness(a, 4);
        a.mood = Math.min(100, a.mood + 10);
        const bb = AG.Fan.birthdayBillboard(a);
        st.events.push({ type: 'birthday', aid: a.id, billboard: bb });
      }
      // Hết hạn hợp đồng
      if (a.status === 'debuted' && a.contract && st.day === a.contract.end) st.events.push({ type: 'contractEnd', aid: a.id });
      // BMI 23.0–24.9 → bắt buộc chọn phương án giảm cân
      const b = A.bmi(a);
      if (!a.diet && b >= 23 && b < 25 && st.day >= (a.bmiCooldown || 0)) {
        a.bmiCooldown = st.day + 30;
        st.events.push({ type: 'bmi', aid: a.id });
      }
      // Sự kiện ngẫu nhiên nhỏ
      if (U.chance(0.08)) randomEvent(a);
    });
    AG.Sched.prune();
    AG.Dorm.sync();
    AG.Acting.weeklyPenalty();
    AG.Acting.refresh();
    AG.Staff.refreshPools();
    AG.Jobs.dailyInvites();
    // 07:00: báo sáng tự bật lên trước mọi sự kiện khác
    AG.News.morning();
    st.events.unshift({ type: 'press' });
    AG.S.save();
    AG.bus.emit('dayStart');
  }

  function randomEvent(a) {
    const U2 = AG.U;
    const evs = [
      () => { a.stats.stamina = U2.clamp(a.stats.stamina - 10, 0, 100); A.diary(a, '🤧 Bị cảm nhẹ vì đổi thời tiết, mệt hơn mọi ngày (-10 thể lực).'); },
      () => { a.stats.vocals = Math.min(100, a.stats.vocals + 1); A.diary(a, '🎶 Nghe được một bài hát hay, ngân nga cả buổi (Thanh nhạc +1).'); },
      () => { a.stats.dance = Math.min(100, a.stats.dance + 1); A.diary(a, '🕺 Lướt mạng học được bước nhảy mới (Vũ đạo +1).'); },
      () => { A.addCloseness(a, 3); A.diary(a, `💌 Viết một tấm thiệp nhỏ cảm ơn ${AG.S.ceoFirst()}.`); },
      () => { a.rep = U2.clamp(a.rep + 1, 0, 100); A.diary(a, '🌟 Được hàng xóm khen ngoan, tiếng lành đồn xa (Danh tiếng +1).'); },
      () => { A.diary(a, `🍜 Đi ăn ${a.likes[0].toLowerCase()} với bạn cũ, tâm trạng cực tốt.`); a.stats.stamina = Math.min(100, a.stats.stamina + 5); },
    ];
    U2.pick(evs)();
  }

  return { start, setSpeed, skipDay, newDay, hospitalize };
})();
