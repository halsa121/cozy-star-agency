/* ==========================================================
 * staff.js — nhân sự (HLV, quản lý), tuyển dụng, trụ sở (thuê / mua),
 * ký túc xá (xếp phòng).
 * ========================================================== */
AG.Staff = (() => {
  const U = AG.U, D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  const trainers = () => S().staff.filter((p) => p.type === 'trainer');
  const managers = () => S().staff.filter((p) => p.type === 'manager');
  const level = () => S().office.level;
  const capLeft = () => S().office.cap - S().artists.length;

  /** Hệ số cộng thêm xác suất tăng chỉ số khi tập (HLV giỏi nhất môn đó) */
  function trainBoost(stat) {
    return trainers().filter((p) => p.spec === stat).reduce((m, p) => Math.max(m, p.boost), 0);
  }

  /* ---------------- Quản lý ---------------- */
  /** Quản lý phụ trách nghệ sĩ (trực tiếp hoặc qua nhóm) */
  function managerOf(a) {
    const g = AG.Groups.of(a.id);
    return managers().find((m) => (m.aids || []).includes(a.id) || (g && m.gid === g.id)) || null;
  }
  const managedText = (m) => {
    if (m.gid) { const g = AG.Groups.get(m.gid); return g ? `Nhóm ${g.name}` : ''; }
    return (m.aids || []).map((id) => AG.S.artist(id)).filter(Boolean).map((a) => A.displayName(a)).join(', ');
  };
  /** Giao nghệ sĩ / nhóm cho quản lý: tối đa 2 nghệ sĩ solo/diễn viên HOẶC 1 nhóm */
  function assign(m, { aid, gid }) {
    if (gid) {
      if ((m.aids || []).length) return 'Quản lý đang phụ trách nghệ sĩ solo. Mỗi quản lý chỉ nhận 1 nhóm HOẶC tối đa 2 nghệ sĩ.';
      const other = managers().find((x) => x !== m && x.gid === gid);
      if (other) return `Nhóm này đã có quản lý ${other.name}`;
      m.gid = gid; return null;
    }
    if (m.gid) return 'Quản lý đang phụ trách một nhóm. Mỗi quản lý chỉ nhận 1 nhóm HOẶC tối đa 2 nghệ sĩ.';
    m.aids = m.aids || [];
    if (m.aids.includes(aid)) return null;
    if (m.aids.length >= D.MANAGER.maxSolo) return `Mỗi quản lý chỉ phụ trách tối đa ${D.MANAGER.maxSolo} nghệ sĩ solo / diễn viên`;
    const a = AG.S.artist(aid);
    const cur = managerOf(a);
    if (cur) return `${A.displayName(a)} đã có quản lý ${cur.name}`;
    m.aids.push(aid); return null;
  }
  function unassign(m, { aid, gid }) {
    if (gid && m.gid === gid) m.gid = null;
    if (aid) m.aids = (m.aids || []).filter((x) => x !== aid);
  }

  /* ---------------- Tuyển dụng ---------------- */
  function genStaff(type) {
    const name = U.pick(D.STAFF_NAMES);
    const gender = /^(Cô|Chị)/.test(name) ? 'F' : 'M';
    const look = AG.Avatar.randomLook(gender);
    if (type === 'manager') return { look, id: U.uid(), type, name: name.replace(/^(Thầy|Cô)/, gender === 'F' ? 'Chị' : 'Anh'), role: 'Quản lý nghệ sĩ', salary: D.MANAGER.salary + U.rand(0, 4) * 1000000, aids: [], gid: null, exp: U.rand(1, 12), gender };
    const tier = D.TRAINER_TIERS[U.chance(0.55) ? 0 : U.chance(0.7) ? 1 : 2];
    const spec = U.pick(Object.keys(D.TRAINER_SPEC));
    return { look, id: U.uid(), type, name, role: `${tier.name} ${D.TRAINER_SPEC[spec].toLowerCase()}`, spec, tier: tier.k, boost: tier.boost, salary: tier.salary, exp: U.rand(2, 20), gender };
  }
  function genFreeArtist() {
    const a = A.generate();
    AG.S.upgradeArtist(a);
    a.status = 'debuted';
    a.publicized = true;
    a.rep = U.rand(12, 55);
    a.fans = Math.round(U.randf(300, 2500) * (1 + a.rep / 15));
    a.fanH = Math.round(a.fans * U.randf(0.08, 0.2));
    ['vocals', 'dance', 'acting', 'improv'].forEach((k) => (a.stats[k] = U.clamp(a.stats[k] + U.rand(10, 30), 0, 95)));
    a.stats.visuals = U.clamp(a.stats.visuals + U.rand(5, 20), 0, 95);
    if (A.age(a) < 16) a.dob.y -= 3;
    a.from = U.chance(0.55) ? `Vừa hết hợp đồng với ${U.pick(D.OTHER_AGENCIES)}` : 'Nghệ sĩ tự do';
    a.signFee = Math.round((a.fans * 3000 + a.rep * 1500000) / 1000000) * 1000000;
    a.needLevel = a.rep >= 45 ? 3 : a.rep >= 30 ? 2 : 1;
    return a;
  }
  /** Làm mới danh sách mỗi 7 ngày (hoặc khi trả phí đăng tin) */
  function refreshPools(force) {
    const st = S(), r = st.recruit;
    if (!force && st.day - r.day < 7 && r.trainees.length) return;
    r.day = st.day;
    r.trainees = Array.from({ length: 4 }, () => AG.S.upgradeArtist(A.generate()));
    r.staff = [genStaff('trainer'), genStaff('trainer'), genStaff('trainer'), genStaff('manager'), genStaff('manager')];
    r.artists = Array.from({ length: 3 }, genFreeArtist);
  }
  function hireStaff(p) {
    const st = S();
    if (p.type === 'manager' && level() < D.MANAGER.minLevel) return `Quản lý mở khi công ty đạt cấp ${D.MANAGER.minLevel}`;
    st.staff.push(p);
    st.recruit.staff = st.recruit.staff.filter((x) => x.id !== p.id);
    return null;
  }
  function fireStaff(p) { S().staff = S().staff.filter((x) => x.id !== p.id); }

  /** Thêm người mới vào công ty (thực tập sinh / nghệ sĩ ký mới) */
  function join(a, text) {
    const st = S();
    a.joinDay = st.day;
    st.artists.push(a);
    A.diary(a, text);
    AG.Dorm.autoPlace(a);
  }
  /** Rời công ty: dọn lịch, nhóm, quản lý, phòng ký túc xá */
  function leave(a) {
    const st = S();
    st.artists = st.artists.filter((x) => x.id !== a.id);
    st.schedules = st.schedules.filter((x) => x.aid !== a.id);
    st.films = st.films.filter((f) => f.aid !== a.id);
    AG.Groups.removeArtist(a.id);
    managers().forEach((m) => unassign(m, { aid: a.id }));
    st.dorm.rooms = st.dorm.rooms.map((r) => r.filter((x) => x !== a.id));
  }

  /* ---------------- Trụ sở: thuê / mua ---------------- */
  function moveOffice(lv, buy) {
    const st = S();
    const L = D.OFFICE_LEVELS.find((x) => x.level === lv);
    if (st.artists.length > L.cap) return `Trụ sở này chỉ chứa ${L.cap} nghệ sĩ, công ty đang có ${st.artists.length}`;
    if (buy) {
      if (st.money < L.buy) return 'Không đủ tiền mua đứt tòa nhà này';
      AG.S.spend(`Mua đứt ${L.buyName}`, L.buy);
      AG.S.bankTx(`Mua bất động sản: ${L.buyName}`, -L.buy);
      st.office = { level: L.level, name: L.buyName, cap: L.cap, rent: 0, owned: true };
    } else {
      const deposit = L.rent * 2;
      if (st.money < deposit) return 'Không đủ tiền đặt cọc (2 tháng tiền thuê)';
      AG.S.spend(`Đặt cọc thuê ${L.name}`, deposit);
      AG.S.bankTx(`Đặt cọc thuê trụ sở ${L.name}`, -deposit);
      st.office = { level: L.level, name: L.name, cap: L.cap, rent: L.rent, owned: false };
    }
    AG.Dorm.sync();
    AG.News.add({ tag: 'Doanh nghiệp', hot: 30 + lv * 8, title: `${st.ceo.company} ${buy ? 'mua đứt' : 'chuyển tới'} ${st.office.name}`, body: `Công ty nâng lên cấp ${lv}, đủ chỗ cho ${L.cap} nghệ sĩ.` });
    return null;
  }

  return { trainers, managers, level, capLeft, trainBoost, managerOf, managedText, assign, unassign, refreshPools, hireStaff, fireStaff, join, leave, moveOffice, genFreeArtist };
})();

