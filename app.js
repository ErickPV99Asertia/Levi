'use strict';
(function () {
const C = window.Core;
const $ = id => document.getElementById(id);
const KEY = 'spend.v2';
const PREFS_KEY = 'spend.prefs';
function loadPrefs() { try { const p = JSON.parse(localStorage.getItem(PREFS_KEY)); if (p && typeof p === 'object') return p; } catch (e) { /* ignore */ } return {}; }
let P = loadPrefs();
if (!P.lang) P.lang = String((navigator && navigator.language) || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
const savePrefs = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(P)); } catch (e) { /* ignore */ } };
const LOC = () => P.lang === 'es' ? 'es-EC' : 'en-US';
const ES = {
  'Home': 'Inicio', 'Categorize': 'Clasificar', 'Budgets': 'Presupuestos', 'Accounts': 'Cuentas',
  'Spending': 'Gastos', 'Today': 'Hoy', 'This week': 'Esta semana', 'This month': 'Este mes', 'Income +': 'Ingresos +', 'Expenses': 'Gastos', 'Net': 'Neto',
  '{n} to categorize': '{n} por clasificar', 'Nothing logged today. Tap + to add one.': 'Nada registrado hoy. Toca + para agregar.', 'No transactions in this period.': 'Sin movimientos en este período.',
  'Debt payment': 'Pago de deuda', 'Uncategorized': 'Sin categoría', 'Settings': 'Ajustes', 'Undo': 'Deshacer', 'Could not save: storage is full': 'No se pudo guardar: almacenamiento lleno',
  'Speak an expense': 'Dictar un gasto', 'Could not hear that': 'No te escuché bien', 'Note (optional)': 'Nota (opcional)', 'Expense': 'Gasto', 'Income': 'Ingreso',
  'No category: it goes to Categorize': 'Sin categoría: va a Clasificar', 'Account': 'Cuenta', 'Delete': 'Eliminar', 'Save': 'Guardar', 'Delete this transaction?': '¿Eliminar esta transacción?',
  'Income saved: {m}': 'Ingreso guardado: {m}', 'Expense saved: {m}': 'Gasto guardado: {m}', 'Edit transaction': 'Editar transacción', 'Add transaction': 'Agregar transacción', 'Logged by {name}': 'Registrado por {name}',
  '{n} waiting': '{n} en espera', 'Queue is empty': 'Cola vacía', 'Spent this month': 'Gastado este mes', '{m} still uncategorized': '{m} sin clasificar', 'Everything is sorted.': 'Todo está clasificado.',
  'Log something with + and it lands here if you skip the category.': 'Registra algo con + y llegará aquí si omites la categoría.', 'Skip': 'Omitir', 'No guess yet': 'Sin sugerencia', 'No note': 'Sin nota',
  'Swipe right to file under {c}, left to skip': 'Desliza a la derecha para archivar en {c}, a la izquierda para omitir', 'Swipe left to skip, or tap a category': 'Desliza a la izquierda para omitir, o toca una categoría',
  'Skip for now': 'Omitir por ahora', '{e} {name}: {m} this month': '{e} {name}: {m} este mes', 'No guess for this one yet. Tap a category.': 'Aún sin sugerencia. Toca una categoría.',
  'New category': 'Nueva categoría', 'Left in your budgets': 'Te queda en tus presupuestos', 'Over your budgets by': 'Excedido en tus presupuestos por', '{a} of {b}': '{a} de {b}',
  'Tap a category to set a monthly limit.': 'Toca una categoría para fijar un límite mensual.', 'Over by {m}': 'Excedido por {m}', 'Nearly there: {m} left': 'Casi al límite: quedan {m}', '{m} left': 'quedan {m}', 'No limit': 'Sin límite',
  'Income categories': 'Categorías de ingresos', 'Name': 'Nombre', 'Emoji': 'Emoji', 'Type': 'Tipo', 'Color': 'Color', 'Monthly limit ({c})': 'Límite mensual ({c})',
  'Delete {name}? {n} transactions go back to Categorize.': '¿Eliminar {name}? {n} transacciones vuelven a Clasificar.', 'Delete {name}?': '¿Eliminar {name}?', 'Edit category': 'Editar categoría',
  'Cash': 'Efectivo', 'Bank account': 'Cuenta bancaria', 'Credit card': 'Tarjeta de crédito', 'Loan': 'Préstamo', 'Net worth': 'Patrimonio neto', 'You have': 'Tienes', 'You owe': 'Debes',
  'Cash and banks': 'Efectivo y bancos', 'Cards and loans': 'Tarjetas y préstamos', 'Due {d} · {x}': 'Vence {d} · {x}', 'today': 'hoy', 'tomorrow': 'mañana', 'in {n} days': 'en {n} días',
  'Statement {d}': 'Corte {d}', 'Installment {m}': 'Cuota {m}', '{p} of {t} paid · {r} left': '{p} de {t} pagadas · faltan {r}', 'Pay {m}': 'Pagar {m}', 'Log payment': 'Registrar pago',
  'Add a cash or bank account to pay from': 'Agrega una cuenta de efectivo o banco para pagar', 'Pay from': 'Pagar desde', 'Delete this payment?': '¿Eliminar este pago?', 'Payment': 'Pago',
  '{m} paid to {name}': '{m} pagados a {name}', 'Edit payment': 'Editar pago', 'Pay': 'Pagar', 'Day of month': 'Día del mes', 'e.g. 24 (optional)': 'ej. 24 (opcional)', 'Balance now': 'Saldo actual',
  'Amount owed now': 'Deuda actual', 'Statement day': 'Día de corte', 'Due day': 'Día de pago', 'Monthly installment': 'Cuota mensual', 'Total payments': 'Total de pagos', 'Already paid': 'Ya pagadas', 'Currency': 'Moneda',
  "This account has transactions, so it can't be deleted": 'Esta cuenta tiene transacciones, no se puede eliminar', 'Edit account': 'Editar cuenta', 'New account': 'Nueva cuenta',
  'Sync with Google Sheet (two phones)': 'Sincronizar con Google Sheets (dos celulares)', 'Web app link': 'Enlace de la aplicación web', 'Secret token': 'Token secreto', 'Your secret token': 'Tu token secreto',
  'Save and test': 'Guardar y probar', 'Re-send everything': 'Reenviar todo', 'Disconnect': 'Desconectar', 'Not connected': 'No conectado', 'Connected': 'Conectado',
  'Paste the full /exec link and your token': 'Pega el enlace completo /exec y tu token', 'Testing...': 'Probando...', 'Could not connect: {e}': 'No se pudo conectar: {e}', 'Connected. Syncing...': 'Conectado. Sincronizando...',
  'Synced {t}': 'Sincronizado {t}', ' · {n} received': ' · {n} recibidas', 'Will retry when online ({e})': 'Reintentará al volver la conexión ({e})',
  'script is outdated: paste the new code and deploy a new version': 'el script está desactualizado: pega el código nuevo e implementa una versión nueva',
  'Other currencies (optional)': 'Otras monedas (opcional)', 'Main currency': 'Moneda principal', 'Exchange rates: how many {b} one unit is worth (one per line, e.g. EUR 1.08)': 'Tipos de cambio: cuántos {b} vale una unidad (uno por línea, ej. EUR 1.08)',
  'Save currencies': 'Guardar monedas', 'Settings saved': 'Ajustes guardados', 'Export CSV': 'Exportar CSV', 'Swipe back again to exit': 'Desliza hacia atrás otra vez para salir', 'Pick a month': 'Elige un mes', 'Close': 'Cerrar', 'Back': 'Atrás', 'Profile': 'Perfil', 'Sync': 'Sincronización', 'Data and backup': 'Datos y respaldo', 'Currencies': 'Monedas', 'About and updates': 'Acerca de y actualizaciones', 'No name yet': 'Sin nombre aún', '{n} entries': '{n} movimientos', 'Only needed if you also spend in other currencies. Leave it as is for USD only.': 'Solo si también gastas en otras monedas. Déjalo así si solo usas USD.', 'Check for updates': 'Buscar actualizaciones', 'Version {v}': 'Versión {v}', 'Updating...': 'Actualizando...', "You're on the latest version ({v})": 'Tienes la última versión ({v})', 'Update available: {v}': 'Actualización disponible: {v}', 'Update': 'Actualizar', 'Could not check for updates (offline?)': 'No se pudo buscar actualizaciones (¿sin conexión?)', 'Appearance': 'Apariencia', 'Teal (original)': 'Verde azulado (original)', 'Blue': 'Azul', 'Red': 'Rojo', 'Purple': 'Morado', 'Green': 'Verde', 'Graphite': 'Grafito', 'Auto': 'Automático', 'Light': 'Claro', 'Dark': 'Oscuro', 'Month': 'Mes', 'Previous month': 'Mes anterior', 'Next month': 'Mes siguiente', 'Spent in {month}': 'Gastado en {month}', 'Import CSV': 'Importar CSV', 'Imported {n} entries ({k} already there)': 'Se importaron {n} movimientos ({k} ya estaban)', 'That file has no usable rows': 'Ese archivo no tiene filas válidas', 'Backup JSON': 'Respaldo JSON', 'Restore from backup': 'Restaurar respaldo',
  'Data lives only on this device. Back it up now and then.': 'Los datos viven solo en este dispositivo. Respáldalos de vez en cuando.', 'Replace everything with this backup ({n} transactions)?': '¿Reemplazar todo con este respaldo ({n} transacciones)?',
  'That file is not a valid backup': 'Ese archivo no es un respaldo válido', 'Logged {m}': 'Registrado {m}',
  'Language': 'Idioma', 'Your name': 'Tu nombre', 'Save profile': 'Guardar perfil', 'Saved': 'Guardado', 'Your name appears on every entry you log.': 'Tu nombre aparece en cada movimiento que registres.',
  'Welcome to Levi': 'Bienvenido a Levi', 'Pick your language and enter your name. Each entry will show who logged it.': 'Elige tu idioma e ingresa tu nombre. Cada movimiento mostrará quién lo registró.', 'Start': 'Empezar',
  '+ Income': '+ Ingreso', 'Add income': 'Agregar ingreso', 'Add expense': 'Agregar gasto',
};
const tr = (str, v) => { let r = (P.lang === 'es' && ES[str]) || str; if (v) for (const k in v) r = r.split('{' + k + '}').join(v[k]); return r; };
const DEF_CAT = { food: ['Food', 'Comida'], transport: ['Transport', 'Transporte'], home: ['Home', 'Hogar'], bills: ['Bills', 'Servicios'], health: ['Health', 'Salud'], fun: ['Fun', 'Ocio'], shopping: ['Shopping', 'Compras'], other: ['Other', 'Otros'], salary: ['Salary', 'Sueldo'], extra: ['Extra income', 'Ingreso extra'] };
const DEF_ACCT = { cash: ['Cash', 'Efectivo'], bank: ['Bank', 'Banco'] };
const defName = (tbl, x) => { const d = tbl[x.id]; return P.lang === 'es' && d && x.name === d[0] ? d[1] : x.name; };
const catName = c => defName(DEF_CAT, c), acctName = a => defName(DEF_ACCT, a);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return C.migrate(JSON.parse(raw));
    const old = localStorage.getItem('spend.v1');
    if (old) return C.migrate(JSON.parse(old));
  } catch (e) { /* fall through */ }
  return C.defaultState();
}
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast(tr('Could not save: storage is full')); } scheduleSync(); };
let pendingRender = false, dragging = false;

