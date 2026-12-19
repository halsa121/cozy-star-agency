/* ==========================================================
 * icons.js — bộ icon pixel art 16×16 (vẽ trong art/icons.piskel)
 * thay cho emoji. Mọi emoji xuất hiện trong giao diện được tự động
 * đổi sang icon tương ứng (xem AG.Icon.watch).
 * ========================================================== */
AG.Icon = (() => {
  /* emoji → icon */
  const EMO = {
    '⚡': 'bolt', '🚑': 'medkit', '🎉': 'party', '🎊': 'party', '🥳': 'party', '♥': 'heart', '♡': 'heart-off', '❤': 'heart', '💗': 'heart', '💖': 'heart-sparkle', '💔': 'heart-broken', '💌': 'letter',
    '✨': 'sparkle', '⭐': 'star', '🌟': 'star', '📅': 'calendar', '🗓': 'calendar', '📆': 'calendar', '💬': 'chat', '🗣': 'chat', '📄': 'doc', '📋': 'doc', '🧾': 'doc', '🤝': 'sign', '✍': 'sign', '✏': 'pencil',
    '🔒': 'lock', '🎤': 'mic', '🎙': 'mic', '🎭': 'masks', '🏆': 'trophy', '👑': 'crown', '💃': 'dance', '🕺': 'dance', '👯': 'people', '🌙': 'moon', '☀': 'sun', '📱': 'phone', '⚠': 'warn', '☕': 'coffee',
    '😢': 'face-sad', '🥲': 'face-sad', '😆': 'face-happy', '😁': 'face-happy', '😊': 'face-happy', '😴': 'face-sleep', '🤧': 'face-sick', '🥰': 'face-love', '✅': 'check', '🍃': 'leaf', '🍀': 'leaf', '🌱': 'sprout', '🌷': 'flower',
    '🗺': 'map', '📍': 'pin', '🎂': 'cake', '🥗': 'salad', '🍜': 'bowl', '⚖': 'scale', '👥': 'people', '🧑': 'person', '💾': 'disk', '💸': 'money', '💰': 'coin', '🏧': 'bank', '🏦': 'bank', '🐷': 'piggy', '📸': 'camera',
    '⏭': 'ffwd', '🎲': 'dice', '🏋': 'dumbbell', '💪': 'dumbbell', '🎶': 'notes', '🎼': 'notes', '🎵': 'notes', '🎹': 'piano', '🗑': 'trash', '🏚': 'house', '🏠': 'house', '🏢': 'building', '🔄': 'refresh',
    '🧴': 'lotion', '🦷': 'tooth', '💉': 'syringe', '🏥': 'hospital', '🎬': 'clapper', '💼': 'briefcase', '🛋': 'sofa', '🎧': 'headphones', '📰': 'news', '🛍': 'bag', '⚙': 'gear', '⏳': 'hourglass', '🎁': 'gift',
    '🔥': 'fire', '🪄': 'lightstick', '📢': 'megaphone', '📣': 'megaphone', '👗': 'shirt', '👕': 'shirt', '🛏': 'bed', '🔑': 'key', '🎫': 'ticket', '🎟': 'ticket',
    '📈': 'chart', '😠': 'angry', '😡': 'angry', '🚪': 'door', '🪪': 'idcard', '💿': 'disc', '📀': 'disc', '🚚': 'car', '🚗': 'car', '🎸': 'notes', '🎪': 'party',
    '🧋': 'coffee', '👜': 'bag', '🌿': 'leaf', '📺': 'clapper', '🙄': 'face-sad', '😭': 'face-sad', '💡': 'sparkle', '📝': 'doc', '🔁': 'refresh', '🎨': 'sparkle', '👀': 'person', '😥': 'face-sad', '📨': 'letter', '🏙': 'building', '🧑‍🤝‍🧑': 'people',
    '🇻🇳': 'flag-vn', '🇰🇷': 'flag-kr', '🇯🇵': 'flag-jp', '🇹🇭': 'flag-th', '🇺🇸': 'flag-us',
  };

  /** Thẻ <img> của icon (cỡ theo CSS .ic) */
  function html(name, cls = '') {
    const src = AG.SPR.icons[name];
    return src ? `<img class="ic pix ${cls}" src="${src}" alt="" draggable="false">` : '';
  }

  /* Biểu thức bắt emoji: cặp cờ quốc gia, chuỗi ZWJ, emoji đơn (+ biến thể FE0F) */
  const RE = /(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)|[♥♡]/gu;
  const nameOf = (e) => {
    const k = e.replace(/\uFE0F/g, '');
    if (EMO[k]) return EMO[k];
    const first = [...k.split('\u200D')[0]][0];
    if (first === '🧑') return 'people';
    return EMO[first] || null;
  };
  /** Đổi emoji trong chuỗi HTML thô thành icon (dùng khi chủ động render) */
  const fromText = (s) => String(s).replace(RE, (e) => { const n = nameOf(e); return n ? html(n) : e; });

  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE']);
  const hasMapped = (t) => { RE.lastIndex = 0; let m; while ((m = RE.exec(t))) if (nameOf(m[0])) return true; return false; };
  function fixText(node) {
    const t = node.nodeValue;
    if (!t || !hasMapped(t)) return;
    const p = node.parentNode;
    if (!p) return;
    if (SKIP.has(p.nodeName) || (p.closest && p.closest('svg'))) { node.nodeValue = t.replace(RE, (m) => (nameOf(m) ? '' : m)).replace(/^\s+/, ''); return; }
    const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let out = '', last = 0;
    t.replace(RE, (m, off) => { const n = nameOf(m); if (!n) return m; out += esc(t.slice(last, off)) + html(n); last = off + m.length; return m; });
    out += esc(t.slice(last));
    const frag = document.createElement('template');
    frag.innerHTML = out;
    p.replaceChild(frag.content, node);
  }
  function scan(root) {
    if (root.nodeType === 3) return fixText(root);
    if (root.nodeType !== 1) return;
    if (root.nodeName === 'svg') return;
    for (const a of ['title', 'placeholder', 'aria-label']) {
      const v = root.getAttribute && root.getAttribute(a);
      if (v && hasMapped(v)) root.setAttribute(a, v.replace(RE, (m) => (nameOf(m) ? '' : m)).trim());
    }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(fixText);
  }
  /** Theo dõi toàn bộ trang: emoji vừa xuất hiện sẽ được thay ngay */
  function watch(root = document.body) {
    scan(root);
    new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') fixText(m.target);
        else m.addedNodes.forEach(scan);
      }
    }).observe(root, { childList: true, subtree: true, characterData: true });
  }

  return { html, fromText, watch, get names() { return Object.keys(AG.SPR.icons); }, EMO };
})();