/* ==========================================================
 * Ký túc xá: chất lượng (hồi thể lực) + xếp phòng (cùng giới)
 * ========================================================== */
AG.Dorm = (() => {
  const D = AG.D;
  const S = () => AG.S.get();
  const info = () => D.DORM_LEVELS[S().dorm.level - 1];
  const roomCount = () => Math.ceil(S().office.cap / info().roomSize) + 1;
  const roomOf = (aid) => S().dorm.rooms.findIndex((r) => r.includes(aid));

  /** Đồng bộ số phòng theo sức chứa, bỏ người đã rời, xếp người chưa có phòng */
  function sync() {
    const st = S(), dm = st.dorm, size = info().roomSize;
    const ids = new Set(st.artists.map((a) => a.id));
    let rooms = (dm.rooms || []).map((r) => r.filter((x) => ids.has(x)));
    const overflow = [];
    rooms = rooms.map((r) => { overflow.push(...r.slice(size)); return r.slice(0, size); });
    while (rooms.length < roomCount()) rooms.push([]);
    while (rooms.length > roomCount() && !rooms[rooms.length - 1].length) rooms.pop();
    dm.rooms = rooms;
    overflow.forEach((id) => { const a = AG.S.artist(id); if (a) autoPlace(a); });
    st.artists.forEach((a) => { if (roomOf(a.id) < 0) autoPlace(a); });
  }
  /** Xếp vào phòng còn chỗ cùng giới tính */
  function autoPlace(a) {
    const st = S(), size = info().roomSize;
    if (roomOf(a.id) >= 0) return true;
    const sameG = (r) => r.every((id) => { const o = AG.S.artist(id); return !o || o.gender === a.gender; });
    let i = st.dorm.rooms.findIndex((r) => r.length && r.length < size && sameG(r));
    if (i < 0) i = st.dorm.rooms.findIndex((r) => !r.length);
    if (i < 0) { st.dorm.rooms.push([]); i = st.dorm.rooms.length - 1; }
    st.dorm.rooms[i].push(a.id);
    return true;
  }
  function move(aid, idx) {
    const st = S(), size = info().roomSize, a = AG.S.artist(aid);
    const room = st.dorm.rooms[idx];
    if (!room) return 'Phòng không tồn tại';
    if (room.includes(aid)) return null;
    if (room.length >= size) return 'Phòng đã đủ người';
    if (room.some((id) => AG.S.artist(id) && AG.S.artist(id).gender !== a.gender)) return 'Phòng ký túc xá chia theo giới tính';
    st.dorm.rooms = st.dorm.rooms.map((r) => r.filter((x) => x !== aid));
    st.dorm.rooms[idx].push(aid);
    return null;
  }
  function upgrade(lv) {
    const st = S(), L = D.DORM_LEVELS[lv - 1];
    if (st.money < L.price) return 'Không đủ tiền chuyển ký túc xá';
    AG.S.spend(`Chuyển ký túc xá: ${L.name}`, L.price);
    st.dorm.level = lv;
    sync();
    return null;
  }
  const bonus = () => info().bonus;
  /** Bạn cùng phòng thân nhau hơn mỗi ngày */
  function nightly() {
    S().dorm.rooms.forEach((r) => { for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) AG.Artist.addRel(r[i], r[j], 0.4); });
  }
  return { info, roomCount, roomOf, sync, autoPlace, move, upgrade, bonus, nightly };
})();