let tab = 'home', period = 'month', skipped = [];
const curMonth = () => C.ymd(new Date()).slice(0, 7);
let viewMonth = curMonth();
const isCur = () => viewMonth >= curMonth();
const anchor = () => { if (isCur()) { viewMonth = curMonth(); return new Date(); } const [y, m] = viewMonth.split('-').map(Number); return new Date(y, m, 0, 12); };
const monthLabel = () => { const [y, m] = viewMonth.split('-').map(Number); const l = new Date(y, m - 1, 1).toLocaleDateString(LOC(), { month: 'long', year: 'numeric' }); return l.charAt(0).toUpperCase() + l.slice(1); };
function monthSheet() {
  const inp = el('input', { type: 'month' }); inp.value = viewMonth; inp.max = curMonth();
  inp.onchange = () => { if (/^\d{4}-\d{2}$/.test(inp.value)) { viewMonth = inp.value > curMonth() ? curMonth() : inp.value; closeSheet(); render(); } };
  const cur = el('button', { type: 'button', className: 'primary', onclick: () => { viewMonth = curMonth(); closeSheet(); render(); } }, tr('This month'));
  openSheet(tr('Pick a month'), el('div', { className: 'form' }, field(tr('Month'), inp), cur));
}
function monthNav() {
  const [y, m] = viewMonth.split('-').map(Number);
  const shift = n => { viewMonth = C.ymd(new Date(y, m - 1 + n, 1)).slice(0, 7); render(); };
  return el('div', { className: 'monthNav' },
    el('button', { type: 'button', className: 'ghost', 'aria-label': tr('Previous month'), onclick: () => shift(-1) }, '‹'),
    el('button', { type: 'button', className: 'monthLabel' + (isCur() ? '' : ' past'), onclick: monthSheet }, monthLabel()),
    el('button', { type: 'button', className: 'ghost', disabled: isCur(), 'aria-label': tr('Next month'), onclick: () => shift(1) }, '›'));
}
const catById = id => S.categories.find(c => c.id === id);
const acctById = id => S.accounts.find(a => a.id === id);
const multi = () => Object.keys(S.rates).length > 1;
const kindOf = t => t.type === 'income' ? 'income' : 'expense';

/* ---------- helpers ---------- */
const fmts = {};
function money(cents, cur) {
  cur = cur || S.base;
  if (!fmts[cur]) { try { fmts[cur] = new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }); } catch (e) { fmts[cur] = { format: n => `${cur} ${n.toFixed(2)}` }; } }
  return fmts[cur].format(cents / 100);
}
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'style') Object.assign(e.style, v); else if (k in e) e[k] = v; else e.setAttribute(k, v);
  }
  kids.forEach(k => { if (k != null && k !== false) e.append(k); });
  return e;
}
function select(opts, value) {
  const s = el('select');
  opts.forEach(([v, l]) => s.append(el('option', { value: v }, l)));
  s.value = value; return s;
}
const field = (label, ...nodes) => el('label', { className: 'f' }, el('span', {}, label), ...nodes);
const short = d => d.toLocaleDateString(LOC(), { month: 'short', day: 'numeric' });

const shown = {};
function roll(node, key, to, fmtFn) {
  const f = fmtFn || money, from = shown[key] ?? to, t0 = performance.now(), dur = 450;
  shown[key] = to; node.textContent = f(from);
  if (from === to) return node;
  const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); node.textContent = f(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); return node;
}

let toastTimer;
function toast(msg, undo, label, ms) {
  const t = $('toast'); t.replaceChildren(el('span', {}, msg));
  if (undo) t.append(el('button', { onclick: () => { undo(); t.classList.remove('on'); } }, tr(label || 'Undo')));
  t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms || (undo ? 5000 : 2200));
}

function openSheet(title, node) {
  const sh = $('sheet');
  sh.replaceChildren(el('div', { className: 'grab' }), el('h2', {}, title), node);
  $('scrim').classList.add('on'); sh.classList.add('on'); sh.scrollTop = 0;
}
function closeSheet() { $('scrim').classList.remove('on'); $('sheet').classList.remove('on'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (pendingRender) { pendingRender = false; render(); } }
let lockSheet = false;
$('scrim').onclick = () => { if (!lockSheet) closeSheet(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lockSheet) closeSheet(); });

/* ---------- navigation ---------- */
const TABS = [['home', '🏠', 'Home'], ['sort', '🗂️', 'Categorize'], ['budgets', '🎯', 'Budgets'], ['accounts', '💳', 'Accounts']];
function renderNav() {
  const n = C.uncategorized(S).length;
  $('nav').replaceChildren(...TABS.map(([id, ic, label]) => el('button', { className: 'tab' + (tab === id ? ' on' : ''), onclick: () => { tab = id; render(); window.scrollTo(0, 0); } },
    el('span', { className: 'ic' }, ic), tr(label), id === 'sort' && n ? el('i', { className: 'badge' }, String(n)) : null)));
}
function render() {
  const inSettings = !!route;
  $('nav').hidden = inSettings; $('fab').hidden = inSettings; $('fabIncome').hidden = inSettings;
  if (inSettings) { $('screen').replaceChildren(renderSettings()); return; }
  renderNav();
  const view = { home: renderHome, sort: renderSort, budgets: renderBudgets, accounts: renderAccounts }[tab]();
  $('screen').replaceChildren(view);
}

/* ---------- transactions ---------- */
function upsertTx(rec) {
  const i = S.txs.findIndex(t => t.id === rec.id);
  if (!rec.by) { const by = i >= 0 ? S.txs[i].by : P.user; if (by) rec.by = by; }
  if (i >= 0) S.txs[i] = rec; else S.txs.push(rec);
}
function addFromDraft(d) {
  const rec = { id: C.uid(), ts: Date.now(), type: d.type, amt: d.amt, currency: d.currency, categoryId: d.categoryId || null, accountId: d.accountId, note: d.note || '', date: d.date };
  upsertTx(rec); S.lastAccountId = rec.accountId; save(); return rec;
}

const an = id => { const a = acctById(id); return a ? acctName(a) : '?'; };
function txRow(tx) {
  let dot, title, sub, amtText, cls = '';
  if (tx.type === 'payment') {
    dot = el('span', { className: 'dot', style: { background: 'var(--line)' } }, '🔁');
    title = tx.note || tr('Debt payment');
    sub = `${an(tx.accountId)} → ${an(tx.toAccountId)}`;
    amtText = money(tx.amt, tx.currency); cls = 'neutral';
  } else {
    const c = catById(tx.categoryId), a = acctById(tx.accountId);
    dot = c ? el('span', { className: 'dot', style: { background: c.color + '2e' } }, c.emoji) : el('span', { className: 'dot unk' }, '❔');
    title = tx.note || (c ? catName(c) : tr('Uncategorized'));
    sub = `${c ? catName(c) : tr('Uncategorized')}${a ? ' · ' + acctName(a) : ''}`;
    amtText = (tx.type === 'income' ? '+' : '-') + money(tx.amt, tx.currency); cls = tx.type === 'income' ? 'pos' : '';
  }
  if (tx.by) sub += ' · ' + tx.by;
  const row = el('button', { className: 'row', type: 'button' }, dot, el('span', { className: 't' }, el('div', {}, title), el('small', {}, sub)), el('span', { className: 'a ' + cls }, amtText));
  row.onclick = () => tx.type === 'payment' ? paySheet(acctById(tx.toAccountId), tx) : txSheet(tx, tx);
  return row;
}

