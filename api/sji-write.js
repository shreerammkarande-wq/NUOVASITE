/* ═══════════════════════════════════════════════════════════════════════
   SHRI JAGDAMBA INDUSTRY — writing records into the books from outside

       POST /api/sji-write     header: x-sji-write-key: <secret>

       { "records": [ ... ] }        write a batch
       { "dryRun": true, ... }       check a batch without writing it
       { "undoBatch": "sjiw_..." }   remove a batch this endpoint wrote

   WHY THIS IS LOCKED DOWN HARDER THAN THE BRIEF

   The brief endpoint only reads. If its key leaks, someone learns what the
   godown holds. This one writes into the accounts, and a leaked key here
   means forged sales appearing in the books with nothing to mark them as
   forged — every figure downstream shifts to match, silently. So:

     - POST only. A write must never be something a browser can do by
       following a link, and a GET with a key in it ends up in server logs,
       browser history and anything that scrapes a URL out of a message.
     - The key travels in a header, never the query string, for the same
       reason.
     - Its own secret, separate from the brief key, so the read link can be
       shared or rotated without handing anyone write access.

   A NOTE ON THE FIRESTORE RULES

   This runs as a service account, and a service account bypasses Firestore
   security rules completely. The staff-email allowlist and the payment
   verification lock in firestore.rules protect the phones and the shop app;
   they do not apply here. The checks in this file ARE the rules on this
   path. That is why the validation is strict and why nothing is written
   until every record in the batch has passed.

   EVERY RECORD IS MARKED AND EVERY BATCH CAN BE UNDONE

   Records carry enteredVia:'api' and a batchId. That makes them findable
   when something goes in wrong, and it is what lets undo work safely: undo
   refuses to delete any record that does not carry the marker, so it can
   never remove something typed on a phone.
   ═══════════════════════════════════════════════════════════════════════ */

const crypto = require('crypto');

let _fs = null, _val = null;
function firestore() { if (!_fs)  _fs  = require('./sji-firestore.js'); return _fs; }
function validator() { if (!_val) _val = require('./sji-validate.js');  return _val; }

function sameSecret(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (x.length !== y.length || x.length === 0) return false;
  return crypto.timingSafeEqual(x, y);
}

/* Document ids in the app's own format: millisecond clock, underscore, five
   random characters. Keeping the format identical means a record written
   here sorts and reads exactly like one typed on a phone. */
function newLogId() {
  return Date.now().toString() + '_' + crypto.randomBytes(4).toString('hex').slice(0, 5);
}

function newBatchId() {
  return 'sjiw_' + Date.now().toString(36) + '_' + crypto.randomBytes(3).toString('hex');
}

/* Vercel usually parses a JSON body for us, but not always — depending on
   the content type it can arrive as a string or a Buffer. Handle all three
   rather than assuming. */
function readBody(req) {
  const b = req.body;
  if (b === undefined || b === null || b === '') return {};
  if (Buffer.isBuffer(b)) { try { return JSON.parse(b.toString('utf8')); } catch (e) { return null; } }
  if (typeof b === 'string') { try { return JSON.parse(b); } catch (e) { return null; } }
  if (typeof b === 'object') return b;
  return null;
}

module.exports = async function handler(req, res) {
  try {
    res.setHeader('Cache-Control', 'no-store');

    const want = process.env.SJI_WRITE_KEY;
    if (!want) {
      return res.status(500).json({ error: 'not_configured',
        message: 'SJI_WRITE_KEY is not set on the server.' });
    }

    /* A write is never a GET. Anything else gets the same blank 404 a wrong
       key gets, so probing tells you nothing about what lives here. */
    if (req.method !== 'POST') return res.status(404).json({ error: 'not_found' });

    const key = (req.headers && (req.headers['x-sji-write-key'] || req.headers['X-SJI-Write-Key'])) || '';
    if (!sameSecret(key, want)) return res.status(404).json({ error: 'not_found' });

    const body = readBody(req);
    if (body === null) return res.status(400).json({ error: 'bad_json',
      message: 'The request body is not valid JSON.' });

    const fs = firestore();

    /* ── undo ───────────────────────────────────────────────────────── */

    if (body.undoBatch) {
      const batchId = String(body.undoBatch);
      const all  = await fs.listDocs('logs');
      /* Both conditions, deliberately. Matching the batch id alone would be
         enough today, but the marker is what guarantees this can never
         delete a record someone typed on a phone. */
      const mine = all.filter(d => d.batchId === batchId && d.enteredVia === 'api');

      if (!mine.length) {
        return res.status(404).json({ error: 'batch_not_found',
          message: 'No records found for batch ' + batchId +
                   '. It may already have been undone.' });
      }

      const removed = [];
      for (const d of mine) {
        await fs.deleteDoc('logs/' + d.id);
        removed.push({ id: d.id, type: d.type, customer: d.customer || null, date: d.date || null });
      }
      return res.status(200).json({ ok: true, undone: removed.length, batchId: batchId, removed: removed });
    }

    /* ── write (or dry run) ─────────────────────────────────────────── */

    const checked = validator().validateBatch(body.records);
    if (!checked.ok) {
      /* 422, not 500: the request was understood and refused. The problems
         come back indexed so the caller can say which line was wrong. */
      return res.status(422).json({ error: 'invalid_records',
        message: checked.error, problems: checked.problems || [] });
    }

    /* A dry run is how a batch gets confirmed before it is real. It returns
       exactly what would be written, having passed exactly the same checks,
       and touches nothing. */
    if (body.dryRun === true) {
      return res.status(200).json({ ok: true, dryRun: true, count: checked.records.length,
        wouldWrite: checked.records.map(r => ({ summary: r.summary, record: r.record })) });
    }

    const batchId = newBatchId();
    const written = [], failed = [];

    for (const r of checked.records) {
      const id = newLogId();
      const doc = Object.assign({}, r.record, {
        batchId:   batchId,
        enteredVia: 'api',
        enteredAt:  new Date().toISOString()
      });
      try {
        await fs.createDoc('logs', id, doc);
        written.push({ id: id, summary: r.summary });
      } catch (e) {
        failed.push({ index: r.index, summary: r.summary, error: (e && e.message) || String(e) });
      }
    }

    /* A partial batch is reported as a partial batch, with the id needed to
       undo the part that did land. Saying "done" over a half-write is how
       books quietly go wrong. */
    const status = failed.length ? 207 : 200;
    return res.status(status).json({
      ok:       failed.length === 0,
      batchId:  batchId,
      written:  written.length,
      failed:   failed.length,
      records:  written,
      problems: failed,
      undoWith: written.length ? { undoBatch: batchId } : null
    });

  } catch (err) {
    return res.status(500).json({ error: 'write_failed',
      message: (err && err.message) || String(err) });
  }
};

module.exports.newLogId   = newLogId;
module.exports.newBatchId = newBatchId;
module.exports.readBody   = readBody;
