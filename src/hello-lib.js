// 芽芽每日招呼：每個孩子每天第一次進首頁，芽芽說一件他真的做過的事。
// 只挑正向、具體、真實的紀錄（自己造的句子、讀書心得、全對、貼紙成就、快升級、答對過的題目、好事、小芽澆水），
// 不提沒來、答錯、分數低、心情溫度、聊天內容，也不跟別的孩子比。
// 每天看過的日期與最近說過的內容記在 ustate 的 hello：{ d: 看過的日期, k: 上次種類, q: 上次出回顧題的日期, r: [[日期, 內容 id], ...] }

const TIERS = ["銅牌", "銀牌", "金牌", "鑽石"];
// cat: 貼貼芽的計數類別；name: 貼紙名；has: 已經做到的說法；need: 還差幾次的說法
const CATS = [
  { cat: "rd", name: "小書蟲", tiers: [10, 30, 60, 100], has: n => `你已經讀完${n}篇讀讀芽文章`, need: g => `再讀${g}篇讀讀芽` },
  { cat: "pf", name: "答題小王", tiers: [10, 25, 50, 100], has: n => `你已經有${n}篇文章第一次就全部答對`, need: g => `再有${g}篇文章第一次就全部答對` },
  { cat: "mt", name: "算術小高手", tiers: [10, 30, 60, 100], has: n => `你已經完成${n}次算算芽`, need: g => `再做${g}次算算芽` },
  { cat: "wr", name: "小作家", tiers: [10, 30, 60, 100], has: n => `你已經寫了${n}天寫寫芽`, need: g => `再完成${g}天寫寫芽` },
  { cat: "nw", name: "小記者", tiers: [10, 30, 60, 100], has: n => `你已經讀了${n}則新聞芽`, need: g => `再讀${g}則新聞芽` },
  { cat: "vc", name: "單字小達人", tiers: [10, 30, 60, 100], has: n => `你已經完成${n}次說說芽`, need: g => `再完成${g}次說說芽` },
  { cat: "ch", name: "家事小幫手", tiers: [20, 50, 100, 200], has: n => `你已經做了${n}件家事`, need: g => `再做${g}件家事` },
  { cat: "bk", name: "小小藏書家", tiers: [10, 25, 50, 100], has: n => `你在芽書櫃記了${n}本書`, need: g => `再記${g}本書到芽書櫃` },
  { cat: "sp", name: "收成果實", tiers: [21, 50, 100, 200], has: null, need: g => `再幫小芽澆${g}天水` }
];
const DEED = { help: "幫助了別人", praise: "讚美了別人", care: "關心了別人", look: "照顧了別人" };
const KEEP_DAYS = 14, QUIZ_GAP = 3, NEAR = 5;