/* ---------- Home ---------- */
function renderHome() {
  const now = anchor(), cur = isCur(), snap = C.snapshot(S, now), root = el('div');
  root.append(el('div', { className: 'head' },
    el('div', {}, el('small', {}, new Date().toLocaleDateString(LOC(), { weekday: 'long', month: 'long', day: 'numeric' })), el('h1', {}, tr('Spending'))),
    el('button', { className: 'ghost', onclick: settingsSheet, 'aria-label': tr('Settings') }, '⚙︎')));
  root.append(monthNav());

  const cols = [['today', tr('Today'), snap.today], ['week', tr('This week'), snap.week], ['month', tr('This month'), snap.month]];
  if (cur) root.append(el('div', { className: 'periods' }, ...cols.map(([id, label, val]) =>
    el('button', { className: 'period' + (period === id ? ' on' : ''), onclick: () => { period = id; render(); } }, el('small', {}, label), roll(el('b'), 'p-' + id, val)))));
  else root.append(el('div', { className: 'periods one' }, el('div', { className: 'period on' }, el('small', {}, tr('Spent in {month}', { month: monthLabel() })), roll(el('b'), 'p-past', snap.month))));

  const ratio = snap.income > 0 ? Math.min(100, snap.expenses / snap.income * 100) : (snap.expenses > 0 ? 100 : 0);
  root.append(el('div', { className: 'flow' },
    el('button', { className: 'stat', onclick: () => txSheet({ type: 'income' }) }, el('small', {}, tr('Income +')), roll(el('b', { className: 'pos' }), 'inc', snap.income)),
    el('div', {}, el('small', {}, tr('Expenses')), roll(el('b'), 'exp', snap.expenses)),
    el('div', {}, el('small', {}, tr('Net')), roll(el('b', { className: snap.net >= 0 ? 'pos' : 'neg' }), 'net', snap.net)),
    el('div', { className: 'meter' }, el('i', { style: { width: ratio + '%' }, className: ratio >= 100 ? 'over' : '' }))));

  const watch = !cur ? [] : C.budgetRows(S, now).filter(r => r.state === 'warn' || r.state === 'over');
  if (watch.length) root.append(el('div', { className: 'watch' }, ...watch.map(r => el('button', { className: 'pill ' + r.state, onclick: () => { tab = 'budgets'; render(); } }, `${r.cat.emoji} ${catName(r.cat)} ${Math.round(r.pct * 100)}%`))));
  const n = C.uncategorized(S).length;
  if (n) root.append(el('button', { className: 'banner', onclick: () => { tab = 'sort'; render(); } }, el('span', {}, `🗂️ ${tr('{n} to categorize', { n })}`), el('span', {}, '›')));

  const list = el('section', { className: 'list' });
  const per = cur ? period : 'month';
  const txs = S.txs.filter(t => C.inPeriod(t, per, now)).sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));
  if (!txs.length) list.append(el('div', { className: 'empty' }, per === 'today' ? tr('Nothing logged today. Tap + to add one.') : tr('No transactions in this period.')));
  let day = null, i = 0;
  const dayTotal = {}; txs.forEach(t => { if (t.type === 'expense') dayTotal[t.date] = (dayTotal[t.date] || 0) + C.toBase(S, t); });
  for (const t of txs) {
    if (t.date !== day) { day = t.date; list.append(el('div', { className: 'day' }, el('span', {}, C.parseYmd(day).toLocaleDateString(LOC(), { weekday: 'short', month: 'short', day: 'numeric' })), el('span', {}, dayTotal[day] ? money(dayTotal[day]) : ''))); }
    const r = txRow(t); r.style.animationDelay = Math.min(i++, 12) * 30 + 'ms'; list.append(r);
  }
  root.append(list);
  return root;
}

/* ---------- Add / edit transaction ---------- */
function voiceButton(onText) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const b = el('button', { type: 'button', className: 'mic', 'aria-label': tr('Speak an expense') }, '🎙️');
  b.onclick = () => {
    const r = new SR(); r.lang = LOC(); r.interimResults = false; r.maxAlternatives = 1;
    b.classList.add('live');
    r.onresult = ev => onText(ev.results[0][0].transcript);
    r.onend = () => b.classList.remove('live'); r.onerror = () => { b.classList.remove('live'); toast(tr('Could not hear that')); };
    try { r.start(); } catch (e) { b.classList.remove('live'); }
  };
  return b;
}

function txSheet(draft, existing) {
  const d = Object.assign({ type: 'expense', currency: S.base, categoryId: null, accountId: S.lastAccountId || S.accounts[0].id, note: '', date: C.ymd(new Date()), amt: null }, draft || {});
  if (!S.rates[d.currency]) d.currency = S.base;
  if (!acctById(d.accountId)) d.accountId = S.accounts[0].id;
  const form = el('form', { className: 'form', autocomplete: 'off' });
  const seg = el('div', { className: 'seg' }), chips = el('div', { className: 'chips' });
  const amt = el('input', { className: 'bigamt', placeholder: '0.00', inputMode: 'decimal' }); amt.value = d.amt ? (d.amt / 100).toFixed(2) : '';
  const cur = select(Object.keys(S.rates).map(c => [c, c]), d.currency);
  const acct = select(S.accounts.map(a => [a.id, `${a.emoji} ${acctName(a)}`]), d.accountId);
  const note = el('input', { type: 'text', placeholder: tr('Note (optional)'), maxLength: 80 }); note.value = d.note || '';
  const date = el('input', { type: 'date' }); date.value = d.date;

  const drawSeg = () => seg.replaceChildren(...[['expense', 'Expense'], ['income', 'Income']].map(([v, l]) =>
    el('button', { type: 'button', className: d.type === v ? 'on' : '', onclick: () => { d.type = v; if (d.categoryId && catById(d.categoryId).kind !== v) d.categoryId = null; drawSeg(); drawChips(); } }, tr(l))));
  const drawChips = () => chips.replaceChildren(...S.categories.filter(c => c.kind === d.type).map(c => {
    const b = el('button', { type: 'button', className: 'chip' + (d.categoryId === c.id ? ' on' : ''), onclick: () => { d.categoryId = d.categoryId === c.id ? null : c.id; drawChips(); } }, `${c.emoji} ${catName(c)}`);
    b.style.setProperty('--c', c.color); return b;
  }), el('span', { className: 'later' }, d.categoryId ? '' : tr('No category: it goes to Categorize')));
  drawSeg(); drawChips();

  const mic = voiceButton(text => {
    const p = C.parseQuick(S, text);
    if (p.amt) amt.value = (p.amt / 100).toFixed(2);
    cur.value = p.currency; if (p.note) note.value = p.note; d.type = p.type; d.categoryId = p.categoryId; drawSeg(); drawChips();
  });
  cur.hidden = !multi();
  form.append(seg, el('div', { className: 'amtRow' }, multi() ? cur : el('span', { className: 'curTag' }, '$'), amt, mic), chips, field(tr('Account'), acct), note, date, ...(existing && existing.by ? [el('small', { className: 'fine' }, tr('Logged by {name}', { name: existing.by }))] : []));
  const actions = el('div', { className: 'actions' });
  if (existing) actions.append(el('button', { type: 'button', className: 'danger', onclick: () => { if (!confirm(tr('Delete this transaction?'))) return; S.txs = S.txs.filter(t => t.id !== existing.id); save(); closeSheet(); render(); } }, tr('Delete')));
  actions.append(el('button', { type: 'submit', className: 'primary' }, tr('Save')));
  form.append(actions);
  form.onsubmit = e => {
    e.preventDefault();
    const cents = C.parseAmount(amt.value);
    if (!(cents > 0)) { amt.focus(); amt.classList.add('shake'); setTimeout(() => amt.classList.remove('shake'), 400); return; }
    const rec = { id: existing ? existing.id : C.uid(), ts: existing ? existing.ts : Date.now(), type: d.type, amt: cents, currency: cur.value, categoryId: d.categoryId, accountId: acct.value, note: note.value.trim(), date: date.value || C.ymd(new Date()) };
    upsertTx(rec); S.lastAccountId = rec.accountId; save(); closeSheet(); render();
    toast(tr(d.type === 'income' ? 'Income saved: {m}' : 'Expense saved: {m}', { m: money(cents, rec.currency) }));
  };
  openSheet(tr(existing ? 'Edit transaction' : 'Add transaction'), form);
  if (!existing && !d.amt) setTimeout(() => amt.focus(), 300);
}
$('fab').onclick = () => txSheet();
$('fabIncome').onclick = () => txSheet({ type: 'income' });

