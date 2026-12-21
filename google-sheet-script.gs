// Spend: Google Sheet sync (version 3, two-way, with Logged by). Paste into Extensions > Apps Script of YOUR sheet.
// Secret: Project Settings > Script properties > add TOKEN = a long random string (same one you type in the app).
// After pasting a new version: Deploy > Manage deployments > pencil > Version: New version > Deploy (link stays the same).
const HEADERS = ['ID', 'Date', 'Type', 'Amount', 'Currency', 'Category', 'Account', 'To account', 'Note', 'Logged by'];
const ACCOUNT_HEADERS = ['Account', 'Type', 'Balance or owed', 'Due day', 'Installment', 'Payments made', 'Total payments'];
const CATEGORY_HEADERS = ['Category', 'Type', 'Monthly limit', 'Spent this month'];
const SYNC_HEADERS = ['seq', 'kind', 'id', 'u', 'deleted', 'json', 'row'];

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function overwrite_(sh, headers, rows) {
  sh.clearContents(); sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  if (rows && rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows.map(r => { const x = r.slice(0, headers.length); while (x.length < headers.length) x.push(''); return x; }));
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty('TOKEN');
    if (!token || body.token !== token) return out_({ ok: false, error: 'not authorized' });
    if (body.action === 'ping') return out_({ ok: true, v: 3 });
    if (body.action !== 'sync') return out_({ ok: false, error: 'unknown action' });

    const incoming = body.records || [], since = Number(body.since) || 0;
    let headProp = Number(props.getProperty('HEAD') || 0);
    if (!incoming.length && since >= headProp) return out_({ ok: true, head: headProp, records: [] }); // cheap poll

    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const ss = SpreadsheetApp.getActive();
      let sh = ss.getSheetByName('_sync');
      if (!sh) { sh = ss.insertSheet('_sync'); sh.getRange(1, 1, 1, SYNC_HEADERS.length).setValues([SYNC_HEADERS]); sh.getRange('B:C').setNumberFormat('@'); sh.hideSheet(); }
      const last = sh.getLastRow();
      const vals = last > 1 ? sh.getRange(2, 1, last - 1, SYNC_HEADERS.length).getValues() : [];
      const index = {}; let head = headProp;
      vals.forEach((r, i) => { index[r[1] + ':' + r[2]] = i; head = Math.max(head, Number(r[0])); });
      const oldLen = vals.length, updated = []; let changed = 0;
      incoming.forEach(r => {
        const k = r.k + ':' + r.id, i = index[k];
        if (i !== undefined && Number(vals[i][3]) >= r.u) return; // we already have this or newer
        head++; changed++;
        const row = [head, r.k, String(r.id), r.u, r.d ? 1 : 0, r.d ? '' : JSON.stringify(r.data), r.d ? '' : JSON.stringify(r.row || [])];
        if (i !== undefined) { vals[i] = row; updated.push(i); } else { index[k] = vals.length; vals.push(row); }
      });
      if (changed) {
        if (updated.length > 10) sh.getRange(2, 1, vals.length, SYNC_HEADERS.length).setValues(vals);
        else {
          updated.forEach(i => sh.getRange(i + 2, 1, 1, SYNC_HEADERS.length).setValues([vals[i]]));
          if (vals.length > oldLen) sh.getRange(oldLen + 2, 1, vals.length - oldLen, SYNC_HEADERS.length).setValues(vals.slice(oldLen));
        }
        props.setProperty('HEAD', String(head));
        // human-readable sheets
        const rows = vals.filter(r => !Number(r[4]) && r[1] === 'tx' && r[6]).map(r => JSON.parse(r[6])).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
        overwrite_(sheet_(ss, 'Transactions', HEADERS), HEADERS, rows);
        if (body.accounts) overwrite_(sheet_(ss, 'Accounts', ACCOUNT_HEADERS), ACCOUNT_HEADERS, body.accounts);
        if (body.categories) overwrite_(sheet_(ss, 'Categories', CATEGORY_HEADERS), CATEGORY_HEADERS, body.categories);
      }
      const records = vals.filter(r => Number(r[0]) > since).map(r => ({ k: r[1], id: String(r[2]), u: Number(r[3]), d: !!Number(r[4]), data: r[5] ? JSON.parse(r[5]) : null }));
      return out_({ ok: true, head: head, records: records });
    } finally { lock.releaseLock(); }
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}
// No doGet on purpose. With the token, the link can write and read your data; without it, nothing.
