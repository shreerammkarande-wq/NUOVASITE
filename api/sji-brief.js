/* ═══════════════════════════════════════════════════════════════════════
   SHRI JAGDAMBA INDUSTRY — the brief, as a web page and as JSON

       /api/sji-brief?key=...              a page you can read on a phone
       /api/sji-brief?key=...&format=json  the same figures as data

   WHY THERE IS A KEY

   This returns what every customer owes and what is in the godown. That is
   not catastrophic in the wrong hands, but it is nobody else's business, and
   an endpoint on a public domain is reachable by anyone who guesses the
   address. So it needs a shared secret.

   Firebase sign-in would be the better lock and is the right eventual
   answer. It is not the right answer for a link arriving in a WhatsApp
   message at six in the morning, which has to open in one tap. A long random
   key in the URL is the honest trade: easy to use, easy to rotate, and worth
   nothing to anyone who does not have the link.

   THE DATE IS COMPUTED IN INDIAN TIME, DELIBERATELY

   This function runs on a server set to UTC. At 6:30 in the morning in
   Sangli it is still the previous day in UTC, so a brief that trusted the
   server clock would be headed with yesterday's date every single morning.
   ═══════════════════════════════════════════════════════════════════════ */

const crypto = require('crypto');

/* Deferred so a missing neighbour file is a readable message rather than a
   function that dies before it runs a line. */
let _fs = null, _engine = null;
function firestore() { if (!_fs)     _fs     = require('./sji-firestore.js');    return _fs; }
function engine()    { if (!_engine) _engine = require('./sji-brief-engine.js'); return _engine; }

/* Compare without leaking the answer through how long it took. */
function sameSecret(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (x.length !== y.length || x.length === 0) return false;
  return crypto.timingSafeEqual(x, y);
}

/* Today's date in Asia/Kolkata, as YYYY-MM-DD. */
function todayInIndia() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
}