const md = k => `${+k.slice(4, 6)}月${+k.slice(6, 8)}日`;
const dn = k => Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)) / 86400000;
const twDay = iso => { const t = Date.parse(iso); return isNaN(t) ? "" : new Date(t + 8 * 3600000).toISOString().slice(0, 10).replace(/-/g, ""); };
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, "").trim().slice(0, n);
const noEmoji = s => s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f°]/gu, "");
const hasHan = s => /\p{Script=Han}/u.test(s);
// 心得太長時，從後面取完整的句子（最多 30 字），前面加「……」
function tail(s, max) {
  if ([...s].length <= max) return s;
  const parts = s.match(/[^，。！？、；]+[，。！？、；]?/g) || [];
  let out = "";
  for (let i = parts.length - 1; i >= 0; i--) { if ([...(parts[i] + out)].length > max) break; out = parts[i] + out; }
  return out ? "……" + out.replace(/^[，、；]/, "") : "";
}
function seed(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (arr, r) => arr[Math.floor(r() * arr.length) % arr.length];
const obj = s => { try { const o = JSON.parse(s); return o && typeof o === "object" ? o : {}; } catch { return {}; } };

// 從資料庫把這個孩子可以說的內容都列出來（每則：id、種類、要說的文字）
async function candidates(env, u, day) {
  const st = {};
  const { results: rows } = await env.DB.prepare("SELECT k, v FROM ustate WHERE uid = ?").bind(u.id).all();
  rows.forEach(r => st[r.k] = obj(r.v));
  const out = [];
  const add = (id, kind, c) => out.push(Object.assign({ id, kind }, c));
  const g = u.grade;

  // 自己造的句子（寫寫芽看圖造句，三年級）
  const wr = st.write || {};
  Object.keys(wr).filter(k => /^\d{8}-g/.test(k) && k < day).forEach(k => {
    const s = noEmoji(clean(wr[k] && wr[k].s, 60));
    if (hasHan(s) && [...s].length >= 4 && [...s].length <= 24) add("w:" + k, "sentence", { icon: "✏️", tag: "你寫的句子", say: [`你在${md(k)}造了一個句子：`], quote: `「${s}」`, after: ["芽芽好喜歡這個句子！"] });
  });

  // 芽書櫃：讀書心得、讀過的書
  let books = [];
  try { books = (await env.DB.prepare("SELECT id, title, read_on, note FROM ubooks WHERE uid = ? ORDER BY read_on DESC LIMIT 200").bind(u.id).all()).results; } catch { }
  books.forEach(b => {
    const t = noEmoji(clean(b.title, 30)), n = tail(noEmoji(clean(b.note, 200)), 30), k = String(b.read_on || "").replace(/-/g, "");
    if (!hasHan(t) || [...t].length > 16 || !/^\d{8}$/.test(k)) return;
    if (hasHan(n) && [...n].length >= 4) add("bn:" + b.id, "note", { icon: "📖", tag: "你的讀書心得", say: [`你讀《${t}》的時候寫：`], quote: `「${n}」`, after: ["芽芽讀了好開心！"] });
    if (dn(day) - dn(k) <= 60) add("b:" + b.id, "book", { icon: "📚", tag: "你讀過的書", say: [`你在${md(k)}讀了《${t}》，`, "芽書櫃又多了一本書！"] });
  });

  // 算算芽、寫寫芽全對紀錄
  const mt = st.math || {}, mk = Object.keys(mt).filter(k => /^\d{8}-g/.test(k) && mt[k] && mt[k].done && Array.isArray(mt[k].r));
  const full = mk.filter(k => mt[k].r.length && mt[k].r.every(x => x === 1));
  if (mk.length >= 3 && full.length === mk.length) add("ma:" + mk.length, "perfect", { icon: "🧮", tag: "你的成就", say: [`你做了${mk.length}次算算芽，`, `每一次${mt[mk[0]].r.length}題都全部答對！`] });
  else if (full.length >= 3) add("ma:" + full.length, "perfect", { icon: "🧮", tag: "你的成就", say: [`算算芽你已經有${full.length}次`, "全部答對了！"] });
  full.filter(k => k.slice(0, 8) < day).forEach(k => add("m:" + k, "perfect", { icon: "🧮", tag: "全對紀錄", say: [`你在${md(k)}做算算芽，`, `${mt[k].r.length}題全部答對！`] }));
  const wfull = Object.keys(wr).filter(k => /^\d{8}-g/.test(k) && wr[k] && wr[k].n && wr[k].ok === wr[k].n);
  if (wfull.length >= 3) add("wa:" + wfull.length, "perfect", { icon: "✍️", tag: "你的成就", say: [`寫寫芽你已經有${wfull.length}天`, "生字全部寫對了！"] });

  // 貼貼芽：拿到的等級、快升級了
  const sk = st.stick || {}, C = sk.c || {};
  const cnt = c => c === "bk" ? books.length : c === "sp" ? +((st.sprout || {}).n || 0) : (C[c] ? (+C[c].n || 0) + (Array.isArray(C[c].k) ? C[c].k.length : 0) : 0);
  CATS.forEach(s => {
    const n = cnt(s.cat); if (n <= 0) return;
    let L = -1; s.tiers.forEach((t, i) => { if (n >= t) L = i; });
    if (L >= 0 && s.has) add(`a:${s.cat}:${L}`, "badge", { icon: "🏅", tag: "你的成就", say: [`${s.has(n)}，`, `「${s.name}」拿到${TIERS[L]}了！`] });
    if (L < s.tiers.length - 1) {
      const next = s.tiers[L + 1], gap = next - n;
      if (gap >= 1 && gap <= NEAR) add(`n:${s.cat}:${next}`, "near", { icon: "🌱", tag: "快升級了", say: [`${s.need(gap)}，`, L < 0 ? `就能拿到「${s.name}」貼紙喔！` : `「${s.name}」就會升級成${TIERS[L + 1]}喔！`], bar: [n, next] });
    }
  });

  // 小芽
  const spn = +((st.sprout || {}).n || 0);
  if (spn >= 5) add("sp:" + spn, "sprout", { icon: "🌿", tag: "我的小芽", say: [`你已經幫小芽澆了${spn}天的水，`, "謝謝你把它照顧得這麼好！"] });

  // 今天的好事（心情芽打勾，只用有勾的）
  try {
    const { results: dd } = await env.DB.prepare("SELECT day, deeds FROM good_deeds WHERE uid = ? AND day < ? ORDER BY day DESC LIMIT 30").bind(u.id, day).all();
    dd.forEach(r => { let a = []; try { a = JSON.parse(r.deeds); } catch { } const k = (Array.isArray(a) ? a : []).find(x => DEED[x]); if (k && /^\d{8}$/.test(r.day)) add("d:" + r.day, "deed", { icon: "💗", tag: "你做的好事", say: [`你在${md(r.day)}${DEED[k]}，`, "芽芽覺得好溫暖！"] }); });
  } catch { }

  // 你記得這題嗎？只挑三天以前、第一次就答對的題目
  const before = new Date(Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8)) - 8 * 3600000 - (QUIZ_GAP - 1) * 86400000).toISOString();
  const { results: qa } = await env.DB.prepare("SELECT qid, article_id FROM uanswers WHERE uid = ? AND first_correct = 1 AND first_at < ? ORDER BY first_at DESC LIMIT 40").bind(u.id, before).all();
  const arts = {};
  for (const a of qa) {
    if (!(a.article_id in arts)) { const r = await env.DB.prepare("SELECT data FROM articles WHERE id = ?").bind(a.article_id).first(); arts[a.article_id] = r ? obj(r.data) : null; }
    const art = arts[a.article_id]; if (!art || !Array.isArray(art.questions)) continue;
    const q = art.questions.find(x => x.id === a.qid); if (!q || !q.q || !Array.isArray(q.options) || !q.answer) continue;
    add("q:" + a.qid, "quiz", { icon: "🤔", tag: "你記得這題嗎？", quiz: { title: art.kind === "vocab" ? null : (art.title || null), q: q.q, opts: q.options.map(o => ({ k: o.k, t: o.t, z: o.z || "" })), ans: q.answer } });
  }
  return { list: out, h: st.hello || {} };
}

