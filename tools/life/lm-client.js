// ===== 生活數學（生活芽每天 4 題：看時鐘、認錢幣、買東西、看月曆）=====
// 一年級（g1）和三年級（g3）各自出題；同一天、同一個年級題目一樣（跟算算芽一樣用日期當種子）。
// 中文字的注音在 LMZ（由 tools/life/lm_build.py 產生）；數字不標注音。
const LM_N = 4;
const LM_TYPES = ["clk", "coin", "buy", "cal"];
const LM_ICON = { clk: "🕒", coin: "💰", buy: "🛒", cal: "📅" };
const LM_KIND = { clk: "看時鐘", coin: "認錢幣", buy: "買東西", cal: "看月曆" };
// 字串依「數字／空白／算式符號」切段，每段中文查 LMZ；數字不標注音
const LM_NUMRE = /([0-9 :+=.,−×]+)/;
function lmZ(s) {
  let z = [];
  for (const part of String(s).split(LM_NUMRE)) {
    if (!part) continue;
    const hit = LM_NUMRE.test(part) && part.replace(LM_NUMRE, "") === "" ? null : LMZ[part];
    z = z.concat(hit == null ? Array.from(part).map(() => "") : hit.split("|"));
  }
  return { t: String(s), z: z };
}
function lmJ() {
  let t = "", z = [];
  for (const p0 of arguments) {
    let p = p0;
    if (typeof p === "number") p = String(p);
    if (typeof p === "string") p = /^[0-9 :+=.,−×]*$/.test(p) ? { t: p, z: Array.from(p).map(() => "") } : lmZ(p);
    t += p.t; z = z.concat(Array.isArray(p.z) ? p.z : String(p.z).split("|"));
  }
  return { t: t, z: z };
}
function lmKey(o) { return o.html || o.t; }
function lmShuf(r, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
// 正確答案 ok 加兩個不重複的錯誤選項，打亂後回傳 {o, a}
function lmOpts(r, ok, wrongs) {
  const seen = new Set([lmKey(ok)]), o = [ok];
  for (const w of wrongs) { if (!w || o.length >= 3) continue; const k = lmKey(w); if (seen.has(k)) continue; seen.add(k); o.push(w); }
  const sh = lmShuf(r, o.map((x, i) => i));
  return { o: sh.map(i => o[i]), a: sh.indexOf(0) };
}
function lmRi(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
function lmPick(r, a) { return a[Math.floor(r() * a.length)]; }

// ---- 畫圖：時鐘、錢幣、鈔票、價錢牌、月曆 ----
function lmClock(h, m, sz) {
  sz = sz || 200; const c = 100, P = Math.PI / 180;
  let s = '<svg class="lm-clk" viewBox="0 0 200 200" width="' + sz + '" height="' + sz + '" aria-hidden="true">';
  s += '<circle cx="100" cy="100" r="94" fill="#fff" stroke="#26396B" stroke-width="6"/>';
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * P, r1 = i % 5 ? 84 : 78, r2 = 89;
    s += '<line x1="' + (c + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (c - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (c + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (c - r2 * Math.cos(a)).toFixed(1) + '" stroke="#26396B" stroke-width="' + (i % 5 ? 1.5 : 3.5) + '"/>';
  }
  for (let i = 1; i <= 12; i++) { const a = i * 30 * P; s += '<text x="' + (c + 63 * Math.sin(a)).toFixed(1) + '" y="' + (c - 63 * Math.cos(a) + 8).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="700" fill="#26396B" font-family="system-ui,sans-serif">' + i + '</text>'; }
  const ha = ((h % 12) + m / 60) * 30 * P, ma = m * 6 * P;
  s += '<line x1="100" y1="100" x2="' + (c + 42 * Math.sin(ha)).toFixed(1) + '" y2="' + (c - 42 * Math.cos(ha)).toFixed(1) + '" stroke="#D0504F" stroke-width="10" stroke-linecap="round"/>';
  s += '<line x1="100" y1="100" x2="' + (c + 72 * Math.sin(ma)).toFixed(1) + '" y2="' + (c - 72 * Math.cos(ma)).toFixed(1) + '" stroke="#2F6FB5" stroke-width="6" stroke-linecap="round"/>';
  return s + '<circle cx="100" cy="100" r="8" fill="#26396B"/></svg>';
}
const LM_COIN = { 1: { r: 19, f: "#DDA46C", s: "#9A5E2A" }, 5: { r: 23, f: "#D8DCE2", s: "#77808B" }, 10: { r: 27, f: "#E6E9ED", s: "#77808B", ring: 1 }, 50: { r: 31, f: "#F0D47C", s: "#A9801C", ring: 1 } };
const LM_BILL = { 100: { f: "#F6CBC7", s: "#B8423E" }, 500: { f: "#E6CFAE", s: "#83582E" }, 1000: { f: "#CADCF3", s: "#355F96" } };
function lmMoney(v) {
  if (LM_BILL[v]) { const b = LM_BILL[v]; return '<svg class="lm-bill" viewBox="0 0 120 62" width="100" height="52" aria-hidden="true"><rect x="2" y="2" width="116" height="58" rx="8" fill="' + b.f + '" stroke="' + b.s + '" stroke-width="3"/><circle cx="28" cy="31" r="15" fill="none" stroke="' + b.s + '" stroke-width="2" opacity=".55"/><text x="80" y="41" text-anchor="middle" font-size="27" font-weight="800" fill="' + b.s + '" font-family="system-ui,sans-serif">' + v + '</text></svg>'; }
  const c = LM_COIN[v], d = c.r * 2 + 4, m = d / 2;
  return '<svg class="lm-coin" viewBox="0 0 ' + d + ' ' + d + '" width="' + d + '" height="' + d + '" aria-hidden="true"><circle cx="' + m + '" cy="' + m + '" r="' + c.r + '" fill="' + c.f + '" stroke="' + c.s + '" stroke-width="3"/>' + (c.ring ? '<circle cx="' + m + '" cy="' + m + '" r="' + (c.r - 6) + '" fill="none" stroke="' + c.s + '" stroke-width="1.5"/>' : '') + '<text x="' + m + '" y="' + (m + 7) + '" text-anchor="middle" font-size="' + (v >= 10 ? 19 : 18) + '" font-weight="800" fill="' + c.s + '" font-family="system-ui,sans-serif">' + v + '</text></svg>';
}
function lmPile(list) { return '<div class="lm-pile">' + list.slice().sort((a, b) => b - a).map(lmMoney).join("") + '</div>'; }
function lmGreedy(p, set) { const out = []; for (const v of set) { while (p >= v) { out.push(v); p -= v; } } return out; }
function lmTag(it, n) { return '<div class="lm-tag"><span class="em" aria-hidden="true">' + it.e + '</span><span class="nm">' + zy(lmZ(it.n)) + '</span><span class="pr">' + it.p + ' 元' + (n > 1 ? ' × ' + n : '') + '</span></div>'; }
const LM_WK = ["日", "一", "二", "三", "四", "五", "六"];
function lmDays(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function lmWd(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
function lmCal(y, m, hl, col) {
  const n = lmDays(y, m), f = lmWd(y, m, 1);
  let h = '<div class="lm-cal"><div class="lm-calh">' + zy(lmJ(y + " ", "年", " " + m + " ", "月")) + '</div><div class="lm-calg">';
  h += LM_WK.map((w, i) => '<span class="wd' + (i === col ? " hl" : "") + (i === 0 || i === 6 ? " we" : "") + '">' + zy(lmZ(w)) + '</span>').join("");
  for (let i = 0; i < f; i++) h += '<span></span>';
  for (let d = 1; d <= n; d++) { const w = (f + d - 1) % 7; h += '<span class="dd' + (d === hl ? " on" : "") + (w === col ? " cl" : "") + (w === 0 || w === 6 ? " we" : "") + '">' + d + '</span>'; }
  return h + '</div></div>';
}
function lmBig(o) { return '<div class="lm-bigtx">' + zy(o) + '</div>'; }

// ---- 出題 ----
function lmT1(h, m) { return m ? lmJ(h + " ", "點半") : lmJ(h + " ", "點"); }
function lmT3(h, m) { return lmJ(h + " ", "時", " " + m + " ", "分"); }
function lmH(h) { return (h + 11) % 12 + 1; }
const LM_SHOP1 = [{ n: "糖果", e: "🍬", p: 2, u: "顆" }, { n: "棒棒糖", e: "🍭", p: 4, u: "枝" }, { n: "貼紙", e: "⭐", p: 6, u: "張" }, { n: "鉛筆", e: "✏️", p: 7, u: "枝" }, { n: "氣球", e: "🎈", p: 8, u: "個" }, { n: "小餅乾", e: "🍪", p: 9, u: "包" }, { n: "養樂多", e: "🥛", p: 5, u: "瓶" }, { n: "小汽車", e: "🚗", p: 12, u: "臺" }];
const LM_SHOP3 = [{ n: "飯糰", e: "🍙", p: 35, u: "個" }, { n: "牛奶", e: "🥛", p: 29, u: "瓶" }, { n: "布丁", e: "🍮", p: 25, u: "個" }, { n: "茶葉蛋", e: "🥚", p: 13, u: "顆" }, { n: "香蕉", e: "🍌", p: 18, u: "根" }, { n: "三明治", e: "🥪", p: 39, u: "個" }, { n: "巧克力", e: "🍫", p: 28, u: "條" }, { n: "餅乾", e: "🍪", p: 22, u: "包" }, { n: "果汁", e: "🧃", p: 25, u: "瓶" }, { n: "筆記本", e: "📒", p: 45, u: "本" }, { n: "色鉛筆", e: "🖍️", p: 149, u: "盒" }, { n: "故事書", e: "📕", p: 260, u: "本" }];
const LM_DO = ["寫功課", "看卡通", "練鋼琴", "畫畫", "踢足球", "看故事書"];

const LM_GEN = {
  clk: {
    g1(r) {
      const h = lmRi(r, 1, 12), m = r() < 0.5 ? 30 : 0, h2 = lmH(h + 1);
      if (r() < 0.55) {
        const ok = lmT1(h, m), wr = m ? [lmT1(h2, 30), lmT1(h, 0), lmT1(h === 6 ? 12 : 6, 0)] : [lmT1(h, 30), lmT1(h2, 0), lmT1(h === 12 ? 6 : 12, 0)];
        const x = lmOpts(r, ok, wr);
        return { k: "clk", q: lmZ("時鐘上是幾點？"), vis: lmClock(h, m, 210), o: x.o, a: x.a,
          w: m ? lmJ("短針走過 " + h + "，還沒到 " + h2 + "；長針指著 6，是 " + h + " ", "點半。") : lmJ("長針指著 12，短針指著 " + h + "，是 " + h + " ", "點。") };
      }
      const pic = (hh, mm) => ({ html: lmClock(hh, mm, 120) });
      const ok = pic(h, m), wr = m ? [pic(h2, 30), pic(6, (h * 5) % 60), pic(h, 0)] : [pic(h, 30), pic(12, (h * 5) % 60), pic(h2, 0)];
      const x = lmOpts(r, ok, wr);
      return { k: "clk", q: lmJ("哪一個時鐘是 " + h + " ", m ? "點半？" : "點？"), vis: "", o: x.o, a: x.a, grid: 1,
        w: m ? lmJ(h + " ", "點半：長針指著 6，短針在 " + h + " 和 " + h2 + " 的中間。") : lmJ(h + " ", "點：長針指著 12，短針指著 " + h + "。") };
    },
    g3(r) {
      const v = r();
      if (v < 0.4) {
        const h = lmRi(r, 1, 12), m = r() < 0.7 ? lmRi(r, 1, 11) * 5 : lmPick(r, [3, 8, 12, 17, 23, 28, 34, 41, 46, 52, 57]);
        const wr = [m % 5 === 0 ? lmT3(h, m / 5) : lmT3(h, (m + 10) % 60 || 10), m >= 30 ? lmT3(lmH(h + 1), m) : lmT3(lmH(h - 1), m), lmT3(lmH(h + 1), m)];
        const x = lmOpts(r, lmT3(h, m), wr);
        return { k: "clk", q: lmZ("時鐘上是幾時幾分？"), vis: lmClock(h, m, 210), o: x.o, a: x.a,
          w: lmJ("短針走過 " + h + "，是 " + h + " ", "時；長針每走一小格是 1 分，走到這裡是 " + m + " ", "分。") };
      }
      if (v < 0.7) {
        let h, m, d, em;
        do { h = lmRi(r, 1, 11); m = lmRi(r, 3, 11) * 5; d = lmRi(r, 3, 11) * 5; em = (m + d) % 60; } while (em === 0);
        const cr = m + d >= 60, eh = cr ? h + 1 : h, act = lmPick(r, LM_DO);
        const wr = [cr ? lmT3(h, em) : lmT3(h + 1, em), lmT3(eh, (em + 10) % 60 || 5), lmT3(eh, em >= 10 ? em - 5 : em + 5)];
        const x = lmOpts(r, lmT3(eh, em), wr);
        return { k: "clk", q: lmJ("你 " + h + " ", "時", " " + m + " ", "分開始", act, "，" + d + " ", "分鐘後做完，做完是幾時幾分？"), vis: lmClock(h, m, 190), o: x.o, a: x.a,
          w: cr ? lmJ(m + " + " + d + " = " + (m + d) + " ", "分，滿 60 分就是 1 小時，所以是 " + eh + " ", "時", " " + em + " ", "分。")
                : lmJ(m + " + " + d + " = " + em + " ", "分，還沒滿 60 分，所以是 " + h + " ", "時", " " + em + " ", "分。") };
      }
      let h, m, d;
      do { h = lmRi(r, 1, 10); m = lmRi(r, 0, 11) * 5; d = lmRi(r, 4, 18) * 5; } while (d === 60);
      const eh = h + Math.floor((m + d) / 60), em = (m + d) % 60;
      const ok = lmJ(d + " ", "分鐘"), wr = [lmJ((d + 10) + " ", "分鐘"), lmJ((d > 60 ? d - 60 : d - 5) + " ", "分鐘"), lmJ((d + 5) + " ", "分鐘")];
      const x = lmOpts(r, ok, wr);
      const t0 = m ? lmT3(h, m) : lmJ(h + " ", "時整"), t1 = em ? lmT3(eh, em) : lmJ(eh + " ", "時整");
      return { k: "clk", q: lmZ("從左邊的時間到右邊的時間，經過了幾分鐘？"), vis: '<div class="lm-two">' + lmClock(h, m, 150) + '<span class="ar" aria-hidden="true">→</span>' + lmClock(eh, em, 150) + '</div>', o: x.o, a: x.a,
        w: lmJ("從 ", t0, " ", "到 ", t1, "，經過了 " + d + " ", "分鐘。" + (d > 60 ? "1 小時是 60 分鐘。" : "")) };
    }
  },
  coin: {
    g1(r) {
      if (r() < 0.55) {
        let ps;
        do { ps = []; const n = lmRi(r, 3, 6); for (let i = 0; i < n; i++) ps.push(lmPick(r, [10, 10, 5, 5, 1, 1, 1])); if (r() < 0.2) ps.push(50); } while (ps.reduce((a, b) => a + b, 0) > 70);
        const tot = ps.reduce((a, b) => a + b, 0);
        const x = lmOpts(r, lmJ(tot + " ", "元"), [lmJ(ps.length + " ", "元"), lmJ((tot + 5) + " ", "元"), lmJ((tot > 5 ? tot - 5 : tot + 1) + " ", "元")]);
        const parts = [50, 10, 5, 1].filter(v => ps.includes(v)).map(v => { const c = ps.filter(y => y === v).length; return lmJ(v + " ", "元有 " + c + " ", "個是 " + v * c + " ", "元"); });
        const w = lmJ.apply(null, parts.reduce((a, p, i) => a.concat(i ? ["，", p] : [p]), []).concat(["，一共是 " + tot + " ", "元。"]));
        return { k: "coin", q: lmZ("一共是多少元？"), vis: lmPile(ps), o: x.o, a: x.a, w: w };
      }
      const it = lmPick(r, LM_SHOP1.filter(i => i.p >= 5)), p = it.p;
      const pile = q => ({ html: lmPile(lmGreedy(q, [10, 5, 1])) });
      const x = lmOpts(r, pile(p), [pile(p + 1), pile(p - 1), pile(p + 5)]);
      return { k: "coin", q: lmJ("買一", it.u, it.n, " " + p + " ", "元，哪一組錢剛好？"), vis: '<div class="lm-tags">' + lmTag(it) + '</div>', o: x.o, a: x.a, grid: 2,
        w: lmJ("數一數每一組錢，合起來剛好 " + p + " ", "元的才對。") };
    },
    g3(r) {
      if (r() < 0.55) {
        let ps = [];
        const nb = lmRi(r, 1, 4), nc = lmRi(r, 2, 5);
        for (let i = 0; i < nb; i++) ps.push(lmPick(r, [1000, 500, 100, 100]));
        for (let i = 0; i < nc; i++) ps.push(lmPick(r, [50, 10, 10, 5, 1]));
        const b = ps.filter(v => v >= 100).reduce((a, c) => a + c, 0), c = ps.filter(v => v < 100).reduce((a, c2) => a + c2, 0), tot = b + c;
        const x = lmOpts(r, lmJ(tot + " ", "元"), [lmJ((tot + 100) + " ", "元"), lmJ((tot - 50 > 0 ? tot - 50 : tot + 50) + " ", "元"), lmJ((tot + 10) + " ", "元")]);
        return { k: "coin", q: lmZ("一共是多少元？"), vis: lmPile(ps), o: x.o, a: x.a,
          w: lmJ("鈔票合起來是 " + b + " ", "元，硬幣合起來是 " + c + " ", "元，" + b + " + " + c + " = " + tot + "，一共 " + tot + " ", "元。") };
      }
      const p = lmRi(r, 3, 19) * 50 + lmPick(r, [0, 3, 8, 12, 17, 26, 34, 41]);
      const S = [1000, 500, 100, 50, 10, 5, 1], pile = q => ({ html: lmPile(lmGreedy(q, S)) });
      const x = lmOpts(r, pile(p), [pile(p + 100), pile(p - 10), pile(p + 5)]);
      return { k: "coin", q: lmJ("要付 " + p + " ", "元，哪一組錢剛好？"), vis: lmBig(lmJ(p + " ", "元")), o: x.o, a: x.a, grid: 2,
        w: lmJ("先數鈔票，再數硬幣，合起來剛好 " + p + " ", "元的才對。") };
    }
  },
  buy: {
    g1(r) {
      if (r() < 0.5) {
        let a, b;
        do { a = lmPick(r, LM_SHOP1); b = lmPick(r, LM_SHOP1); } while (a === b || a.p + b.p > 20);
        const s = a.p + b.p;
        const x = lmOpts(r, lmJ(s + " ", "元"), [lmJ(Math.abs(a.p - b.p) + " ", "元"), lmJ((s + 1) + " ", "元"), lmJ((s - 1) + " ", "元")]);
        return { k: "buy", q: lmJ("買一", a.u, a.n, "和一", b.u, b.n, "，一共要付幾元？"), vis: '<div class="lm-tags">' + lmTag(a) + lmTag(b) + '</div>', o: x.o, a: x.a,
          w: lmJ(a.p + " + " + b.p + " = " + s + "，一共要付 " + s + " ", "元。") };
      }
      const it = lmPick(r, LM_SHOP1.filter(i => i.p < 10)), c = 10 - it.p;
      const x = lmOpts(r, lmJ(c + " ", "元"), [lmJ((10 + it.p) + " ", "元"), lmJ((c + 1) + " ", "元"), lmJ((c > 1 ? c - 1 : c + 2) + " ", "元")]);
      return { k: "buy", q: lmJ("你拿一個 10 ", "元買一", it.u, it.n, "，要找回幾元？"), vis: '<div class="lm-tags">' + lmTag(it) + '</div><div class="lm-pay">' + zy(lmZ("你付的錢")) + lmPile([10]) + '</div>', o: x.o, a: x.a,
        w: lmJ("10 − " + it.p + " = " + c + "，要找回 " + c + " ", "元。") };
    },
    g3(r) {
      if (r() < 0.45) {
        const items = lmShuf(r, LM_SHOP3.filter(i => i.p < 100).slice()).slice(0, 2), n = lmRi(r, 2, 3);
        const tot = items[0].p * n + items[1].p;
        const x = lmOpts(r, lmJ(tot + " ", "元"), [lmJ((items[0].p + items[1].p) + " ", "元"), lmJ((tot + 10) + " ", "元"), lmJ((tot - 10) + " ", "元")]);
        return { k: "buy", q: lmJ("在超商買 " + n + " ", items[0].u, items[0].n, "和 1 ", items[1].u, items[1].n, "，一共要付多少元？"), vis: '<div class="lm-tags">' + lmTag(items[0], n) + lmTag(items[1]) + '</div>', o: x.o, a: x.a,
          w: lmJ(items[0].p + " × " + n + " = " + items[0].p * n + "，" + items[0].p * n + " + " + items[1].p + " = " + tot + "，一共 " + tot + " ", "元。") };
      }
      let a, b;
      do { a = lmPick(r, LM_SHOP3); b = lmPick(r, LM_SHOP3); } while (a === b);
      const t = a.p + b.p, pay = t < 100 ? 100 : t < 500 ? 500 : 1000, c = pay - t;
      const x = lmOpts(r, lmJ(c + " ", "元"), [lmJ((c + 10) + " ", "元"), lmJ((c - 10 > 0 ? c - 10 : c + 20) + " ", "元"), lmJ(t + " ", "元")]);
      return { k: "buy", q: lmJ("買一", a.u, a.n, "和一", b.u, b.n, "，付 " + pay + " ", "元，要找回多少元？"), vis: '<div class="lm-tags">' + lmTag(a) + lmTag(b) + '</div><div class="lm-pay">' + zy(lmZ("你付的錢")) + lmPile([pay]) + '</div>', o: x.o, a: x.a,
        w: lmJ(a.p + " + " + b.p + " = " + t + "，" + pay + " − " + t + " = " + c + "，要找回 " + c + " ", "元。") };
    }
  },
  cal: {
    g1(r, y, mo) {
      const n = lmDays(y, mo);
      if (r() < 0.55) {
        const d = lmRi(r, 1, n), w = lmWd(y, mo, d), wk = i => lmJ("星期", LM_WK[(i + 7) % 7]);
        const x = lmOpts(r, wk(w), [wk(w + 1), wk(w - 1), wk(w + 2)]);
        return { k: "cal", q: lmJ("這個月的 " + d + " ", "日是星期幾？"), vis: lmCal(y, mo, d), o: x.o, a: x.a,
          w: lmJ("找到 " + d + "，往上看最上面那一排，是", "星期", LM_WK[w], "。") };
      }
      const d = lmRi(r, 1, n - 7), w = lmWd(y, mo, d);
      const x = lmOpts(r, lmJ(d + 7 + " ", "日"), [lmJ(d + 1 + " ", "日"), lmJ(d + 6 + " ", "日"), lmJ(d + 8 + " ", "日")]);
      return { k: "cal", q: lmJ("這個月的 " + d + " ", "日是", "星期", LM_WK[w], "，下一個", "星期", LM_WK[w], "是幾日？"), vis: lmCal(y, mo, d, w), o: x.o, a: x.a,
        w: lmJ("一個星期有 7 ", "天，在月曆上往下一格，就是下一個", "星期", LM_WK[w], "：" + d + " + 7 = " + (d + 7) + "。") };
    },
    g3(r, y, mo) {
      const v = r();
      if (v < 0.3) {
        const m = lmPick(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => x !== mo)), yy = m < mo ? y + 1 : y, n = lmDays(yy, m);
        const x = lmOpts(r, lmJ(n + " ", "天"), [lmJ("31 ", "天"), lmJ("30 ", "天"), lmJ("28 ", "天"), lmJ("29 ", "天")]);
        return { k: "cal", q: lmJ(yy + " ", "年", " " + m + " ", "月有幾天？"), vis: lmBig(lmJ(m + " ", "月")), o: x.o, a: x.a,
          w: m === 2 ? lmJ(yy + " ", "年的", " 2 ", "月有 " + n + " ", "天。2 月最特別，只有 28 天或 29 天。") : lmJ("大月有 31 天：1、3、5、7、8、10、12 月；小月有 30 天：4、6、9、11 月。" + m + " ", "月有 " + n + " ", "天。") };
      }
      if (v < 0.65) {
        const n = lmDays(y, mo), d = lmRi(r, n - 14, n - 3), k = lmRi(r, Math.ceil((n - d + 2) / 5), 5) * 5, nm = mo === 12 ? 1 : mo + 1, nd = d + k - n;
        const ok = lmJ(nm + " ", "月", " " + nd + " ", "日"), wr = [lmJ(nm + " ", "月", " " + (nd + 1) + " ", "日"), lmJ(nm + " ", "月", " " + (nd > 1 ? nd - 1 : nd + 2) + " ", "日"), lmJ(mo + " ", "月", " " + (d + k) + " ", "日")];
        const x = lmOpts(r, ok, wr);
        return { k: "cal", q: lmJ(mo + " ", "月", " " + d + " ", "日再過 " + k + " ", "天，是幾月幾日？"), vis: lmCal(y, mo, d), o: x.o, a: x.a,
          w: lmJ(mo + " ", "月有 " + n + " ", "天，從 " + d + " ", "日到 " + n + " ", "日過了 " + (n - d) + " ", "天，還要再過 " + (k - n + d) + " ", "天，就是 " + nm + " ", "月", " " + nd + " ", "日。") };
      }
      const col = lmRi(r, 0, 6), n = lmDays(y, mo), f = lmWd(y, mo, 1);
      let c = 0; for (let d = 1; d <= n; d++) if ((f + d - 1) % 7 === col) c++;
      const x = lmOpts(r, lmJ(c + " ", "個"), [lmJ(c === 5 ? "4 " : "5 ", "個"), lmJ("6 ", "個"), lmJ("3 ", "個")]);
      return { k: "cal", q: lmJ("這個月有幾個", "星期", LM_WK[col], "？"), vis: lmCal(y, mo, 0, col), o: x.o, a: x.a,
        w: lmJ("數一數", "星期", LM_WK[col], "那一直排，有 " + c + " ", "個。") };
    }
  }
};
function lmDayIdx(date) { return Math.floor(Date.UTC(+date.slice(0, 4), +date.slice(4, 6) - 1, +date.slice(6, 8)) / 86400000); }
function lmSet(g, date, extra) {
  const r = mrng(mseed("lm" + date + g + (extra ? "x" + extra : ""))), s = lmDayIdx(date) + (extra || 0);
  const y = +date.slice(0, 4), mo = +date.slice(4, 6);
  return LM_TYPES.map((k, i) => LM_TYPES[(i + s) % 4]).map(k => LM_GEN[k][g](r, y, mo));
}
function lmRes(date, g) { return (state.lm || {})[date + "-" + g] || null; }
function lmSaveRes(date, g, res) {
  const o = state.lm || {}; o[date + "-" + g] = { r: res };
  const ks = Object.keys(o).sort(); while (ks.length > 60) delete o[ks.shift()];
  state.lm = o; if (state.user) api("/api/state", { uid: state.user.id, key: "lm", val: o }).catch(() => {});
}
function lmStart(extra, review) { const g = state.user.grade; go("lmq", { lq: { g: g, qs: lmSet(g, mathDate(), extra), i: 0, pick: null, ok: 0, res: [], extra: extra || 0, review: !!review } }); }
function lmDots(res) { return '<span class="lm-dots">' + LM_TYPES.map((k, i) => '<span class="lm-dot' + (res ? (res.r[i] ? " on" : " no") : "") + '" aria-hidden="true">' + (res ? (res.r[i] ? "✓" : "·") : "") + '</span>').join("") + '</span>'; }
function lmCard() {
  const g = state.user.grade, res = lmRes(mathDate(), g), ok = res ? res.r.filter(x => x === 1).length : 0;
  const order = lmSet(g, mathDate()).map(q => q.k);
  let h = '<div class="lf-h2">' + zy(lmZ("每天的生活數學")) + '</div>';
  h += '<button class="lf-this lm-card" data-act="lm"><span class="lf-em" style="background:#E3F4EA" aria-hidden="true">🧮</span><span class="lf-tt"><span class="lf-cat">' + order.map(k => LM_ICON[k] + " " + LM_KIND[k]).join("　") + '</span><span class="lf-name">' + zy(lmZ("今天的 4 題")) + '</span>';
  h += '<span class="lf-st' + (res ? " done" : "") + '">' + zy(res ? lmJ("✓ 今天做完了，答對 " + ok + " / " + LM_N + " ", "題") : lmZ("還沒做，做完可以幫小芽澆水")) + '</span>' + (res ? lmDots(res) : "") + '</span></button>';
  return h;
}
function viewLmQ() {
  const q = state.lq, it = q.qs[q.i];
  let h = '<div class="lf-qn">🧮 ' + (q.extra ? "多練一組" : q.review ? "再做一次" : "今天的生活數學") + '　' + (q.i + 1) + ' / ' + q.qs.length + '</div>';
  h += '<div class="lm-kind">' + LM_ICON[it.k] + ' ' + zy(lmZ(LM_KIND[it.k])) + '</div>';
  h += '<div class="lf-q">' + zy(it.q) + '</div>';
  if (synth) h += '<div class="tools"><button class="btn" data-act="lmsay"><span class="ic" aria-hidden="true">🔊</span>' + U("listen") + '</button></div>';
  if (it.vis) h += '<div class="lm-vis">' + it.vis + '</div>';
  h += '<div class="lf-opts' + (it.grid ? " lm-optv g" + it.grid : "") + '">' + it.o.map((o, i) => {
    const cls = q.pick === null ? "" : (i === it.a ? " ok" : (i === q.pick ? " bad" : ""));
    return '<button class="lf-opt' + cls + '" data-act="lmopt" data-i="' + i + '"' + (q.pick !== null ? " disabled" : "") + (o.html ? ' aria-label="選項 ' + (i + 1) + '"' : '') + '>' + (o.html ? '<span class="lm-ol">' + (i + 1) + '</span>' + o.html : zy(o)) + '</button>';
  }).join("") + '</div>';
  if (q.pick !== null) {
    const good = q.pick === it.a;
    h += '<div class="lf-why"><div class="hd ' + (good ? "ok" : "bad") + '">' + zy(good ? lmZ("答對了！") : lmJ("再想一想，正確答案是第 " + (it.a + 1) + " ", "個")) + '</div>' + zy(it.w) + '</div>';
    h += '<div class="tools"><button class="btn primary" data-act="lmnext">' + (q.i + 1 < q.qs.length ? U("next") : U("result")) + '<span class="ic" aria-hidden="true">→</span></button></div>';
  }
  return h;
}
function viewLmDone() {
  const q = state.lq, n = q.qs.length;
  let h = '<div class="lf-stars" aria-label="答對 ' + q.ok + ' 題">' + "⭐".repeat(q.ok) + '<span style="opacity:.25">' + "⭐".repeat(n - q.ok) + '</span></div>';
  h += '<div class="lf-big">' + (q.ok === n ? U("great") : q.ok >= Math.ceil(n / 2) ? U("good") : U("keep")) + '</div>';
  h += '<div class="lf-rule"><div class="lb">' + zy(lmZ("生活數學小提醒")) + '</div>' + zy(lmPick(mrng(mseed(mathDate() + q.extra)), LM_TIPS.map(lmZ))) + '</div>';
  h += '<div class="lf-btns"><button class="btn" data-act="lmmore">' + zy(lmZ("再練一組新的")) + '</button><button class="btn primary" data-act="home">' + zy(LIFE.ui.home) + '</button></div>';
  return h;
}
const LM_TIPS = ["長針指分，短針指時。", "1 小時有 60 分鐘。", "買東西前先算一算，帶的錢夠不夠。", "找錢的時候，數一數對不對。", "大月 31 天，小月 30 天，2 月最特別。", "一個星期有 7 天。"];
// 生活數學的按鈕：回傳 true 表示已處理
function lmAct(act, b) {
  const q = state.lq;
  if (act === "lm") { const done = !!lmRes(mathDate(), state.user.grade); lmStart(0, done); return true; }
  if (act === "lmmore") { lmStart((q && q.extra || 0) + 1); return true; }
  if (act === "lmsay") { if (state.speaking) stopSpeak(); else { const it = q.qs[q.i]; speakList([plain(it.q)].concat(it.o.every(o => !o.html) ? it.o.map(o => plain(o)) : [])); } return true; }
  if (act === "lmopt") { if (q.pick !== null) return true; stopSpeak(); q.pick = Number(b.dataset.i); const good = q.pick === q.qs[q.i].a; if (good) q.ok++; q.res[q.i] = good ? 1 : 0; render(); return true; }
  if (act === "lmnext") {
    if (q.i + 1 < q.qs.length) { q.i++; q.pick = null; go("lmq"); return true; }
    if (!q.extra && !q.review) { lmSaveRes(mathDate(), q.g, q.res); water(); }
    go("lmdone"); return true;
  }
  return false;
}
