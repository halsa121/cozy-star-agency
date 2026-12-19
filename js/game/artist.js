/* ==========================================================
 * artist.js — tạo nghệ sĩ ngẫu nhiên + các hàm tiện ích
 * ========================================================== */
AG.Artist = (() => {
  const { rand, randf, pick, pickN, chance, clamp, uid } = AG.U;
  const D = AG.D;

  function genName(gender) {
    if (chance(0.22)) {
      const f = pick(D.FOREIGN);
      return { name: pick(gender === 'F' ? f.f : f.m), nat: f.nat, flag: f.flag, town: pick(f.towns), lang: f.lang };
    }
    const V = D.VN;
    const name = `${pick(V.surnames)} ${pick(gender === 'F' ? V.middleF : V.middleM)} ${pick(gender === 'F' ? V.givenF : V.givenM)}`;
    return { name, nat: 'Việt Nam', flag: '🇻🇳', town: pick(V.hometowns), lang: 'Tiếng Việt' };
  }

  function generate(opts = {}) {
    const gender = opts.gender || (chance(0.5) ? 'F' : 'M');
    const n = genName(gender);
    const age = rand(13, 24);
    const bm = rand(1, 12), bd = rand(1, 28);
    // tuổi tính tại 01/01/2026 → năm sinh
    const by = 2026 - age - 1 + (bm === 1 && bd === 1 ? 1 : 0);
    const height = gender === 'F' ? rand(150, 172) : rand(160, 186);
    // đa số BMI 17–22.4, thỉnh thoảng 22.5–24.2 (có thể kích hoạt sự kiện giảm cân)
    const bmi = chance(0.2) ? randf(22.5, 24.2) : randf(17.2, 22.4);
    const weight = Math.round(bmi * (height / 100) ** 2 * 10) / 10;

    const langs = [n.lang];
    if (n.nat !== 'Việt Nam') langs.push('Tiếng Việt');
    D.EXTRA_LANGS.forEach((l) => { if (!langs.includes(l) && chance(l === 'Tiếng Anh' ? 0.45 : 0.12)) langs.push(l); });

    const tCount = chance(0.35) ? 0 : chance(0.75) ? 1 : 2;
    const talents = pickN(Object.keys(D.TALENTS), tCount);

    const base = () => rand(8, 45);
    const stats = { stamina: rand(70, 100), vocals: base(), dance: base(), improv: base(), acting: base(), visuals: rand(25, 65) };
    talents.forEach((t) => D.TALENTS[t].stats.forEach((st) => { if (st !== 'stamina') stats[st] = clamp(stats[st] + rand(6, 14), 0, 100); }));

    const likes = pickN(D.LIKES, rand(1, 2));
    const dislikes = pickN(D.DISLIKES, rand(1, 2));
    const look = opts.look || AG.Avatar.randomLook(gender);

    return {
      id: uid(), realName: n.name, stageName: '', gender,
      dob: { d: bd, m: bm, y: by }, nationality: n.nat, flag: n.flag, hometown: n.town,
      height, weight, traits: pickN(D.TRAITS, rand(1, 2)), likes, dislikes, mbti: pick(D.MBTI),
      talents, languages: langs, rep: rand(3, 15), fans: 0, stats, titles: [], look,
      status: 'trainee', joinDay: 0, debutDay: null, contract: null,
      closeness: rand(0, 8), diary: [], hospitalUntil: null, diet: null, bmiCooldown: 0,
      talkedDay: -1, warnDay: -1, dayLog: null,
    };
  }

  /** Bộ 6 ứng viên ban đầu – luôn có 2 nhân vật vẽ bằng PixelLab (chàng trai gym, cô gái váy tím) */
  function candidates() {
    const list = [];
    list.push(generate({ gender: 'M', look: AG.Avatar.gymBoyLook() }));
    list.push(generate({ gender: 'F', look: AG.Avatar.lavenderGirlLook() }));
    for (let i = 0; i < 4; i++) list.push(generate());
    return AG.U.shuffle(list);
  }

  /* -------- tiện ích -------- */
  const displayName = (a) => (a.stageName && a.stageName.trim()) || a.realName;
  const firstName = (a) => {
    const parts = displayName(a).split(' ');
    return a.stageName ? a.stageName : parts[parts.length - 1];
  };

  function age(a, day = AG.S.get() ? AG.S.get().day : 0) {
    const t = AG.U.ymd(day);
    let ag = t.y - a.dob.y;
    if (t.m < a.dob.m || (t.m === a.dob.m && t.d < a.dob.d)) ag--;
    return ag;
  }
  const bmi = (a) => a.weight / ((a.height / 100) ** 2); // chỉ dùng ngầm, không hiển thị
  const hearts = (v) => clamp(1 + Math.floor(v / 20), 1, 6);
  const heartLabel = (h) => (h >= 6 ? 'Tri kỷ / Người thương' : h >= 4 ? 'Thân thiết' : h >= 2 ? 'Hơi thân' : 'Người quen');
  const hasTalentFor = (a, stat) => a.talents.some((t) => D.TALENTS[t].stats.includes(stat));
  const isHosp = (a) => a.hospitalUntil != null;

  function diary(a, text) {
    const S = AG.S.get();
    a.diary.unshift({ day: S ? S.day : 0, text });
    a.diary = a.diary.slice(0, 80);
  }

  /* -------- quan hệ giữa các nghệ sĩ -------- */
  const relKey = (a, b) => [a, b].sort().join('|');
  const getRel = (a, b) => AG.S.get().rel[relKey(a, b)] || 0;
  function addRel(a, b, v) {
    const S = AG.S.get(), k = relKey(a, b);
    S.rel[k] = clamp((S.rel[k] || 0) + v, 0, 100);
  }
  function addCloseness(a, v) { a.closeness = clamp(a.closeness + v, 0, 100); }

  /* -------- lời thoại (gọi CEO bằng TÊN) -------- */
  function speak(a) {
    const F = AG.S.get() ? AG.S.ceoFirst() : 'sếp';
    const h = hearts(a.closeness);
    if (isHosp(a)) return pick([`Em xin lỗi vì làm ${F} lo nha... em sẽ mau khỏe lại thôi.`, `Đồ ăn bệnh viện nhạt ghê ${F} ơi 🥲`, `${F} ghé thăm em hả? Vui quá trời luôn!`]);
    if (a.stats.stamina <= 20) return pick([`${F} ơi... em mệt xỉu rồi, cho em nghỉ xíu được không?`, `Chân em run hết trơn rồi nè ${F}...`, `Em hơi chóng mặt... chắc phải ngủ một giấc thôi.`]);
    const pool = [
      `${F} ơi, hôm nay em sẽ cố hết sức!`,
      `Em vừa nạp ${a.likes[0].toLowerCase()} xong, năng lượng đầy bình rồi nè~`,
      `Nói nhỏ ${F} nghe nè, em sợ ${a.dislikes[0].toLowerCase()} lắm luôn á.`,
    ];
    if (a.status === 'trainee') pool.push(`${F} ơi, chừng nào em được ra mắt vậy? Em hồi hộp quá!`, `Em sẽ tập thật chăm để không phụ lòng ${F}!`);
    else pool.push(`Hôm qua có fan nhắn tin cho em dễ thương cực ${F} ơi!`, `Lên sân khấu vui ghê, cảm ơn ${F} đã tin em nha.`);
    if (h >= 4) pool.push(`Có ${F} ở đây là em yên tâm lắm.`, `${F} ăn trưa chưa? Em để dành bánh cho ${F} nè!`);
    if (h >= 6) pool.push(`Với em, ${F} là người quan trọng nhất đó... biết chưa? 💗`);
    return pick(pool);
  }

  function talkReply(a) {
    const F = AG.S.ceoFirst();
    return pick([`Hihi, được ${F} hỏi han là em vui cả ngày luôn!`, `Dạ em ổn mà, ${F} đừng lo nha~`, `${F} kể chuyện vui ghê, em cười đau bụng luôn 😆`,
      `Cảm ơn ${F} đã để ý tới em nhiều vậy.`, `Lần sau ${F} đi ${a.likes[0].toLowerCase()} với em nha?`]);
  }

  /** Thời gian thực tập / hợp đồng */
  function termLine(a) {
    const S = AG.S.get();
    if (a.status === 'trainee') return { label: 'Thời gian thực tập', value: AG.U.fmtDuration(S.day - a.joinDay + 1) };
    const left = a.contract.end - S.day;
    return { label: 'Hợp đồng còn lại', value: left > 0 ? AG.U.fmtDuration(left) : 'Đã hết hạn' };
  }

  return { generate, candidates, displayName, firstName, age, bmi, hearts, heartLabel, hasTalentFor, isHosp, diary,
    getRel, addRel, addCloseness, speak, talkReply, termLine };
})();