// 挑今天要說的那一則：同一天固定、種類輪流、14 天內不重複、回顧題至少隔三天
function choose(list, h, uid, day) {
  const recent = new Set((Array.isArray(h.r) ? h.r : []).filter(x => Array.isArray(x) && dn(day) - dn(String(x[0])) < KEEP_DAYS).map(x => x[1]));
  let pool = list.filter(c => !recent.has(c.id));
  if (h.q && dn(day) - dn(String(h.q)) < QUIZ_GAP) pool = pool.filter(c => c.kind !== "quiz");
  if (!pool.length) return null;
  let kinds = [...new Set(pool.map(c => c.kind))];
  if (kinds.length > 1 && h.k) kinds = kinds.filter(k => k !== h.k);
  const r = rng(seed(uid + ":" + day));
  // 回顧題可以出的那天，有四成機會優先出題（大約三到五天一題）
  const kind = kinds.includes("quiz") && r() < 0.4 ? "quiz" : pick(kinds, r);
  return pick(pool.filter(c => c.kind === kind), r);
}

const HI = { quiz: "，芽芽想考考你！", near: "，芽芽幫你數了數！" };
const OK = "答對了！上次你也一次就答對，好厲害！", NO = "差一點點！答案是這一個，上次你答對過喔。";

// 回傳 { card, h }：card 是要給畫面的內容（已加注音），h 是要存回 ustate 的 hello；今天看過或沒有內容時 card 為 null
export async function helloToday(env, u, day, D, zyAnno) {
  const { list, h } = await candidates(env, u, day);
  if (h.d === day) return { card: null, h: null };
  const c = choose(list, h, u.id, day);
  if (!c) return { card: null, h: null };
  const Z = t => ({ t, z: zyAnno(D, t) });
  const card = { id: c.id, kind: c.kind, icon: c.icon, tag: Z(c.tag), hi: Z(u.nick + (HI[c.kind] || "，芽芽記得喔！")) };
  if (c.say) card.say = c.say.map(Z);
  if (c.quote) card.quote = Z(c.quote);
  if (c.after) card.after = c.after.map(Z);
  if (c.bar) card.bar = c.bar;
  if (c.quiz) card.quiz = Object.assign({}, c.quiz, { ok: Z(OK), no: Z(NO) });
  const r = (Array.isArray(h.r) ? h.r : []).filter(x => Array.isArray(x) && dn(day) - dn(String(x[0])) < KEEP_DAYS);
  r.push([day, c.id]);
  const nh = { d: day, k: c.kind, q: c.kind === "quiz" ? day : (h.q || ""), r: r.slice(-40) };
  return { card, h: nh };
}
