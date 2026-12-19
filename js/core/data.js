/* ==========================================================
 * data.js — dữ liệu tĩnh: tên, quê quán, tài năng, hoạt động…
 * ========================================================== */
AG.D = {
  STAT_KEYS: ['stamina', 'vocals', 'dance', 'improv', 'acting', 'visuals'],
  STAT_NAMES: { stamina: 'Thể lực', vocals: 'Thanh nhạc', dance: 'Vũ đạo', improv: 'Ứng biến', acting: 'Diễn xuất', visuals: 'Ngoại hình' },
  STAT_ICONS: { stamina: '⚡', vocals: '🎤', dance: '💃', improv: '💬', acting: '🎭', visuals: '✨' },
  STAT_COLORS: { stamina: '#F7B267', vocals: '#F497B6', dance: '#8FD3B6', improv: '#F6D76B', acting: '#B9A6E8', visuals: '#86C5F0' },
  /* Danh hiệu khi chỉ số đạt 100 */
  STAT_TITLES: { vocals: 'Giọng hát thiên thần', dance: 'Vũ vương' },

  TALENTS: {
    pitch: { name: 'Cảm âm thiên phú', icon: '🎼', stats: ['vocals'], desc: 'Luyện thanh có thể tăng tới +2.' },
    stage: { name: 'Bản năng sân khấu', icon: '🌟', stats: ['dance'], desc: 'Tập nhảy có thể tăng tới +2.' },
    method: { name: 'Nhập vai xuất thần', icon: '🎭', stats: ['acting'], desc: 'Tập diễn có thể tăng tới +2.' },
    silver: { name: 'Khéo ăn khéo nói', icon: '🗣️', stats: ['improv'], desc: 'Tập ứng biến có thể tăng tới +2, dễ thân với sếp hơn.' },
    musical: { name: 'Tư duy âm nhạc', icon: '🎹', stats: ['vocals', 'dance'], desc: 'Thanh nhạc và vũ đạo đều có thể tăng tới +2.' },
    iron: { name: 'Sức bền dẻo dai', icon: '💪', stats: ['stamina'], desc: 'Tốn ít thể lực hơn, hồi phục nhanh hơn.' },
    camera: { name: 'Hút ống kính', icon: '📸', stats: ['visuals'], desc: 'Chăm sóc ngoại hình hiệu quả hơn, hút fan hơn.' },
  },

  MBTI: ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'],
  TRAITS: ['Hoạt bát', 'Trầm tính', 'Lạc quan', 'Cầu toàn', 'Hài hước', 'Nhút nhát', 'Tự tin', 'Chăm chỉ', 'Mơ mộng', 'Thẳng thắn', 'Tinh nghịch', 'Điềm đạm', 'Nhạy cảm', 'Lém lỉnh', 'Ấm áp', 'Bướng bỉnh'],
  LIKES: ['Trà sữa', 'Mèo', 'Cún con', 'Đọc truyện', 'Chơi game', 'Nấu ăn', 'Ngày mưa', 'Bánh tráng trộn', 'K-pop', 'Bóng rổ', 'Chụp ảnh', 'Cà phê muối', 'Đi biển', 'Vẽ tranh', 'Đi gym', 'Phở bò', 'Hát karaoke'],
  DISLIKES: ['Dậy sớm', 'Côn trùng', 'Rau mùi', 'Đồ cay', 'Chỗ ồn ào', 'Trời nóng', 'Chờ đợi', 'Bị chê', 'Phim kinh dị', 'Nói dối', 'Sầu riêng', 'Tăng ca', 'Kẹt xe'],

  VN: {
    surnames: ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'],
    middleM: ['Văn', 'Đức', 'Minh', 'Quang', 'Hữu', 'Gia', 'Thành', 'Hoàng', 'Anh', 'Bảo'],
    middleF: ['Thị', 'Ngọc', 'Thu', 'Bảo', 'Khánh', 'Phương', 'Mai', 'Thanh', 'Gia', 'Minh'],
    givenM: ['Huy', 'Khang', 'Phúc', 'Nam', 'Long', 'Tuấn', 'Kiên', 'Duy', 'Hiếu', 'Sơn', 'Đạt', 'Quân', 'Vinh', 'Khoa', 'Thịnh', 'Lâm'],
    givenF: ['Linh', 'Anh', 'Trang', 'Vy', 'Ngân', 'Hà', 'My', 'Thảo', 'Chi', 'Nhi', 'Hân', 'Quỳnh', 'Yến', 'Trâm', 'Như', 'Tiên'],
    hometowns: ['Hà Nội – quận Cầu Giấy', 'Hà Nội – quận Hoàn Kiếm', 'TP. Hồ Chí Minh – Quận 3', 'TP. Hồ Chí Minh – quận Bình Thạnh', 'Đà Nẵng – quận Hải Châu', 'Huế – phường Vĩnh Ninh',
      'Hải Phòng – quận Lê Chân', 'Cần Thơ – quận Ninh Kiều', 'Khánh Hòa – TP. Nha Trang', 'Lâm Đồng – TP. Đà Lạt', 'Bình Định – TP. Quy Nhơn', 'Nghệ An – TP. Vinh',
      'Quảng Ninh – TP. Hạ Long', 'Đắk Lắk – TP. Buôn Ma Thuột', 'Đồng Nai – TP. Biên Hòa', 'Bà Rịa - Vũng Tàu – TP. Vũng Tàu', 'Quảng Nam – TP. Hội An'],
  },
  FOREIGN: [
    { nat: 'Hàn Quốc', lang: 'Tiếng Hàn', flag: '🇰🇷',
      m: ['Kim Min-jun', 'Park Ji-hoon', 'Lee Seo-jun', 'Choi Woo-jin'], f: ['Kim Ha-eun', 'Park Seo-yeon', 'Lee Ji-woo', 'Han Yu-na'],
      towns: ['Seoul – quận Mapo', 'Busan – quận Haeundae', 'Daegu – quận Suseong'] },
    { nat: 'Nhật Bản', lang: 'Tiếng Nhật', flag: '🇯🇵',
      m: ['Sato Haruto', 'Tanaka Ren', 'Suzuki Sota'], f: ['Tanaka Yuki', 'Sato Hina', 'Ito Mio'],
      towns: ['Tokyo – quận Shibuya', 'Osaka – quận Namba', 'Fukuoka – quận Hakata'] },
    { nat: 'Thái Lan', lang: 'Tiếng Thái', flag: '🇹🇭',
      m: ['Nattapong Srisuk', 'Thanawat Chaiya'], f: ['Kanokwan Chai', 'Pimchanok Sae-lim'],
      towns: ['Bangkok – quận Sukhumvit', 'Chiang Mai – quận Nimman'] },
    { nat: 'Mỹ (Việt kiều)', lang: 'Tiếng Anh', flag: '🇺🇸',
      m: ['Kevin Trần', 'Daniel Nguyễn', 'Ethan Lê'], f: ['Emily Phạm', 'Sophia Võ', 'Chloe Đặng'],
      towns: ['California – Westminster', 'Texas – Houston', 'Washington – Seattle'] },
  ],
  EXTRA_LANGS: ['Tiếng Anh', 'Tiếng Hàn', 'Tiếng Nhật', 'Tiếng Trung'],

  /* ---------- Hoạt động (lịch trình) ----------
   * type: train | rest | idle | care | job
   * cost: thể lực mất mỗi buổi; fee: học phí mỗi buổi
   */
  ACTIVITIES: {
    idle: { name: 'Tự do', short: 'Tự do', icon: '🍃', type: 'idle', room: 'lounge', color: '#E9E4DA' },
    vocal: { name: 'Luyện thanh nhạc', short: 'Thanh nhạc', icon: '🎤', type: 'train', room: 'vocal', stat: 'vocals', cost: 6, fee: 100000, color: '#FFC9D9' },
    dance: { name: 'Tập vũ đạo', short: 'Vũ đạo', icon: '💃', type: 'train', room: 'dance', stat: 'dance', cost: 8, fee: 100000, color: '#BDEBD5' },
    acting: { name: 'Tập diễn xuất', short: 'Diễn xuất', icon: '🎭', type: 'train', room: 'acting', stat: 'acting', cost: 5, fee: 100000, color: '#D9CCF6' },
    improv: { name: 'Tập ứng biến', short: 'Ứng biến', icon: '💬', type: 'train', room: 'improv', stat: 'improv', cost: 5, fee: 80000, color: '#FCEBA6' },
    rest: { name: 'Nghỉ ngơi', short: 'Nghỉ', icon: '😴', type: 'rest', room: 'lounge', regen: 8, color: '#CDE8F6' },
    derma: { name: 'Da liễu & tạo kiểu', short: 'Da liễu', icon: '🧴', type: 'care', days: 1, price: 3000000, gain: [1, 2], minAge: 0, color: '#FFE0C7' },
    braces: { name: 'Niềng răng', short: 'Niềng răng', icon: '🦷', type: 'care', days: 2, price: 35000000, gain: [2, 3], minAge: 0, color: '#FFE0C7' },
    veneers: { name: 'Bọc răng sứ', short: 'Răng sứ', icon: '😁', type: 'care', days: 5, price: 60000000, gain: [3, 5], minAge: 18, color: '#FFE0C7' },
    botox: { name: 'Tiêm filler / Botox', short: 'Filler', icon: '💉', type: 'care', days: 3, price: 15000000, gain: [2, 3], minAge: 18, color: '#FFE0C7' },
    surgery: { name: 'Phẫu thuật thẩm mỹ', short: 'PTTM', icon: '🏥', type: 'care', days: 30, price: 150000000, gain: [6, 10], minAge: 18, color: '#FFE0C7' },
    j_cafe: { name: 'Hát phòng trà', short: 'Phòng trà', icon: '☕', type: 'job', stat: 'vocals', base: 450000, cost: 7, color: '#FFD59E' },
    j_event: { name: 'Nhảy sự kiện', short: 'Sự kiện', icon: '🎉', type: 'job', stat: 'dance', base: 450000, cost: 9, color: '#FFD59E' },
    j_extra: { name: 'Đóng vai phụ', short: 'Vai phụ', icon: '🎬', type: 'job', stat: 'acting', base: 550000, cost: 7, color: '#FFD59E' },
    j_mc: { name: 'Dẫn MC sự kiện', short: 'MC', icon: '🎙️', type: 'job', stat: 'improv', base: 550000, cost: 7, color: '#FFD59E' },
    j_model: { name: 'Chụp ảnh mẫu', short: 'Ảnh mẫu', icon: '📸', type: 'job', stat: 'visuals', base: 650000, cost: 6, color: '#FFD59E' },
    /* V2 – lịch trình đặc biệt (không xếp tay; đi kèm dữ liệu sc.gig) */
    gig: { name: 'Lịch trình đối tác', short: 'Đối tác', icon: '📋', type: 'gig', room: 'out', cost: 6, color: '#FFD59E' },
    record: { name: 'Thu âm & quay MV', short: 'Thu âm', icon: '🎧', type: 'gig', room: 'vocal', cost: 5, stat: 'vocals', color: '#FFC9D9' },
    show: { name: 'Biểu diễn', short: 'Biểu diễn', icon: '🎤', type: 'gig', room: 'out', cost: 10, stat: 'dance', color: '#F7C6D6' },
    audition: { name: 'Thử vai', short: 'Thử vai', icon: '🎬', type: 'gig', room: 'acting', cost: 5, stat: 'acting', color: '#D9CCF6' },
    film: { name: 'Quay phim', short: 'Quay phim', icon: '🎬', type: 'film', room: 'out', cost: 6, stat: 'acting', color: '#D9CCF6' },
    cinetour: { name: 'Cine Tour', short: 'Cine Tour', icon: '🎫', type: 'film', room: 'out', cost: 5, stat: 'improv', color: '#FCEBA6' },
  },
  ACT_GROUPS: [
    { title: 'Luyện tập', keys: ['vocal', 'dance', 'acting', 'improv'] },
    { title: 'Thư giãn', keys: ['rest'] },
    { title: 'Chăm sóc ngoại hình', keys: ['derma', 'braces', 'veneers', 'botox', 'surgery'] },
    { title: 'Đi làm (đã ra mắt)', keys: ['j_cafe', 'j_event', 'j_extra', 'j_mc', 'j_model'] },
  ],

  /* ---------- Phòng trong công ty ---------- */
  ROOMS: {
    ceo: { name: 'Phòng CEO', icon: '💼' },
    vocal: { name: 'Phòng luyện thanh', icon: '🎤' },
    dance: { name: 'Phòng tập nhảy', icon: '💃' },
    acting: { name: 'Phòng diễn xuất', icon: '🎭' },
    improv: { name: 'Phòng ứng biến', icon: '💬' },
    lounge: { name: 'Phòng nghỉ', icon: '🛋️' },
  },

  /* 5 cấp trụ sở: thuê (trả tiền thuê hằng tháng) hoặc mua đứt (hết tiền thuê) */
  OFFICE_LEVELS: [
    { level: 1, name: 'Tầng hầm chật chội', rent: 8000000, cap: 2, buy: 0, buyName: '' },
    { level: 2, name: 'Văn phòng nhỏ phố Huế', rent: 25000000, cap: 5, buy: 3500000000, buyName: 'Nhà phố 4 tầng phố Huế' },
    { level: 3, name: 'Tòa nhà 3 tầng Cầu Giấy', rent: 60000000, cap: 8, buy: 9000000000, buyName: 'Tòa nhà 3 tầng Cầu Giấy (sổ hồng)' },
    { level: 4, name: 'Tòa nhà riêng Thảo Điền', rent: 120000000, cap: 11, buy: 22000000000, buyName: 'Tòa nhà 7 tầng Thảo Điền' },
    { level: 5, name: 'Cozy Tower', rent: 250000000, cap: 15, buy: 50000000000, buyName: 'Cozy Tower – trụ sở 20 tầng' },
  ],

  ECON: {
    startMoney: 100000000,
    allowance: 1500000,      // sinh hoạt phí / người / tháng
    hospitalFee: 10000000,
    hospitalDays: 30,
    debutFee: 15000000,
    debutMinDays: 30,
    loanRate: 0.012,
    saveRate: 0.005,
    loanLimit: 500000000,
  },

  SESSIONS: [8 * 60, 11 * 60, 14 * 60, 17 * 60], // 4 buổi mỗi ngày
  DAY_START: 7 * 60,
  DAY_END: 22 * 60,

  /* App điện thoại */
  APPS: [
    { key: 'calendar', name: 'Lịch', icon: '📅', bg: '#FFC9D9' },
    { key: 'bank', name: 'Ngân hàng', icon: '🏦', bg: '#BDEBD5' },
    { key: 'company', name: '', icon: '⭐', bg: '#FCEBA6' },
    { key: 'social', name: 'Phở bò', icon: '🍜', bg: '#FFE0C7' },
    { key: 'press', name: 'Báo chí', icon: '📰', bg: '#E9E4DA' },
    { key: 'recruit', name: 'Tuyển dụng', icon: '🪪', bg: '#D2ECFA' },
    { key: 'estate', name: 'Bất động sản', icon: '🔑', bg: '#FDF0B0' },
    { key: 'dorm', name: 'Ký túc xá', icon: '🛏️', bg: '#E1D6FA' },
    { key: 'groups', name: 'Nhóm nhạc', icon: '👯', bg: '#FFD3E0' },
    { key: 'studio', name: 'Âm nhạc', icon: '🎧', bg: '#C7EEDD' },
    { key: 'casting', name: 'Diễn xuất', icon: '🎬', bg: '#D9CCF6' },
    { key: 'settings', name: 'Cài đặt', icon: '⚙️', bg: '#F2EDE4' },
  ],
};
