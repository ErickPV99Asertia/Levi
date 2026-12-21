(function (root) {
'use strict';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((parseYmd(ymd(b)) - parseYmd(ymd(a))) / 864e5);
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const startOfWeek = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const isDebt = a => a && (a.kind === 'card' || a.kind === 'loan');

function defaultState() {
  return {
    v: 2, base: 'USD', lastAccountId: 'cash',
    rates: { USD: 1 },
    categories: [
      { id: 'food', name: 'Food', emoji: '🍽️', color: '#f97316', limit: null, kind: 'expense' },
      { id: 'transport', name: 'Transport', emoji: '🚌', color: '#3b82f6', limit: null, kind: 'expense' },
      { id: 'home', name: 'Home', emoji: '🏠', color: '#8b5cf6', limit: null, kind: 'expense' },
      { id: 'bills', name: 'Bills', emoji: '💡', color: '#06b6d4', limit: null, kind: 'expense' },
      { id: 'health', name: 'Health', emoji: '💊', color: '#ef4444', limit: null, kind: 'expense' },
      { id: 'fun', name: 'Fun', emoji: '🎟️', color: '#ec4899', limit: null, kind: 'expense' },
      { id: 'shopping', name: 'Shopping', emoji: '🛍️', color: '#eab308', limit: null, kind: 'expense' },
      { id: 'other', name: 'Other', emoji: '✨', color: '#78716c', limit: null, kind: 'expense' },
      { id: 'salary', name: 'Salary', emoji: '💼', color: '#22c55e', limit: null, kind: 'income' },
      { id: 'extra', name: 'Extra income', emoji: '💰', color: '#84cc16', limit: null, kind: 'income' },
    ],
    accounts: [
      { id: 'cash', name: 'Cash', emoji: '💵', kind: 'cash', currency: 'USD', opening: 0 },
      { id: 'bank', name: 'Bank', emoji: '🏦', kind: 'bank', currency: 'USD', opening: 0 },
    ],
    txs: [],
  };
}

function migrate(raw) {
  const base = defaultState();
  if (Array.isArray(raw)) { // v1 format
    base.txs = raw.map(i => ({
      id: String(i.id), ts: Number(i.id) || Date.now(), type: 'expense', amt: i.amt, currency: base.base,
      categoryId: base.categories.some(c => c.id === i.cat) ? i.cat : null, accountId: 'cash', note: i.note || '', date: i.date,
    }));
    return base;
  }
  if (raw && raw.v === 2) return Object.assign(base, raw);
  return base;
}

function conv(state, amt, from, to) {
  if (from === to) return amt;
  const rf = state.rates[from] ?? 1, rt = state.rates[to] ?? 1;
  return Math.round(amt * rf / rt);
}
const toBase = (state, tx) => conv(state, tx.amt, tx.currency, state.base);

function inPeriod(tx, period, now) {
  if (period === 'today') return tx.date === ymd(now);
  if (period === 'week') { const s = startOfWeek(now), e = new Date(s); e.setDate(e.getDate() + 6); return tx.date >= ymd(s) && tx.date <= ymd(e); }
  return tx.date.startsWith(ymd(now).slice(0, 7));
}

function snapshot(state, now) {
  const r = { today: 0, week: 0, month: 0, income: 0, expenses: 0, net: 0 };
  for (const t of state.txs) {
    if (t.type === 'expense') {
      const v = toBase(state, t);
      if (inPeriod(t, 'today', now)) r.today += v;
      if (inPeriod(t, 'week', now)) r.week += v;
      if (inPeriod(t, 'month', now)) r.month += v;
    } else if (t.type === 'income' && inPeriod(t, 'month', now)) r.income += toBase(state, t);
  }
  r.expenses = r.month; r.net = r.income - r.expenses;
  return r;
}

function categorySpent(state, catId, prefix) {
  let s = 0;
  for (const t of state.txs) if (t.type === 'expense' && t.categoryId === catId && t.date.startsWith(prefix)) s += toBase(state, t);
  return s;
}
function budgetStatus(spent, limit) {
  if (!limit) return { state: 'none', pct: 0, remaining: null };
  const pct = spent / limit;
  return { state: pct >= 1 ? 'over' : pct >= 0.8 ? 'warn' : 'ok', pct, remaining: limit - spent };
}
function budgetRows(state, now) {
  const prefix = ymd(now).slice(0, 7);
  return state.categories.filter(c => c.kind === 'expense').map(c => {
    const spent = categorySpent(state, c.id, prefix);
    return Object.assign({ cat: c, spent, limit: c.limit || null }, budgetStatus(spent, c.limit));
  });
}
function monthByCategory(state, now) {
  const prefix = ymd(now).slice(0, 7), out = { _none: 0 };
  for (const t of state.txs) if (t.type === 'expense' && t.date.startsWith(prefix)) {
    const k = t.categoryId || '_none'; out[k] = (out[k] || 0) + toBase(state, t);
  }
  return out;
}

function accountBalance(state, a) {
  let bal = a.opening || 0;
  const debt = isDebt(a);
  for (const t of state.txs) {
    if (t.type === 'payment') {
      if (t.toAccountId === a.id) bal -= conv(state, t.amt, t.currency, a.currency);
      else if (t.accountId === a.id && !debt) bal -= conv(state, t.amt, t.currency, a.currency);
    } else if (t.accountId === a.id) {
      const v = conv(state, t.amt, t.currency, a.currency);
      if (t.type === 'expense') bal += debt ? v : -v; else bal += debt ? -v : v;
    }
  }
  return bal;
}

function nextOccurrence(day, now) {
  const y = now.getFullYear(), m = now.getMonth();
  let c = new Date(y, m, Math.min(day, daysInMonth(y, m)));
  if (daysBetween(now, c) < 0) c = new Date(y, m + 1, Math.min(day, daysInMonth(y, m + 1)));
  return c;
}
function debtInfo(state, a, now) {
  const owed = Math.max(0, accountBalance(state, a));
  const count = state.txs.filter(t => t.type === 'payment' && t.toAccountId === a.id).length;
  const paid = (a.paidBase || 0) + count, total = a.totalPayments || 0;
  const due = a.dueDay ? nextOccurrence(a.dueDay, now) : null;
  const stmt = a.statementDay ? nextOccurrence(a.statementDay, now) : null;
  return { owed, paid, total, remaining: total ? Math.max(0, total - paid) : null, due, daysToDue: due ? daysBetween(now, due) : null, statement: stmt, daysToStatement: stmt ? daysBetween(now, stmt) : null };
}

const uncategorized = state => state.txs.filter(t => t.type !== 'payment' && !t.categoryId)
  .sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));