const esc = s => String(s === null || s === undefined ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const inr = n => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');

/* ── the page ───────────────────────────────────────────────────────────
   Plain HTML with the styles inlined. No Tailwind, no fonts, no scripts —
   this has to render on a phone on a weak connection at the unit, and every
   external request is one more thing that can fail to arrive. */

function renderPage(b) {
  const pretty = new Date(b.date + 'T00:00:00Z').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });

  const section = (title, inner) =>
    '<h2>' + esc(title) + '</h2>' + inner;

  const table = (headers, rows) => {
    if (!rows.length) return '<p class="none">Nothing to report.</p>';
    return '<table><thead><tr>' + headers.map(h => '<th>' + esc(h) + '</th>').join('') +
      '</tr></thead><tbody>' +
      rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>';
  };

  const actions = b.actions.length
    ? '<ol class="actions">' + b.actions.map(a => '<li>' + esc(a) + '</li>').join('') + '</ol>'
    : '<p class="clear">Nothing needs attention this morning.</p>';

  const money = section('Money', [
    '<p><b>' + b.money.unverifiedCount + '</b> app ' +
      (b.money.unverifiedCount === 1 ? 'payment' : 'payments') +
      ' awaiting a check against the bank' +
      (b.money.unverifiedCount ? ' (' + inr(b.money.unverifiedAmount) + ')' : '') + '.</p>',
    table(['Order', 'Customer', 'Amount', 'Reference'],
      b.money.unverified.map(u => [esc(u.orderNo), esc(u.customer), inr(u.amount), esc(u.ref) || '&mdash;'])),
    '<p><b>' + inr(b.money.duesTotal) + '</b> outstanding across <b>' + b.money.duesCount + '</b> ' +
      (b.money.duesCount === 1 ? 'buyer' : 'buyers') + '.</p>',
    table(['Customer', 'Owes'], b.money.topDues.map(d => [esc(d.customer), inr(d.due)])),
    '<h3>Undelivered over ' + b.rules.deliveryOverdueDays + ' days</h3>',
    table(['Order', 'Customer', 'Amount', 'Waiting'],
      b.money.overdue.map(o => [esc(o.orderNo), esc(o.customer), inr(o.amount), o.ageDays + ' days']))
  ].join(''));

  /* Red is only worth printing where it means something. A variety the unit
     has never stocked sits at zero forever, and marking all eight of those
     red every morning is the fastest way to teach someone to ignore red
     altogether. So the colour follows the alert lists, which already exclude
     anything never held, rather than the bare number. */
  const lowOil  = new Set(b.production.oilLow.map(x => x.name));
  const lowSeed = new Set(b.production.seedLow.map(x => x.name));
  const lowPkg  = new Set(b.production.packagingLow.map(x => x.name));
  const mark    = (on, v) => (on ? '<b class="low">' + v + '</b>' : v);
  const dim     = v => (v ? v : '<span class="nil">0</span>');

  const stock = section('Stock', [
    table(['Variety', 'Oil (L)', 'Cake (kg)', 'Seed (kg)', 'Committed (L)'],
      b.production.stock.map(s => [
        esc(s.name),
        mark(lowOil.has(s.name),  dim(s.oilLtr)),
        dim(s.cakeKg),
        mark(lowSeed.has(s.name), dim(s.seedKg)),
        s.oilCommitted || '&mdash;'
      ])),
    '<h3>Packaging</h3>',
    table(['Item', 'In hand', 'Committed'],
      b.production.packaging.map(p => [
        esc(p.name),
        mark(lowPkg.has(p.name), dim(p.nos)),
        p.committed || '&mdash;'
      ])),
    '<p>Last crushing logged: <b>' + (b.production.lastCrush ? esc(b.production.lastCrush) +
      ' (' + b.production.daysSinceCrush + ' days ago)' : 'never') + '</b>.</p>'
  ].join(''));

  const people = section('Customers', [
    '<p><b>' + b.people.totalBuyers + '</b> ' +
      (b.people.totalBuyers === 1 ? 'buyer' : 'buyers') + ' so far. ' +
      '<b>' + b.people.reviewsDone + '</b> ' +
      (b.people.reviewsDone === 1 ? 'has' : 'have') + ' left a Google review, <b>' +
      b.people.reviewsPending + '</b> still to ask.</p>',
    b.people.reviewsPendingNames.length
      ? '<p class="names">' + b.people.reviewsPendingNames.map(esc).join(' &middot; ') + '</p>'
      : '',
    '<h3>Gone quiet over ' + b.rules.quietCustomerDays + ' days</h3>',
    table(['Customer', 'Last order', 'Silent'],
      b.people.quiet.map(q => [esc(q.customer), esc(q.lastOrder), q.daysQuiet + ' days'])),
    b.people.newAppBuyers.length
      ? '<p>New from the shop app this week: <b>' +
        b.people.newAppBuyers.map(esc).join(', ') + '</b>.</p>'
      : ''
  ].join(''));

  const arrow = b.sales.changePct === null ? ''
    : (b.sales.changePct >= 0 ? ' <span class="up">&#9650; ' + b.sales.changePct + '%</span>'
                              : ' <span class="down">&#9660; ' + Math.abs(b.sales.changePct) + '%</span>');

  const sales = section('Sales, last 7 days', [
    '<p class="big">' + inr(b.sales.thisWeekValue) + arrow + '</p>',
    '<p>' + b.sales.thisWeekCount + ' ' + (b.sales.thisWeekCount === 1 ? 'order' : 'orders') +
      ', against ' + inr(b.sales.lastWeekValue) + ' from ' + b.sales.lastWeekCount +
      ' the week before. Retail ' + inr(b.sales.retailValue) +
      ', wholesale ' + inr(b.sales.wholesaleValue) + '.</p>',
    table(['Product', 'Qty', 'Value'],
      b.sales.topProducts.map(p => [esc(p.product), p.qty, inr(p.value)]))
  ].join(''));

  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow">' +
    '<title>Morning brief &mdash; ' + esc(pretty) + '</title><style>' +
    ':root{color-scheme:light}' +
    '*{box-sizing:border-box}' +
    'body{margin:0;padding:18px 16px 56px;font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;' +
      'color:#1f2937;background:#f8faf9;max-width:760px;margin-inline:auto}' +
    'header{border-bottom:3px solid #047857;padding-bottom:12px;margin-bottom:20px}' +
    'h1{margin:0;font-size:20px;color:#065f46;letter-spacing:-.2px}' +
    '.date{margin:3px 0 0;font-size:13px;color:#6b7280}' +
    'h2{margin:30px 0 10px;font-size:13px;letter-spacing:.9px;text-transform:uppercase;color:#047857;' +
      'border-bottom:1px solid #d1d5db;padding-bottom:5px}' +
    'h3{margin:18px 0 7px;font-size:13px;color:#4b5563;font-weight:700}' +
    'p{margin:9px 0}' +
    '.actions{margin:0;padding-left:22px;background:#fff;border:1px solid #a7f3d0;border-left:4px solid #047857;' +
      'border-radius:8px;padding:14px 14px 14px 34px}' +
    '.actions li{margin:7px 0;font-weight:600}' +
    '.actions li:first-child{color:#991b1b}' +
    '.clear{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:14px;font-weight:600;color:#065f46}' +
    'table{width:100%;border-collapse:collapse;margin:8px 0;background:#fff;font-size:14px;' +
      'border:1px solid #e5e7eb;border-radius:6px;overflow:hidden}' +
    'th{text-align:left;background:#f1f5f4;font-size:11px;letter-spacing:.5px;text-transform:uppercase;' +
      'color:#4b5563;padding:7px 9px;border-bottom:1px solid #e5e7eb}' +
    'td{padding:7px 9px;border-bottom:1px solid #f3f4f6}' +
    'tr:last-child td{border-bottom:0}' +
    'th:not(:first-child),td:not(:first-child){text-align:right}' +
    '.low{color:#b91c1c}' +
    '.nil{color:#d1d5db}' +
    '.none{color:#9ca3af;font-style:italic;margin:6px 0}' +
    '.names{color:#6b7280;font-size:13px}' +
    '.big{font-size:26px;font-weight:700;color:#065f46;margin:4px 0}' +
    '.up{font-size:14px;color:#047857}.down{font-size:14px;color:#b91c1c}' +
    'footer{margin-top:34px;padding-top:12px;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af}' +
    '</style></head><body>' +
    '<header><h1>Shri Jagdamba Industry</h1>' +
    '<p class="date">Morning brief &mdash; ' + esc(pretty) + '</p></header>' +
    actions + money + stock + people + sales +
    '<footer>Figures are computed from the Monitor records at the moment this page was opened. ' +
    'Stock counts delivered orders only; anything still pending is shown separately as committed.</footer>' +
    '</body></html>';
}

