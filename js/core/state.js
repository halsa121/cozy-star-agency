/* ==========================================================
 * state.js — trạng thái game + lưu/tải LocalStorage
 * ========================================================== */
AG.S = (() => {
  const KEY = 'cozyAgency.save.v1';
  let state = null;

  function create({ last, first, company, artists }) {
    const lvl = AG.D.OFFICE_LEVELS[0];
    state = {
      v: 1,
      ceo: { last: last.trim(), first: first.trim(), company: company.trim() },
      day: 0,
      minute: AG.D.DAY_START,
      speed: 0,
      lastSpeed: 1,
      phase: 'play', // play | summary
      money: AG.D.ECON.startMoney,
      office: { ...lvl },
      staff: [{ id: 'mai', type: 'assistant', name: 'Mai', role: 'Trợ lý', salary: 7000000 }],
      artists,
      schedules: [],
      rel: {},
      bank: { acct: '1903 ' + AG.U.rand(1000, 9999) + ' ' + AG.U.rand(1000, 9999), loan: 0, savings: 0, tx: [] },
      ledger: { income: {}, expense: {} },
      room: 'ceo',
      events: [],
      lastSummary: null,
      createdAt: Date.now(),
    };
    artists.forEach((a) => { a.joinDay = 0; AG.Artist.diary(a, `Chính thức trở thành thực tập sinh của ${state.ceo.company}! 🌱`); });
    upgrade(state);
    state.v2Intro = true;
    AG.News.add({ tag: 'Doanh nghiệp', hot: 50, title: `${state.ceo.company} chính thức thành lập`, body: `Giám đốc ${ceoFull()} đặt trụ sở đầu tiên tại một tầng hầm nhỏ, với ${artists.length} thực tập sinh.` });
    AG.News.morning();
    save();
    return state;
  }

  function save() {
    if (!state) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Lưu thất bại', e); }
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      state = JSON.parse(raw);
      state.speed = 0; // luôn dừng khi mở lại
      upgrade(state);
      return state;
    } catch (e) { console.warn('Hỏng file lưu', e); return null; }
  }

  /* -------- Nâng cấp file lưu V1 → V2 (chạy mỗi lần tải, không làm mất dữ liệu cũ) -------- */
  function upgradeArtist(a) {
    if (a.fanH == null) a.fanH = Math.round((a.fans || 0) * 0.1);
    if (a.anti == null) a.anti = 0;
    if (a.loyalty == null) a.loyalty = 30;
    if (a.fandom === undefined) a.fandom = null;
    if (a.publicized == null) a.publicized = a.status === 'debuted';
    if (a.mood == null) a.mood = 70;
    return a;
  }
  function upgrade(st) {
    const D = AG.D, uid = AG.U.uid;
    st.v = 2;
    const lv = D.OFFICE_LEVELS.find((l) => l.level === (st.office && st.office.level)) || D.OFFICE_LEVELS[0];
    const owned = !!(st.office && st.office.owned);
    st.office = { level: lv.level, name: owned ? (st.office.name || lv.buyName) : lv.name, cap: lv.cap, rent: owned ? 0 : lv.rent, owned };
    st.staff.forEach((p) => { p.id = p.id || uid(); p.type = p.type || 'assistant'; });
    if (!st.staff.some((p) => p.type === 'hr')) st.staff.push({ id: 'hr', type: 'hr', ...D.HR_NPC });
    if (!st.staff.some((p) => p.type === 'head')) st.staff.push({ id: 'head', type: 'head', ...D.HEAD_NPC });
    st.groups = st.groups || [];
    st.films = st.films || [];
    st.releases = st.releases || [];
    st.shows = st.shows || [];
    st.casting = st.casting || { day: -99, calls: [], tried: {} };
    st.jobs = st.jobs || { cool: {}, inv: {} };
    st.recruit = st.recruit || { day: -99, trainees: [], staff: [], artists: [] };
    st.dorm = st.dorm || { level: 1, rooms: [] };
    st.social = st.social || { followers: 0, posts: [], posted: {} };
    st.news = st.news || [];
    st.press = st.press || [];
    st.artists.forEach(upgradeArtist);
    return st;
  }

  function reset() { localStorage.removeItem(KEY); state = null; }

  const ceoFull = () => `${state.ceo.last} ${state.ceo.first}`.trim();
  const ceoFirst = () => state.ceo.first;
  const artist = (id) => state.artists.find((a) => a.id === id);

  /* Thu chi trong ngày */
  function earn(label, amt) {
    if (!amt) return;
    state.money += amt;
    state.ledger.income[label] = (state.ledger.income[label] || 0) + amt;
  }
  function spend(label, amt) {
    if (!amt) return;
    state.money -= amt;
    state.ledger.expense[label] = (state.ledger.expense[label] || 0) + amt;
  }
  function bankTx(text, amt) {
    state.bank.tx.unshift({ day: state.day, min: state.minute, text, amt });
    state.bank.tx = state.bank.tx.slice(0, 60);
  }

  return { create, upgrade, upgradeArtist, save, load, reset, ceoFull, ceoFirst, artist, earn, spend, bankTx, get: () => state };
})();