const norm = s => (s || '').toLowerCase().trim().replace(/\s+/g, ' ');
function suggestCategory(state, tx) {
  const n = norm(tx.note);
  if (!n) return null;
  const kind = tx.type === 'income' ? 'income' : 'expense';
  const ok = id => state.categories.some(c => c.id === id && c.kind === kind);
  const tally = {};
  for (const t of state.txs) if (t.categoryId && t.id !== tx.id && t.type === tx.type && norm(t.note) === n && ok(t.categoryId)) tally[t.categoryId] = (tally[t.categoryId] || 0) + 1;
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  if (top) return top[0];
  const byName = state.categories.find(c => c.kind === kind && n.includes(c.name.toLowerCase()));
  if (byName) return byName.id;
  const tokens = n.split(/[^a-záéíóúñ0-9]+/).filter(w => w.length >= 4);
  const t2 = {};
  for (const t of state.txs) if (t.categoryId && t.id !== tx.id && t.type === tx.type && ok(t.categoryId)) {
    const tn = norm(t.note); if (tokens.some(w => tn.includes(w))) t2[t.categoryId] = (t2[t.categoryId] || 0) + 1;
  }
  const top2 = Object.entries(t2).sort((a, b) => b[1] - a[1])[0];
  return top2 ? top2[0] : null;
}

function parseAmount(s) {
  if (s == null) return NaN;
  s = String(s).trim().replace(/[^\d.,]/g, '');
  if (!s) return NaN;
  const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
  if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (lc > -1) { const p = s.split(','); s = (p.length === 2 && p[1].length !== 3) ? p[0] + '.' + p[1] : s.replace(/,/g, ''); }
  const n = parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
}

