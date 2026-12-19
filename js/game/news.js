/* ==========================================================
 * news.js — Báo chí hằng ngày (AG.News) & mạng xã hội Phở bò (AG.Social)
 * ========================================================== */
AG.News = (() => {
  const U = AG.U, D = AG.D;
  const S = () => AG.S.get();

  /** Ghi một tin trong ngày → lên số báo 07:00 sáng mai. hot 0–100 */
  function add({ tag = 'Giải trí', title, body = '', hot = 30 }) {
    S().news.push({ id: U.uid(), day: S().day, tag, title, body, hot: Math.round(hot + U.rand(-3, 3)) });
  }

  /** Lên khuôn số báo sáng nay: tin giật gân nhất luôn đứng đầu */
  function morning() {
    const st = S();
    const items = st.news.slice();
    U.pickN(D.NEWS_FILLER, 3).forEach(([tag, title]) => items.push({ id: U.uid(), tag, title, body: '', hot: U.rand(5, 25), filler: true }));
    items.sort((a, b) => b.hot - a.hot);
    st.press.unshift({ day: st.day, items: items.slice(0, 12) });
    st.press = st.press.slice(0, 7);
    st.news = [];
  }
  const latest = () => S().press[0] || null;

  return { add, morning, latest };
})();

AG.Social = (() => {
  const U = AG.U, D = AG.D, F = () => AG.Fan;
  const S = () => AG.S.get();

  const KINDS = {
    publicize: { name: 'Công khai thực tập sinh', icon: '📢', mul: 1.4 },
    daily: { name: 'Ảnh đời thường', icon: '📸', mul: 1 },
    teaser: { name: 'Teaser sắp phát hành', icon: '💿', mul: 1.3 },
    thanks: { name: 'Cảm ơn người hâm mộ', icon: '💌', mul: 0.9 },
    notice: { name: 'Thông báo công ty', icon: '📣', mul: 0.8 },
  };

  /** Tài khoản đăng: 'co' (công ty), id nghệ sĩ hoặc id nhóm */
  const entityOf = (by) => (by === 'co' ? null : AG.S.artist(by) || (S().groups || []).find((g) => g.id === by) || null);
  const nameOf = (by) => (by === 'co' ? S().ceo.company : (() => { const e = entityOf(by); return e ? F().nameOf(e) : '???'; })());
  const postedToday = (by) => S().social.posted[by] === S().day;

  /** Tương tác mục tiêu: lúc còn vô danh có thể là 0 like, 0 share, 0 bình luận */
  function target(e, mul) {
    const st = S();
    let reach;
    if (!e) reach = st.social.followers * 0.06;
    else reach = (F().casual(e) * 0.03 + e.fanH * 0.35) * F().loyaltyMul(e);
    reach *= mul * U.randf(0.7, 1.3);
    const likes = Math.floor(reach);
    const shares = Math.floor(likes * U.randf(0.03, 0.1));
    const nCom = Math.floor(likes * U.randf(0.01, 0.04));
    const anti = e ? e.anti / Math.max(1, e.fans + e.anti) : 0;
    const comments = [];
    for (let i = 0; i < Math.min(nCom, 4); i++) {
      const isAnti = U.chance(anti * 1.5);
      const pool = isAnti ? D.COMMENTS.anti : e && e.fandom && U.chance(0.5) ? D.COMMENTS.loyal : D.COMMENTS.fan;
      comments.push({ u: U.pick(D.HANDLES), t: U.pick(pool), anti: isAnti });
    }
    return { likes, shares, comments: nCom, list: comments };
  }

  /**
   * Đăng bài. opts: { by, kind, about (aid/rid), text }
   * Trả về bài viết hoặc chuỗi lỗi.
   */
  function post({ by, kind, about, text }) {
    const st = S();
    if (postedToday(by)) return 'Tài khoản này đã đăng bài hôm nay rồi';
    const K = KINDS[kind];
    const e = entityOf(by);
    const t = target(e, K.mul);
    const p = { id: U.uid(), day: st.day, min: st.minute, by, kind, about: about || null, text: text || '', likes: 0, shares: 0, comments: 0, t, list: [] };

    if (kind === 'publicize') {
      const a = AG.S.artist(about);
      if (!a || a.status !== 'trainee' || a.publicized) return 'Chỉ công khai được thực tập sinh chưa công khai';
      a.publicized = true;
      const g = F().add(a, F().pr(st.social.followers * 0.02 * U.randf(0.5, 1.5) + a.stats.visuals / 40), 0.1);
      AG.Artist.diary(a, `📢 Được công ty công khai trên Phở bò! ${g ? `Có ${g} người theo dõi đầu tiên.` : 'Chưa ai để ý lắm… nhưng không sao!'}`);
      AG.News.add({ tag: 'Tân binh', hot: 28 + Math.min(30, g), title: `${st.ceo.company} công khai thực tập sinh ${AG.Artist.displayName(a)}`, body: `Gương mặt mới ${AG.Artist.age(a)} tuổi đến từ ${a.hometown}.` });
    } else if (kind === 'teaser') {
      const r = st.releases.find((x) => x.id === about);
      if (!r || r.status !== 'prod') return 'Không có sản phẩm nào sắp phát hành';
      r.teased = true;
    }
    if (e) {
      if (kind === 'daily') { F().loyal(e, 1); F().add(e, F().pr(t.likes * 0.03), 0.05); }
      if (kind === 'thanks') F().loyal(e, 2);
      if (kind === 'teaser') F().loyal(e, 1);
    }
    st.social.followers += F().pr(t.likes * 0.05);
    st.social.posted[by] = st.day;
    st.social.posts.unshift(p);
    st.social.posts = st.social.posts.slice(0, 40);
    grow(0.35);
    return p;
  }

  /** Tương tác tăng dần theo thời gian */
  function grow(rate = 0.5) {
    S().social.posts.forEach((p) => {
      if (S().day - p.day > 3) return;
      ['likes', 'shares', 'comments'].forEach((k) => { p[k] = Math.min(p.t[k], p[k] + Math.ceil((p.t[k] - p[k]) * rate)); });
      const shown = Math.min(p.t.list.length, p.comments);
      p.list = p.t.list.slice(0, shown);
    });
  }
  /** Người theo dõi tài khoản công ty tăng nhẹ mỗi ngày theo tổng fan */
  function dailyFollowers() {
    const st = S();
    const total = F().entities().reduce((s, e) => s + (e.fans || 0), 0);
    st.social.followers += F().pr(total * 0.0008);
  }

  return { KINDS, entityOf, nameOf, postedToday, post, grow, dailyFollowers };
})();