/* ── the handler ────────────────────────────────────────────────────── */

module.exports = async function handler(req, res) {
  try {
    const want = process.env.SJI_BRIEF_KEY;
    if (!want) {
      return res.status(500).json({ error: 'not_configured',
        message: 'SJI_BRIEF_KEY is not set on the server.' });
    }

    const q   = req.query || {};
    const key = q.key || (req.headers && req.headers['x-brief-key']) || '';
    if (!sameSecret(key, want)) {
      /* Deliberately vague, and the same answer for a wrong key as for no
         key — there is nothing to learn from probing it. */
      return res.status(404).json({ error: 'not_found' });
    }

    const fs = firestore();
    const [logs, customers] = await Promise.all([
      fs.listDocs('logs'),
      fs.listDocs('customers').catch(() => [])   // optional collection
    ]);

    const date  = typeof q.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.date)
                ? q.date : todayInIndia();
    const brief = engine().buildBrief(logs, customers, date);
    brief.recordsRead = logs.length;

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');

    if (q.format === 'json') return res.status(200).json(brief);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(renderPage(brief));

  } catch (err) {
    /* Say what broke. A blank 500 at six in the morning tells nobody
       anything, and this endpoint is behind a key already. */
    return res.status(500).json({
      error: 'brief_failed',
      message: (err && err.message) || String(err)
    });
  }
};

module.exports.renderPage    = renderPage;
module.exports.todayInIndia  = todayInIndia;