// "12.50 lunch", "coffee $3", "spent 8,50 EUR taxi" -> draft fields. Voice input feeds this.
function parseQuick(state, text) {
  let t = ' ' + String(text || '').trim() + ' ';
  const out = { type: 'expense', amt: null, currency: state.base, note: '', categoryId: null };
  if (/^\s*(income|earned|received|got paid|salary|ingreso|ingresos|gané|recibí|cobré|sueldo|salario)(?=\s|$)/i.test(t)) out.type = 'income';
  const sym = { '$': state.rates.USD ? 'USD' : state.base, '€': 'EUR', '£': 'GBP' };
  for (const [s, c] of Object.entries(sym)) if (t.includes(s) && state.rates[c]) { out.currency = c; t = t.split(s).join(' '); }
  t = t.replace(/\b(dollars?|dólares?|dolares?|bucks)\b/gi, () => { if (state.rates.USD) out.currency = 'USD'; return ' '; });
  t = t.replace(/\b(euros?)\b/gi, () => { if (state.rates.EUR) out.currency = 'EUR'; return ' '; });
  t = t.replace(/\b([A-Za-z]{3})\b/g, (m, c) => { const u = c.toUpperCase(); if (state.rates[u] && u === c.toUpperCase() && c === u) { out.currency = u; return ' '; } return m; });
  const m = t.match(/(\d+(?:[.,]\d+)*)/);
  if (m) { const a = parseAmount(m[1]); if (a > 0) out.amt = a; t = t.replace(m[1], ' '); }
  out.note = t.replace(/^\s*(income|earned|received|spent|paid|got paid|ingreso|ingresos|gané|recibí|cobré|sueldo|salario|gasté|pagué|compré)(?=\s|$)/i, ' ').replace(/^\s*(for|on|at|en|por|de|para)(?=\s|$)/i, ' ').replace(/\s+/g, ' ').trim();
  out.categoryId = suggestCategory(state, out);
  return out;
}

const findBy = (list, v) => { if (v == null || v === '') return null; const s = String(v).toLowerCase(); return list.find(x => x.id.toLowerCase() === s || x.name.toLowerCase() === s) || null; };
// Deep link / shortcut payload: ?amount=12.5&note=coffee&currency=USD&category=food&account=cash&type=expense&save=1
function fromPayload(state, p) {
  p = p || {};
  let d = { type: p.type === 'income' ? 'income' : 'expense', amt: null, currency: state.base, note: '', categoryId: null };
  const text = p.text || p.title || '';
  if (p.amount == null && text) d = Object.assign(d, parseQuick(state, [p.title, p.text].filter(Boolean).join(' ')));
  else if (text && !p.note) d.note = String(text).trim();
  if (p.amount != null) { const a = parseAmount(p.amount); if (a > 0) d.amt = a; }
  if (p.note) d.note = String(p.note).trim().slice(0, 80);
  if (p.currency && state.rates[String(p.currency).toUpperCase()]) d.currency = String(p.currency).toUpperCase();
  const cat = findBy(state.categories, p.category); if (cat) d.categoryId = cat.id;
  const acct = findBy(state.accounts, p.account); d.accountId = acct ? acct.id : (state.lastAccountId || state.accounts[0].id);
  d.date = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : ymd(new Date());
  d.save = ['1', 'true', 'yes'].includes(String(p.save || '').toLowerCase()) && d.amt > 0;
  return d;
}

function setBase(state, code) {
  const f = state.rates[code]; if (!f || code === state.base) return;
  for (const k of Object.keys(state.rates)) state.rates[k] = state.rates[k] / f;
  state.rates[code] = 1; state.base = code;
  state.categories.forEach(c => { if (c.limit) c.limit = Math.round(c.limit / f); });
}

function toCSV(state) {
  const q = s => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;
  const cat = id => (state.categories.find(c => c.id === id) || {}).name || '';
  const acc = id => (state.accounts.find(a => a.id === id) || {}).name || '';
  return ['date,type,amount,currency,category,account,to_account,note,logged_by', ...state.txs.slice().sort((a, b) => a.date.localeCompare(b.date))
    .map(t => [t.date, t.type, (t.amt / 100).toFixed(2), t.currency, q(cat(t.categoryId)), q(acc(t.accountId)), q(acc(t.toAccountId)), q(t.note), q(t.by)].join(','))].join('\n');
}