/* ---------- Categorize (swipe queue) ---------- */
function renderSort() {
  const now = new Date(), root = el('div');
  let queue = C.uncategorized(S);
  queue = queue.filter(t => !skipped.includes(t.id)).concat(skipped.map(id => queue.find(t => t.id === id)).filter(Boolean));
  root.append(el('div', { className: 'head' }, el('div', {}, el('small', {}, queue.length ? tr('{n} waiting', { n: queue.length }) : tr('Queue is empty')), el('h1', {}, tr('Categorize')))));

  // cumulative month spend: grey slice shrinks as you sort
  const byCat = C.monthByCategory(S, now), total = Object.values(byCat).reduce((a, b) => a + b, 0);
  const segs = S.categories.filter(c => byCat[c.id]).map(c => el('i', { style: { background: c.color, flexGrow: byCat[c.id] }, title: catName(c) }));
  if (byCat._none) segs.push(el('i', { className: 'none', style: { flexGrow: byCat._none }, title: tr('Uncategorized') }));
  root.append(el('div', { className: 'cum' }, el('div', { className: 'cumTop' }, el('small', {}, tr('Spent this month')), roll(el('b'), 'cum', total)), el('div', { className: 'bar' }, ...segs),
    byCat._none ? el('small', { className: 'cumNote' }, tr('{m} still uncategorized', { m: money(byCat._none) })) : null));

  if (!queue.length) { root.append(el('div', { className: 'empty big' }, el('div', { className: 'bigEmoji' }, '🎉'), tr('Everything is sorted.'), el('br'), tr('Log something with + and it lands here if you skip the category.'))); return root; }

  const tx = queue[0], sug = C.suggestCategory(S, tx), sugCat = sug && catById(sug), a = acctById(tx.accountId);
  const stack = el('div', { className: 'stack' });
  if (queue[1]) stack.append(el('div', { className: 'card ghostCard' }));
  const card = el('div', { className: 'card top' },
    el('div', { className: 'stamp left' }, tr('Skip')), el('div', { className: 'stamp right' }, sugCat ? `${sugCat.emoji} ${catName(sugCat)}` : tr('No guess yet')),
    el('small', {}, tr(tx.type === 'income' ? 'Income' : 'Expense')),
    el('div', { className: 'cAmt' }, money(tx.amt, tx.currency)),
    el('div', { className: 'cNote' }, tx.note || tr('No note')),
    el('small', {}, `${a ? a.emoji + ' ' + acctName(a) : ''} · ${short(C.parseYmd(tx.date))}${tx.by ? ' · ' + tx.by : ''}`));
  stack.append(card); root.append(stack);
  attachSwipe(card, tx, sugCat);
  root.append(el('div', { className: 'hint' }, sugCat ? tr('Swipe right to file under {c}, left to skip', { c: catName(sugCat) }) : tr('Swipe left to skip, or tap a category')));

  const grid = el('div', { className: 'grid' });
  const prefix = C.ymd(now).slice(0, 7);
  S.categories.filter(c => c.kind === kindOf(tx)).forEach(c => {
    const spent = C.categorySpent(S, c.id, prefix), st = C.budgetStatus(spent, c.limit);
    const b = el('button', { className: 'cat' + (sug === c.id ? ' sug' : '') + (st.state === 'over' ? ' over' : st.state === 'warn' ? ' warn' : ''), onclick: () => flyAssign(card, tx, c.id, 1) },
      el('span', { className: 'ce' }, c.emoji), el('span', { className: 'cn' }, catName(c)), el('small', {}, spent ? money(spent) : '$0'),
      c.limit ? el('span', { className: 'mini' }, el('i', { style: { width: Math.min(100, spent / c.limit * 100) + '%', background: st.state === 'over' ? 'var(--danger)' : st.state === 'warn' ? 'var(--warn)' : c.color } })) : null);
    b.style.setProperty('--c', c.color); grid.append(b);
  });
  root.append(grid);
  root.append(el('button', { className: 'link', onclick: () => { skipped = skipped.filter(i => i !== tx.id); skipped.push(tx.id); render(); } }, tr('Skip for now')));
  return root;
}
function assignCategory(tx, catId) {
  const prev = tx.categoryId; tx.categoryId = catId; save(); render();
  const c = catById(catId);
  toast(tr('{e} {name}: {m} this month', { e: c.emoji, name: catName(c), m: money(C.categorySpent(S, catId, C.ymd(new Date()).slice(0, 7))) }), () => { tx.categoryId = prev; save(); render(); });
}
function flyAssign(card, tx, catId, dir) {
  card.style.transition = 'transform .25s ease-in, opacity .25s'; card.style.transform = `translateX(${dir * 140}%) rotate(${dir * 18}deg)`; card.style.opacity = '0';
  setTimeout(() => assignCategory(tx, catId), 200);
}
function attachSwipe(card, tx, sugCat) {
  let sx = 0, dx = 0, drag = false;
  const L = card.querySelector('.stamp.left'), R = card.querySelector('.stamp.right');
  card.addEventListener('pointerdown', e => { drag = true; dragging = true; sx = e.clientX; dx = 0; card.style.transition = 'none'; if (card.setPointerCapture) card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', e => {
    if (!drag) return; dx = e.clientX - sx;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 16}deg)`;
    L.style.opacity = dx < 0 ? Math.min(1, -dx / 90) : 0; R.style.opacity = dx > 0 ? Math.min(1, dx / 90) : 0;
  });
  const end = () => {
    if (!drag) return; drag = false; dragging = false;
    if (dx > 90 && sugCat) return flyAssign(card, tx, sugCat.id, 1);
    if (dx < -90) { card.style.transition = 'transform .25s ease-in, opacity .25s'; card.style.transform = 'translateX(-140%) rotate(-18deg)'; card.style.opacity = '0'; return void setTimeout(() => { skipped = skipped.filter(i => i !== tx.id); skipped.push(tx.id); render(); }, 200); }
    if (dx > 90) toast(tr('No guess for this one yet. Tap a category.'));
    card.style.transition = 'transform .4s cubic-bezier(.2,.9,.25,1.2)'; card.style.transform = ''; L.style.opacity = 0; R.style.opacity = 0; dx = 0;
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}

/* ---------- Budgets ---------- */
function renderBudgets() {
  const now = anchor(), rows = C.budgetRows(S, now), root = el('div');
  const limited = rows.filter(r => r.limit), sumLimit = limited.reduce((s, r) => s + r.limit, 0), sumSpent = limited.reduce((s, r) => s + r.spent, 0);
  root.append(el('div', { className: 'head' }, el('div', {}, el('h1', {}, tr('Budgets'))),
    el('button', { className: 'ghost', onclick: () => catSheet(null), 'aria-label': tr('New category') }, '+')));
  root.append(monthNav());
  if (sumLimit) {
    const left = sumLimit - sumSpent;
    root.append(el('div', { className: 'sumcard' }, el('small', {}, tr(left >= 0 ? 'Left in your budgets' : 'Over your budgets by')), roll(el('b', { className: left < 0 ? 'neg' : '' }), 'left', Math.abs(left)),
      el('div', { className: 'track' }, el('i', { style: { width: Math.min(100, sumSpent / sumLimit * 100) + '%' } })), el('small', {}, tr('{a} of {b}', { a: money(sumSpent), b: money(sumLimit) }))));
  } else root.append(el('div', { className: 'empty' }, tr('Tap a category to set a monthly limit.')));
  const order = rows.slice().sort((a, b) => (b.limit ? 1 : 0) - (a.limit ? 1 : 0) || (b.pct - a.pct) || (b.spent - a.spent));
  const list = el('div', { className: 'list' });
  order.forEach(r => {
    const c = r.cat, fill = r.state === 'over' ? 'var(--danger)' : r.state === 'warn' ? 'var(--warn)' : c.color;
    const note = r.state === 'over' ? tr('Over by {m}', { m: money(-r.remaining) }) : r.state === 'warn' ? tr('Nearly there: {m} left', { m: money(r.remaining) }) : r.limit ? tr('{m} left', { m: money(r.remaining) }) : tr('No limit');
    list.append(el('button', { className: 'bud ' + r.state, onclick: () => catSheet(c) },
      el('span', { className: 'dot', style: { background: c.color + '2e' } }, c.emoji),
      el('span', { className: 'bt' }, el('span', { className: 'btop' }, el('b', {}, catName(c)), el('span', {}, r.limit ? `${money(r.spent)} / ${money(r.limit)}` : money(r.spent))),
        el('span', { className: 'track' }, el('i', { style: { width: (r.limit ? Math.min(100, r.pct * 100) : 0) + '%', background: fill } })), el('small', { className: r.state }, note))));
  });
  root.append(list);
  const inc = S.categories.filter(c => c.kind === 'income');
  root.append(el('div', { className: 'day' }, el('span', {}, tr('Income categories'))), el('div', { className: 'chips' }, ...inc.map(c => { const b = el('button', { className: 'chip', onclick: () => catSheet(c) }, `${c.emoji} ${catName(c)}`); b.style.setProperty('--c', c.color); return b; })));
  return root;
}
const SWATCHES = ['#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4', '#14b8a6', '#22c55e', '#eab308', '#78716c'];
function catSheet(cat) {
  const d = cat ? Object.assign({}, cat) : { id: C.uid(), name: '', emoji: '✨', color: SWATCHES[0], limit: null, kind: 'expense' };
  const form = el('form', { className: 'form' });
  const emoji = el('input', { type: 'text', maxLength: 8, className: 'emojiIn' }); emoji.value = d.emoji;
  const name = el('input', { type: 'text', placeholder: tr('Name'), maxLength: 24 }); name.value = catName(d);
  const limit = el('input', { inputMode: 'decimal', placeholder: tr('No limit') }); limit.value = d.limit ? (d.limit / 100).toFixed(2) : '';
  const kind = select([['expense', tr('Expense')], ['income', tr('Income')]], d.kind); kind.disabled = !!cat;
  const sw = el('div', { className: 'swatches' });
  const drawSw = () => sw.replaceChildren(...SWATCHES.map(c => { const b = el('button', { type: 'button', className: 'sw' + (d.color === c ? ' on' : ''), style: { background: c }, 'aria-label': c, onclick: () => { d.color = c; drawSw(); } }); return b; }));
  drawSw();
  const limitField = field(tr('Monthly limit ({c})', { c: S.base }), limit);
  kind.onchange = () => { limitField.hidden = kind.value === 'income'; };
  limitField.hidden = d.kind === 'income';
  form.append(el('div', { className: 'twoCol' }, field(tr('Emoji'), emoji), field(tr('Name'), name)), field(tr('Type'), kind), field(tr('Color'), sw), limitField);
  const actions = el('div', { className: 'actions' });
  if (cat) actions.append(el('button', { type: 'button', className: 'danger', onclick: () => {
    const n = S.txs.filter(t => t.categoryId === cat.id).length;
    if (!confirm(n ? tr('Delete {name}? {n} transactions go back to Categorize.', { name: catName(cat), n }) : tr('Delete {name}?', { name: catName(cat) }))) return;
    S.txs.forEach(t => { if (t.categoryId === cat.id) t.categoryId = null; }); S.categories = S.categories.filter(c => c.id !== cat.id); save(); closeSheet(); render();
  } }, tr('Delete')));
  actions.append(el('button', { type: 'submit', className: 'primary' }, tr('Save'))); form.append(actions);
  form.onsubmit = e => {
    e.preventDefault();
    if (!name.value.trim()) { name.focus(); return; }
    d.name = name.value.trim(); d.emoji = emoji.value.trim() || '✨'; d.kind = kind.value;
    const l = C.parseAmount(limit.value); d.limit = d.kind === 'expense' && l > 0 ? l : null;
    if (cat) Object.assign(cat, d); else S.categories.push(d);
    save(); closeSheet(); render();
  };
  openSheet(tr(cat ? 'Edit category' : 'New category'), form);
}

/* ---------- Accounts & debts ---------- */
const KIND_LABEL = { cash: 'Cash', bank: 'Bank account', card: 'Credit card', loan: 'Loan' };
function renderAccounts() {
  const now = new Date(), root = el('div');
  let assets = 0, debt = 0;
  S.accounts.forEach(a => { const v = C.conv(S, C.accountBalance(S, a), a.currency, S.base); if (C.isDebt(a)) debt += Math.max(0, v); else assets += v; });
  root.append(el('div', { className: 'head' }, el('div', {}, el('small', {}, tr('Net worth')), roll(el('h1'), 'nw', assets - debt)), el('button', { className: 'ghost', onclick: () => acctSheet(null), 'aria-label': tr('New account') }, '+')));
  root.append(el('div', { className: 'flow two' }, el('div', {}, el('small', {}, tr('You have')), roll(el('b', { className: 'pos' }), 'as', assets)), el('div', {}, el('small', {}, tr('You owe')), roll(el('b', { className: debt ? 'neg' : '' }), 'db', debt))));
  const group = (title, list) => {
    if (!list.length) return;
    root.append(el('div', { className: 'day' }, el('span', {}, title)));
    list.forEach(a => root.append(acctCard(a, now)));
  };
  group(tr('Cash and banks'), S.accounts.filter(a => !C.isDebt(a)));
  group(tr('Cards and loans'), S.accounts.filter(C.isDebt));
  return root;
}
function acctCard(a, now) {
  const bal = C.accountBalance(S, a), card = el('div', { className: 'acct' });
  const head = el('button', { className: 'ahead', onclick: () => acctSheet(a) }, el('span', { className: 'dot' }, a.emoji), el('span', { className: 't' }, el('div', {}, acctName(a)), el('small', {}, tr(KIND_LABEL[a.kind]) + (a.currency !== S.base ? ' · ' + a.currency : ''))),
    el('span', { className: 'a ' + (C.isDebt(a) ? 'neg' : '') }, money(C.isDebt(a) ? Math.max(0, bal) : bal, a.currency)));
  card.append(head);
  if (C.isDebt(a)) {
    const info = C.debtInfo(S, a, now), pills = el('div', { className: 'pills' });
    if (info.due) {
      const dd = info.daysToDue, cls = dd <= 3 ? 'over' : dd <= 7 ? 'warn' : '';
      pills.append(el('span', { className: 'pill ' + cls }, tr('Due {d} · {x}', { d: short(info.due), x: dd === 0 ? tr('today') : dd === 1 ? tr('tomorrow') : tr('in {n} days', { n: dd }) })));
    }
    if (info.statement) pills.append(el('span', { className: 'pill' }, tr('Statement {d}', { d: short(info.statement) })));
    if (a.installment) pills.append(el('span', { className: 'pill' }, tr('Installment {m}', { m: money(a.installment, a.currency) })));
    card.append(pills);
    if (info.total) card.append(el('div', { className: 'pay' }, el('span', { className: 'track' }, el('i', { style: { width: Math.min(100, info.paid / info.total * 100) + '%' } })), el('small', {}, tr('{p} of {t} paid · {r} left', { p: info.paid, t: info.total, r: info.remaining }))));
    card.append(el('button', { className: 'payBtn', onclick: () => paySheet(a) }, a.installment ? tr('Pay {m}', { m: money(a.installment, a.currency) }) : tr('Log payment')));
  }
  return card;
}
function paySheet(debt, existing) {
  if (!debt) return;
  const payers = S.accounts.filter(a => !C.isDebt(a));
  if (!payers.length) { toast(tr('Add a cash or bank account to pay from')); return; }
  const amt = el('input', { className: 'bigamt', inputMode: 'decimal', placeholder: '0.00' });
  amt.value = existing ? (existing.amt / 100).toFixed(2) : (debt.installment ? (debt.installment / 100).toFixed(2) : '');
  const from = select(payers.map(a => [a.id, `${a.emoji} ${acctName(a)}`]), existing ? existing.accountId : (payers.find(a => a.id === S.lastAccountId) || payers[0]).id);
  const date = el('input', { type: 'date' }); date.value = existing ? existing.date : C.ymd(new Date());
  const form = el('form', { className: 'form' }, el('div', { className: 'amtRow' }, el('span', { className: 'curTag' }, debt.currency), amt), field(tr('Pay from'), from), date);
  const actions = el('div', { className: 'actions' });
  if (existing) actions.append(el('button', { type: 'button', className: 'danger', onclick: () => { if (!confirm(tr('Delete this payment?'))) return; S.txs = S.txs.filter(t => t.id !== existing.id); save(); closeSheet(); render(); } }, tr('Delete')));
  actions.append(el('button', { type: 'submit', className: 'primary' }, tr('Log payment'))); form.append(actions);
  form.onsubmit = e => {
    e.preventDefault(); const cents = C.parseAmount(amt.value);
    if (!(cents > 0)) { amt.focus(); return; }
    upsertTx({ id: existing ? existing.id : C.uid(), ts: existing ? existing.ts : Date.now(), type: 'payment', amt: cents, currency: debt.currency, categoryId: null, accountId: from.value, toAccountId: debt.id, note: `${tr('Payment')}: ${acctName(debt)}`, date: date.value || C.ymd(new Date()) });
    S.lastAccountId = from.value; save(); closeSheet(); render(); toast(tr('{m} paid to {name}', { m: money(cents, debt.currency), name: acctName(debt) }));
  };
  openSheet(`${tr(existing ? 'Edit payment' : 'Pay')}: ${acctName(debt)}`, form);
}
function acctSheet(acct) {
  const d = acct ? Object.assign({}, acct) : { id: C.uid(), name: '', emoji: '💵', kind: 'cash', currency: S.base, opening: 0 };
  const form = el('form', { className: 'form' });
  const emoji = el('input', { type: 'text', maxLength: 8, className: 'emojiIn' }); emoji.value = d.emoji;
  const name = el('input', { type: 'text', placeholder: tr('Name'), maxLength: 24 }); name.value = acctName(d);
  const kind = select(Object.entries(KIND_LABEL).map(([k, v]) => [k, tr(v)]), d.kind), cur = select(Object.keys(S.rates).map(c => [c, c]), d.currency);
  const money0 = v => v ? (v / 100).toFixed(2) : '';
  const opening = el('input', { inputMode: 'decimal', placeholder: '0.00' }); opening.value = money0(d.opening);
  const openingField = field(tr('Balance now'), opening);
  const stmt = el('input', { type: 'number', min: 1, max: 31, placeholder: tr('Day of month') }); stmt.value = d.statementDay || '';
  const due = el('input', { type: 'number', min: 1, max: 31, placeholder: tr('Day of month') }); due.value = d.dueDay || '';
  const inst = el('input', { inputMode: 'decimal', placeholder: '0.00' }); inst.value = money0(d.installment);
  const total = el('input', { type: 'number', min: 0, placeholder: tr('e.g. 24 (optional)') }); total.value = d.totalPayments || '';
  const paid = el('input', { type: 'number', min: 0, placeholder: '0' }); paid.value = d.paidBase || '';
  const stmtField = field(tr('Statement day'), stmt);
  const debtBox = el('div', { className: 'debtBox' }, el('div', { className: 'twoCol' }, stmtField, field(tr('Due day'), due)), field(tr('Monthly installment'), inst), el('div', { className: 'twoCol' }, field(tr('Total payments'), total), field(tr('Already paid'), paid)));
  const sync = () => { const debt = kind.value === 'card' || kind.value === 'loan'; debtBox.hidden = !debt; stmtField.hidden = kind.value !== 'card'; openingField.firstChild.textContent = tr(debt ? 'Amount owed now' : 'Balance now'); };
  kind.onchange = sync; sync();
  form.append(el('div', { className: 'twoCol' }, field(tr('Emoji'), emoji), field(tr('Name'), name)), el('div', { className: multi() ? 'twoCol' : '' }, field(tr('Type'), kind), multi() ? field(tr('Currency'), cur) : null), openingField, debtBox);
  const actions = el('div', { className: 'actions' });
  if (acct) actions.append(el('button', { type: 'button', className: 'danger', onclick: () => {
    if (S.txs.some(t => t.accountId === acct.id || t.toAccountId === acct.id)) { toast(tr("This account has transactions, so it can't be deleted")); return; }
    if (!confirm(tr('Delete {name}?', { name: acctName(acct) }))) return; S.accounts = S.accounts.filter(a => a.id !== acct.id); save(); closeSheet(); render();
  } }, tr('Delete')));
  actions.append(el('button', { type: 'submit', className: 'primary' }, tr('Save'))); form.append(actions);
  form.onsubmit = e => {
    e.preventDefault();
    if (!name.value.trim()) { name.focus(); return; }
    const o = C.parseAmount(opening.value), debt = kind.value === 'card' || kind.value === 'loan';
    const rec = { id: d.id, name: name.value.trim(), emoji: emoji.value.trim() || '💵', kind: kind.value, currency: cur.value, opening: o > 0 ? o : 0 };
    if (debt) {
      const i = C.parseAmount(inst.value);
      Object.assign(rec, { dueDay: +due.value || 0, statementDay: kind.value === 'card' ? (+stmt.value || 0) : 0, installment: i > 0 ? i : 0, totalPayments: +total.value || 0, paidBase: +paid.value || 0 });
    }
    if (acct) { S.accounts[S.accounts.findIndex(a => a.id === acct.id)] = rec; } else S.accounts.push(rec);
    save(); closeSheet(); render();
  };
  openSheet(tr(acct ? 'Edit account' : 'New account'), form);
}


/* ---------- Google Sheet sync: two-way, for you and one other phone ---------- */
const SYNC_KEY = 'spend.sync', META_KEY = 'spend.syncmeta', SEQ_KEY = 'spend.syncseq';
const loadJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const syncCfg = () => loadJSON(SYNC_KEY, null);
let syncing = false, syncDirty = false, syncTimer, statusNode = null, syncStatus = localStorage.getItem('spend.syncstatus') || '';
function setStatus(msg) { syncStatus = msg; try { localStorage.setItem('spend.syncstatus', msg); } catch (e) { /* ignore */ } if (statusNode) statusNode.textContent = msg; }
const txRowOut = t => [t.id, t.date, t.type, +(t.amt / 100).toFixed(2), t.currency, (catById(t.categoryId) || {}).name || '', (acctById(t.accountId) || {}).name || '', (acctById(t.toAccountId) || {}).name || '', t.note || '', t.by || ''];
function snapshots() {
  const now = new Date(), prefix = C.ymd(now).slice(0, 7);
  return {
    accounts: S.accounts.map(a => { const i = C.isDebt(a) ? C.debtInfo(S, a, now) : null, b = C.accountBalance(S, a); return [a.name, KIND_LABEL[a.kind], +((C.isDebt(a) ? Math.max(0, b) : b) / 100).toFixed(2), a.dueDay || '', a.installment ? +(a.installment / 100).toFixed(2) : '', i ? i.paid : '', i && i.total ? i.total : '']; }),
    categories: S.categories.map(c => [c.name, c.kind, c.limit ? +(c.limit / 100).toFixed(2) : '', +(C.categorySpent(S, c.id, prefix) / 100).toFixed(2)]),
  };
}
async function postSheet(cfg, payload) {
  const r = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token: cfg.token }, payload)) });
  const j = await r.json(); if (!j.ok) throw new Error(j.error || 'failed'); return j;
}
const collOf = k => k === 'tx' ? S.txs : k === 'cat' ? S.categories : S.accounts;
function localRecords() {
  const m = {};
  S.txs.forEach(t => { m['tx:' + t.id] = { k: 'tx', id: t.id, data: t }; });
  S.categories.forEach(c => { m['cat:' + c.id] = { k: 'cat', id: c.id, data: c }; });
  S.accounts.forEach(a => { m['acct:' + a.id] = { k: 'acct', id: a.id, data: a }; });
  return m;
}
// Which local records changed since we last synced them? (compare with what we last saw)
function detectLocal(meta, force) {
  const now = Date.now(), cur = localRecords(), out = [], pushed = new Set(), dirtyCat = new Set(), dirtyAcct = new Set();
  const bump = (key, r, j) => { const m = meta[key], u = Math.max(now, (m ? m.u : 0) + 1); meta[key] = { u, j }; pushed.add(key); out.push({ k: r.k, id: String(r.id), u, d: 0, data: r.data, row: r.k === 'tx' ? txRowOut(r.data) : null }); };
  for (const [key, r] of Object.entries(cur)) {
    const j = JSON.stringify(r.data), m = meta[key];
    if (force || !m || m.d || m.j !== j) { bump(key, r, j); if (r.k === 'cat') dirtyCat.add(r.id); if (r.k === 'acct') dirtyAcct.add(r.id); }
  }
  if (dirtyCat.size || dirtyAcct.size) for (const [key, r] of Object.entries(cur)) { // names changed: refresh readable rows
    if (r.k === 'tx' && !pushed.has(key) && (dirtyCat.has(r.data.categoryId) || dirtyAcct.has(r.data.accountId) || dirtyAcct.has(r.data.toAccountId))) bump(key, r, JSON.stringify(r.data));
  }
  for (const [key, m] of Object.entries(meta)) {
    if (!m.d && !cur[key]) { const i = key.indexOf(':'), u = Math.max(now, m.u + 1); meta[key] = { u, j: null, d: 1 }; out.push({ k: key.slice(0, i), id: key.slice(i + 1), u, d: 1 }); }
  }
  return out;
}
function mergeRemote(records, meta) {
  let n = 0;
  for (const r of records || []) {
    const key = r.k + ':' + r.id, m = meta[key];
    if (m && m.u >= r.u) continue;
    if (!r.d && (!r.data || String(r.data.id) !== r.id)) continue;
    const coll = collOf(r.k), i = coll.findIndex(x => String(x.id) === r.id);
    if (r.d) { if (i >= 0) coll.splice(i, 1); meta[key] = { u: r.u, j: null, d: 1 }; }
    else { if (i >= 0) coll[i] = r.data; else coll.push(r.data); meta[key] = { u: r.u, j: JSON.stringify(r.data) }; }
    n++;
  }
  return n;
}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
function refreshUI() { if ($('sheet').classList.contains('on') || dragging || route) pendingRender = true; else render(); }
function scheduleSync() { const c = syncCfg(); if (!c || !c.url || !c.token) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(false), 800); }
async function syncNow(force) {
  const cfg = syncCfg(); if (!cfg || !cfg.url || !cfg.token) return false;
  if (syncing) { syncDirty = true; return false; }
  syncing = true; let ok = false, got = 0;
  try {
    const meta = loadJSON(META_KEY, {}); let since = loadJSON(SEQ_KEY, 0);
    let res = await postSheet(cfg, { action: 'sync', since, records: [] });            // 1) pull
    got += mergeRemote(res.records, meta); since = res.head;
    if (got) persist();
    localStorage.setItem(META_KEY, JSON.stringify(meta)); localStorage.setItem(SEQ_KEY, JSON.stringify(since));
    const recs = detectLocal(meta, force);                                              // 2) push what changed here
    if (recs.length) {
      res = await postSheet(cfg, Object.assign({ action: 'sync', since, records: recs }, snapshots()));
      const more = mergeRemote(res.records, meta); got += more; since = res.head; if (more) persist();
      localStorage.setItem(META_KEY, JSON.stringify(meta)); localStorage.setItem(SEQ_KEY, JSON.stringify(since));
    }
    if (got) refreshUI();
    setStatus(tr('Synced {t}', { t: new Date().toLocaleTimeString(LOC(), { hour: 'numeric', minute: '2-digit' }) }) + (got ? tr(' · {n} received', { n: got }) : '')); ok = true;
  } catch (e) { setStatus(tr('Will retry when online ({e})', { e: e.message || 'error' })); }
  finally { syncing = false; if (syncDirty) { syncDirty = false; scheduleSync(); } }
  return ok;
}
if (window.addEventListener) window.addEventListener('online', scheduleSync);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleSync(); });
setInterval(() => { if (document.visibilityState !== 'hidden') syncNow(false); }, 20000);

function sheetSyncBox() {
  const cfg = syncCfg() || {};
  const url = el('input', { type: 'text', placeholder: 'https://script.google.com/macros/s/.../exec' }); url.value = cfg.url || '';
  const token = el('input', { type: 'password', placeholder: tr('Your secret token'), autocomplete: 'off' }); token.value = cfg.token || '';
  statusNode = el('small', { className: 'fine' }, cfg.url ? (syncStatus || tr('Connected')) : tr('Not connected'));
  const saveBtn = el('button', { type: 'button', className: 'primary', onclick: async () => {
    const c = { url: url.value.trim(), token: token.value.trim() };
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(c.url) || !c.token) { setStatus(tr('Paste the full /exec link and your token')); return; }
    setStatus(tr('Testing...'));
    try { const p = await postSheet(c, { action: 'ping' }); if (!(p.v >= 3)) throw new Error(tr('script is outdated: paste the new code and deploy a new version')); } catch (e) { setStatus(tr('Could not connect: {e}', { e: e.message || 'error' })); return; }
    if ((syncCfg() || {}).url !== c.url) { localStorage.removeItem(META_KEY); localStorage.removeItem(SEQ_KEY); }
    localStorage.setItem(SYNC_KEY, JSON.stringify(c));
    setStatus(tr('Connected. Syncing...')); await syncNow(false);
  } }, tr('Save and test'));
  return el('details', { className: 'cc', open: !!cfg.url }, el('summary', {}, tr('Sync with Google Sheet (two phones)')),
    field(tr('Web app link'), url), field(tr('Secret token'), token), saveBtn,
    el('div', { className: 'twoCol' },
      el('button', { type: 'button', className: 'danger', onclick: () => syncNow(true) }, tr('Re-send everything')),
      el('button', { type: 'button', className: 'danger', onclick: () => { [SYNC_KEY, META_KEY, SEQ_KEY].forEach(k => localStorage.removeItem(k)); url.value = ''; token.value = ''; setStatus(tr('Not connected')); } }, tr('Disconnect'))),
    statusNode);
}

/* ---------- Profile: language and who is logging ---------- */
function applyStatic() {
  try {
    if (document.documentElement) document.documentElement.lang = P.lang;
    $('fabIncome').textContent = tr('+ Income'); $('fabIncome').setAttribute('aria-label', tr('Add income')); $('fab').setAttribute('aria-label', tr('Add expense'));
  } catch (e) { /* ignore */ }
}
/* ---------- Updates: check for a new version, or force one ---------- */
const VERSION = typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'dev';
const APP_FILES = ['./', 'index.html', 'style.css', 'version.js', 'core.js', 'app.js', 'manifest.webmanifest', 'levi-192.png', 'levi-512.png', 'levi-maskable-192.png', 'levi-maskable-512.png'];
async function remoteVersion() {
  const r = await fetch('version.js?_=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('http ' + r.status);
  const m = /APP_VERSION\s*=\s*'([^']+)'/.exec(await r.text());
  if (!m) throw new Error('no version');
  return m[1];
}
async function forceUpdate() {
  toast(tr('Updating...'), null, null, 8000);
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); }
    if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); }
    await Promise.all(APP_FILES.map(f => fetch(f, { cache: 'reload' }).catch(() => null)));
  } catch (e) { /* reload anyway */ }
  location.reload();
}
async function checkForUpdate(manual) {
  try {
    const v = await remoteVersion();
    try { localStorage.setItem('spend.lastcheck', String(Date.now())); } catch (e) { /* ignore */ }
    if (v !== VERSION) { if (manual) forceUpdate(); else toast(tr('Update available: {v}', { v }), forceUpdate, 'Update', 10000); }
    else if (manual) toast(tr("You're on the latest version ({v})", { v: VERSION }));
    return v;
  } catch (e) { if (manual) toast(tr('Could not check for updates (offline?)')); return null; }
}
function maybeAutoCheck() {
  let last = 0; try { last = Number(localStorage.getItem('spend.lastcheck') || 0); } catch (e) { /* ignore */ }
  if (Date.now() - last > 3 * 3600e3) checkForUpdate(false);
}
function updateBox() {
  return el('div', { className: 'form' },
    el('button', { type: 'button', className: 'danger', onclick: () => checkForUpdate(true) }, tr('Check for updates')),
    el('small', { className: 'fine' }, tr('Version {v}', { v: VERSION })));
}
if (document.addEventListener) document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') maybeAutoCheck(); });

/* ---------- Appearance: color palettes + light/dark ---------- */
const FUNC = { light: { danger: '#c0392b', warn: '#d97706', pos: '#15803d' }, dark: { danger: '#f87171', warn: '#fbbf24', pos: '#4ade80' } };
const PALETTES = {
  teal:     { name: 'Teal (original)', light: { bg: '#f4f6f4', fg: '#13201e', muted: '#667874', card: '#ffffff', line: '#e1e7e5', accent: '#0f766e', 'accent-fg': '#ffffff' }, dark: { bg: '#0c1413', fg: '#e8f0ee', muted: '#8aa09b', card: '#142120', line: '#22332f', accent: '#2dd4bf', 'accent-fg': '#06201c' } },
  blue:     { name: 'Blue',     light: { bg: '#f3f6fb', fg: '#121c2b', muted: '#5f7088', card: '#ffffff', line: '#dde5f0', accent: '#1d4ed8', 'accent-fg': '#ffffff' }, dark: { bg: '#0b1220', fg: '#e6edf8', muted: '#8a9bb5', card: '#121b2e', line: '#1f2c45', accent: '#60a5fa', 'accent-fg': '#07142e' } },
  red:      { name: 'Red',      light: { bg: '#fbf4f4', fg: '#2a1414', muted: '#85605f', card: '#ffffff', line: '#f0dddd', accent: '#b91c1c', 'accent-fg': '#ffffff' }, dark: { bg: '#160c0c', fg: '#f8e9e9', muted: '#b58a8a', card: '#221313', line: '#3a2020', accent: '#f87171', 'accent-fg': '#2a0707' } },
  purple:   { name: 'Purple',   light: { bg: '#f7f4fc', fg: '#1d1429', muted: '#75658d', card: '#ffffff', line: '#e7ddf3', accent: '#7e22ce', 'accent-fg': '#ffffff' }, dark: { bg: '#120b1c', fg: '#efe8f8', muted: '#a08fba', card: '#1c1229', line: '#2e2042', accent: '#c084fc', 'accent-fg': '#1d0a33' } },
  green:    { name: 'Green',    light: { bg: '#f3f8f3', fg: '#10200f', muted: '#5a755a', card: '#ffffff', line: '#dce8dc', accent: '#15803d', 'accent-fg': '#ffffff' }, dark: { bg: '#0a140b', fg: '#e6f3e6', muted: '#8aa88a', card: '#122013', line: '#203522', accent: '#4ade80', 'accent-fg': '#052e12' } },
  graphite: { name: 'Graphite', light: { bg: '#f2f2f2', fg: '#151515', muted: '#666666', card: '#ffffff', line: '#e0e0e0', accent: '#262626', 'accent-fg': '#ffffff' }, dark: { bg: '#0a0a0a', fg: '#ededed', muted: '#9a9a9a', card: '#161616', line: '#2a2a2a', accent: '#e5e5e5', 'accent-fg': '#111111' } },
};
const themeVars = (theme, dark) => Object.assign({}, (PALETTES[theme] || PALETTES.teal)[dark ? 'dark' : 'light'], FUNC[dark ? 'dark' : 'light']);
function isDark() {
  if (P.mode === 'dark') return true; if (P.mode === 'light') return false;
  try { return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
}
function applyTheme() {
  try {
    const root = document.documentElement; if (!root || !root.style || !root.style.setProperty) return;
    const dark = isDark(), v = themeVars(P.theme, dark);
    for (const k in v) root.style.setProperty('--' + k, v[k]);
    root.style.colorScheme = dark ? 'dark' : 'light';
    const m = document.querySelector && document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', v.accent);
  } catch (e) { /* ignore */ }
}
function appearanceBox() {
  const wrap = el('div', { className: 'form' });
  const draw = () => {
    const dark = isDark();
    wrap.replaceChildren(
      el('div', { className: 'themes' }, ...Object.keys(PALETTES).map(id => {
        const v = themeVars(id, dark);
        return el('button', { type: 'button', className: 'themeBtn' + ((P.theme || 'teal') === id ? ' on' : ''), 'aria-label': tr(PALETTES[id].name), onclick: () => { P.theme = id; savePrefs(); applyTheme(); draw(); } },
          el('i', { style: { background: `linear-gradient(135deg, ${v.accent} 50%, ${v.bg} 50%)` } }), el('small', {}, tr(PALETTES[id].name)));
      })),
      el('div', { className: 'seg three' }, ...[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([m, l]) =>
        el('button', { type: 'button', className: (P.mode || 'auto') === m ? 'on' : '', onclick: () => { P.mode = m; savePrefs(); applyTheme(); draw(); } }, tr(l)))));
  };
  draw();
  return wrap;
}
try { if (typeof matchMedia === 'function') matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!P.mode || P.mode === 'auto') applyTheme(); }); } catch (e) { /* ignore */ }

function profileBox() {
  const lang = select([['en', 'English'], ['es', 'Español']], P.lang);
  const name = el('input', { type: 'text', maxLength: 24, placeholder: tr('Your name') }); name.value = P.user || '';
  return el('div', { className: 'form profile' }, field(tr('Language'), lang), field(tr('Your name'), name),
    el('button', { type: 'button', className: 'primary', onclick: () => { P.lang = lang.value; P.user = name.value.trim(); P.setup = true; savePrefs(); applyStatic(); openSettings('menu'); toast(tr('Saved')); } }, tr('Save profile')),
    el('small', { className: 'fine' }, tr('Your name appears on every entry you log.')));
}
function welcomeSheet(typed) {
  const lang = select([['en', 'English'], ['es', 'Español']], P.lang);
  const name = el('input', { type: 'text', maxLength: 24, placeholder: tr('Your name') }); name.value = typed || P.user || '';
  lang.onchange = () => { P.lang = lang.value; savePrefs(); applyStatic(); render(); welcomeSheet(name.value); };
  const form = el('form', { className: 'form' }, el('small', { className: 'fine' }, tr('Pick your language and enter your name. Each entry will show who logged it.')), field(tr('Language'), lang), field(tr('Your name'), name),
    el('div', { className: 'actions' }, el('button', { type: 'submit', className: 'primary' }, tr('Start'))));
  form.onsubmit = e => { e.preventDefault(); const n = name.value.trim(); if (!n) { name.focus(); return; } P.user = n; P.lang = lang.value; P.setup = true; savePrefs(); lockSheet = false; applyStatic(); closeSheet(); render(); };
  lockSheet = true; openSheet(tr('Welcome to Levi'), form);
  if (!typed) setTimeout(() => name.focus(), 300);
}

/* ---------- Settings ---------- */
function download(name, text, type) {
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
let route = null;
const PAGE_TITLES = { profile: 'Profile', appearance: 'Appearance', sync: 'Sync', data: 'Data and backup', currencies: 'Currencies', about: 'About and updates' };
function openSettings(r) { route = r || 'menu'; render(); try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } }
function closeSettings() { route = null; pendingRender = false; render(); try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } }
function settingsSheet() { openSettings('menu'); }
function profilePage() { openSettings('profile'); }
function appearancePage() { openSettings('appearance'); }
function syncPage() { openSettings('sync'); }
function dataPage() { openSettings('data'); }
function currenciesPage() { openSettings('currencies'); }
function aboutPage() { openSettings('about'); }

function renderSettings() {
  const inMenu = route === 'menu';
  const root = el('div', { className: 'settingsScreen' });
  root.append(el('div', { className: 'topbar' },
    el('button', { type: 'button', className: 'ghost', 'aria-label': tr(inMenu ? 'Close' : 'Back'), onclick: () => (inMenu ? closeSettings() : openSettings('menu')) }, '‹'),
    el('h1', {}, tr(inMenu ? 'Settings' : PAGE_TITLES[route]))));
  if (inMenu) {
    const cfg = syncCfg() || {};
    const modeName = { auto: 'Auto', light: 'Light', dark: 'Dark' }[P.mode || 'auto'];
    const rows = [
      ['profile', '👤', `${P.user || tr('No name yet')} · ${P.lang === 'es' ? 'Español' : 'English'}`],
      ['appearance', '🎨', `${tr((PALETTES[P.theme || 'teal'] || PALETTES.teal).name)} · ${tr(modeName)}`],
      ['sync', '☁️', cfg.url ? (syncStatus || tr('Connected')) : tr('Not connected')],
      ['data', '💾', tr('{n} entries', { n: S.txs.length })],
      ['currencies', '💱', Object.keys(S.rates).join(', ')],
      ['about', 'ℹ️', tr('Version {v}', { v: VERSION })],
    ];
    root.append(el('div', { className: 'panel menu' }, ...rows.map(([id, ic, sub]) =>
      el('button', { type: 'button', className: 'menuRow', onclick: () => openSettings(id) }, el('span', { className: 'mi' }, ic), el('span', { className: 'mt' }, el('b', {}, tr(PAGE_TITLES[id])), el('small', {}, sub)), el('span', { className: 'chev' }, '›')))));
  } else {
    const node = route === 'profile' ? profileBox() : route === 'appearance' ? appearanceBox() : route === 'sync' ? (() => { const b = sheetSyncBox(); b.open = true; return b; })()
      : route === 'data' ? dataNode() : route === 'currencies' ? currenciesNode() : updateBox();
    root.append(el('div', { className: 'panel' }, node));
  }
  return root;
}
function dataNode() {
  const file = el('input', { type: 'file', accept: 'application/json', hidden: true });
  file.onchange = () => {
    const f = file.files[0]; if (!f) return;
    f.text().then(t => { const n = C.migrate(JSON.parse(t)); if (!confirm(tr('Replace everything with this backup ({n} transactions)?', { n: n.txs.length }))) return; S = n; save(); closeSettings(); }).catch(() => toast(tr('That file is not a valid backup')));
  };
  const csvFile = el('input', { type: 'file', accept: '.csv,text/csv', hidden: true });
  csvFile.onchange = () => {
    const f = csvFile.files[0]; if (!f) return;
    f.text().then(t => { const r = importCSVText(t); closeSettings(); toast(r.added || r.skipped ? tr('Imported {n} entries ({k} already there)', { n: r.added, k: r.skipped }) : tr('That file has no usable rows')); }).catch(() => toast(tr('That file has no usable rows')));
  };
  return el('div', { className: 'form' },
    el('div', { className: 'twoCol' },
      el('button', { type: 'button', className: 'btn2', onclick: () => download(`spending-${C.ymd(new Date())}.csv`, C.toCSV(S), 'text/csv') }, tr('Export CSV')),
      el('button', { type: 'button', className: 'btn2', onclick: () => download(`spend-backup-${C.ymd(new Date())}.json`, JSON.stringify(S), 'application/json') }, tr('Backup JSON'))),
    el('button', { type: 'button', className: 'btn2', onclick: () => csvFile.click() }, tr('Import CSV')), csvFile,
    el('button', { type: 'button', className: 'danger', onclick: () => file.click() }, tr('Restore from backup')), file,
    el('small', { className: 'fine' }, tr('Data lives only on this device. Back it up now and then.')));
}
function currenciesNode() {
  const base = select(Object.keys(S.rates).map(c => [c, c]), S.base);
  const rates = el('textarea', { rows: 4 });
  rates.value = Object.entries(S.rates).filter(([c]) => c !== S.base).map(([c, r]) => `${c} ${+r.toFixed(6)}`).join('\n');
  return el('div', { className: 'form' },
    el('small', { className: 'fine' }, tr('Only needed if you also spend in other currencies. Leave it as is for USD only.')),
    field(tr('Main currency'), base), field(tr('Exchange rates: how many {b} one unit is worth (one per line, e.g. EUR 1.08)', { b: S.base }), rates),
    el('button', { type: 'button', className: 'primary', onclick: () => {
      const next = { [S.base]: 1 };
      rates.value.split('\n').forEach(l => { const m = l.trim().match(/^([A-Za-z]{3})\s+([\d.,]+)$/); if (m) { const r = parseFloat(m[2].replace(',', '.')); if (r > 0) next[m[1].toUpperCase()] = r; } });
      S.accounts.concat(S.txs).forEach(x => { if (x.currency && !next[x.currency] && S.rates[x.currency]) next[x.currency] = S.rates[x.currency]; });
      S.rates = next; if (base.value !== S.base && S.rates[base.value]) C.setBase(S, base.value);
      save(); openSettings('menu'); toast(tr('Settings saved'));
    } }, tr('Save currencies')));
}
function importCSVText(text) {
  const r = C.importCSV(S, text, { by: P.user, label: catName, acctLabel: acctName });
  if (r.added) save();
  return r;
}

/* ---------- External triggers: deep links, share target, API ---------- */
function capture(payload) {
  const d = C.fromPayload(S, payload);
  if (d.save) { const r = addFromDraft(d); render(); toast(tr('Logged {m}', { m: money(r.amt, r.currency) }) + (r.note ? ' · ' + r.note : '')); return r; }
  render(); txSheet(d); return null;
}
window.Spend = { importCSV: importCSVText, capture, parseQuick: text => C.parseQuick(S, text) };
function handleLaunch() {
  const q = new URLSearchParams(location.search); if (![...q.keys()].length) return;
  const p = Object.fromEntries(q.entries());
  try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
  if (['home', 'sort', 'budgets', 'accounts'].includes(p.tab)) tab = p.tab;
  if (p.amount || p.text || p.title || p.note || p.quick) capture(p);
}

applyTheme();
applyStatic();
render();
handleLaunch();
if (!P.user && !P.setup && !$('sheet').classList.contains('on')) welcomeSheet();
scheduleSync();

/* ---------- Back swipe: close sheet, go Home, then confirm before leaving ---------- */
let lastBack = 0;
function backAction(now) {
  if ($('sheet').classList.contains('on')) { if (!lockSheet) closeSheet(); return 'stay'; }
  if (route) { if (route === 'menu') closeSettings(); else openSettings('menu'); return 'stay'; }
  if (tab !== 'home') { tab = 'home'; render(); return 'stay'; }
  if (now - lastBack < 2500) return 'exit';
  lastBack = now; toast(tr('Swipe back again to exit')); return 'stay';
}
function installBackGuard() {
  const standalone = (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || (navigator && navigator.standalone);
  if (!standalone || !window.addEventListener || !history.pushState) return;
  const arm = () => { try { history.pushState({ levi: 1 }, ''); } catch (e) { /* ignore */ } };
  arm();
  window.addEventListener('popstate', () => { if (backAction(Date.now()) === 'exit') history.back(); else arm(); });
}
installBackGuard();
window.__spend = { profilePage, appearancePage, syncPage, dataPage, currenciesPage, aboutPage, checkForUpdate, remoteVersion, VERSION, themeVars, PALETTES, applyTheme, backAction, setMonth: m => { viewMonth = m; render(); }, monthSheet, render, setTab: t => { route = null; tab = t; render(); }, txSheet, paySheet, catSheet, acctSheet, settingsSheet, state: () => S, capture };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
setTimeout(maybeAutoCheck, 4000);
})();
