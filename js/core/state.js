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
      staff: [{ name: 'Mai', role: 'Trợ lý', salary: 7000000 }],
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
      return state;
    } catch (e) { console.warn('Hỏng file lưu', e); return null; }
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

  return { create, save, load, reset, ceoFull, ceoFirst, artist, earn, spend, bankTx, get: () => state };
})();