/* ---------- CSV import ---------- */
function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  text = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (ch !== '\r') cur += ch;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}
const normT = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const CAT_ALIASES = { hogar: 'home', servicios: 'bills', 'servicios basicos': 'bills', salud: 'health', comida: 'food', sueldo: 'salary', transporte: 'transport', ocio: 'fun', compras: 'shopping', otros: 'other', 'ingreso extra': 'extra', ingresos: 'salary' };
const ACCT_ALIASES = { efectivo: 'cash', banco: 'bank' };
const PALETTE = ['#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4', '#14b8a6', '#22c55e', '#eab308', '#78716c'];
function importCSV(state, text, opts) {
  opts = opts || {};
  const rows = parseCSV(text);
  const out = { added: 0, skipped: 0, bad: 0, newCategories: [], newAccounts: [] };
  if (rows.length < 2) return out;
  const head = rows[0].map(norm), col = n => head.indexOf(n);
  const ci = { date: col('date'), time: col('time'), type: col('type'), amount: col('amount'), cur: col('currency'), cat: col('category'), emoji: col('category_emoji'), acct: col('account'), note: col('note'), by: col('logged_by') };
  if (ci.date < 0 || ci.amount < 0) return out;
  const get = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).trim() : '');
  const known = new Set(state.txs.map(t => t.id));
  for (const r of rows.slice(1)) {
    const date = get(r, ci.date), amt = parseAmount(get(r, ci.amount));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(amt > 0)) { out.bad++; continue; }
    const type = ['income', 'ingreso', '+'].includes(normT(get(r, ci.type))) ? 'income' : 'expense';
    const time = /^\d{1,2}:\d{2}$/.test(get(r, ci.time)) ? get(r, ci.time) : '12:00';
    const note = get(r, ci.note);
    let h = 5381; const key = [date, time, type, amt, note].join('|');
    for (let i = 0; i < key.length; i++) h = ((h << 5) + h + key.charCodeAt(i)) | 0;
    const id = 'imp' + (h >>> 0).toString(36) + (normT(note).length).toString(36);
    if (known.has(id)) { out.skipped++; continue; }
    let categoryId = null;
    const cname = get(r, ci.cat);
    if (cname) {
      const kind = type === 'income' ? 'income' : 'expense', n = normT(cname);
      let c = state.categories.find(x => x.kind === kind && (normT(x.name) === n || (opts.label && normT(opts.label(x)) === n)));
      if (!c && CAT_ALIASES[n]) c = state.categories.find(x => x.id === CAT_ALIASES[n] && x.kind === kind);
      if (!c) { c = { id: uid(), name: cname, emoji: get(r, ci.emoji) || '✨', color: PALETTE[state.categories.length % PALETTE.length], limit: null, kind }; state.categories.push(c); out.newCategories.push(cname); }
      categoryId = c.id;
    }
    const an = normT(get(r, ci.acct));
    let acct = an && state.accounts.find(a => normT(a.name) === an || (opts.acctLabel && normT(opts.acctLabel(a)) === an) || ACCT_ALIASES[an] === a.id);
    if (!acct && an) { acct = { id: uid(), name: get(r, ci.acct).trim(), emoji: '🏦', kind: 'bank', currency: state.base, opening: 0 }; state.accounts.push(acct); out.newAccounts.push(acct.name); }
    if (!acct) acct = state.accounts.find(a => a.id === 'cash') || state.accounts[0];
    const [y, m, d] = date.split('-').map(Number), [hh, mm] = time.split(':').map(Number);
    const cur = get(r, ci.cur).toUpperCase();
    const rec = { id, ts: new Date(y, m - 1, d, hh, mm).getTime(), type, amt, currency: state.rates[cur] ? cur : state.base, categoryId, accountId: acct.id, note, date };
    const by = get(r, ci.by) || opts.by; if (by) rec.by = by;
    state.txs.push(rec); known.add(id); out.added++;
  }
  return out;
}

const API = { uid, ymd, parseYmd, daysBetween, startOfWeek, isDebt, defaultState, migrate, conv, toBase, inPeriod, snapshot, categorySpent, budgetStatus, budgetRows, monthByCategory, accountBalance, nextOccurrence, debtInfo, uncategorized, suggestCategory, parseAmount, parseQuick, fromPayload, setBase, toCSV, parseCSV, importCSV };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Core = API;
})(typeof self !== 'undefined' ? self : this);
