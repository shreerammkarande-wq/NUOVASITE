/* ═══════════════════════════════════════════════════════════════════════
   SHRI JAGDAMBA INDUSTRY — validating a record before it enters the books

   Every record written through the API has to be indistinguishable from one
   typed into the app. Not merely well-formed — identical in shape, because
   everything downstream reads these fields by name: the stock arithmetic,
   the dues ledger, the morning brief, the Excel export.

   THE FAILURE THIS EXISTS TO PREVENT

   A record with a product name the catalog does not contain saves perfectly
   happily and is then invisible to every stock calculation. Oil leaves the
   godown on paper and is never deducted. Nothing errors, nothing looks
   wrong, and the figures quietly drift apart over weeks. So a product name
   is checked against the real catalog, character for character, and a
   record that fails is refused rather than cleaned up and let through.

   DERIVED FIELDS ARE COMPUTED HERE, NOT ACCEPTED

   Totals, amounts and the details line are worked out from the parts, never
   taken from the caller. If I pass a total that disagrees with quantity x
   rate, the disagreement is the bug — so the total is simply recomputed and
   the record is internally consistent by construction.
   ═══════════════════════════════════════════════════════════════════════ */

const { CATALOG_RATES, PACKAGING_TYPES, SEED_TYPES, CUSTOMER_RATES } = require('./sji-catalog.js');

/* The agreed rate for a named buyer, or null. Mirrors specialRateFor() in
   index.html: same table, same lowercase-and-trim matching. An order sent
   through the API must price identically to the same order typed on the
   phone, or the two routes quietly disagree on what a customer owes. */
function agreedRate(customerName, product) {
  const card = CUSTOMER_RATES[String(customerName || '').trim().toLowerCase()];
  if (!card) return null;
  const r = card[product];
  return (typeof r === 'number' && r > 0) ? r : null;
}

const PAYMENT_MODES   = ['Bank Transfer / UPI', 'Cash', 'Cheque'];
const PACKAGING_MODES = ['INWARD', 'USAGE'];
const TIERS           = ['retail', 'wholesale'];
const MAX_ITEMS       = 10;  // same as MAX_ORDER_VARIETIES in manage/index.html

/* A problem with one record, phrased so a person can act on it. */
function Problem(msg) { return { ok: false, error: msg }; }

const isPlainObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

function cleanDate(v, fieldName) {
  const s = String(v || '').trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  /* Reject 2026-02-31 and friends: the regex alone would pass them. */
  const d = new Date(s + 'T00:00:00Z');
  if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return null;
  return s;
}

function positive(v) {
  const n = Number(v);
  return (isFinite(n) && n > 0) ? n : null;
}

function nonNegative(v) {
  if (v === undefined || v === null || v === '') return 0;
  const n = Number(v);
  return (isFinite(n) && n >= 0) ? n : null;
}

function cleanName(v) {
  const s = String(v === null || v === undefined ? '' : v).trim().replace(/\s+/g, ' ');
  return s.length ? s.slice(0, 120) : null;
}

/* ── the record types ───────────────────────────────────────────────── */

function buildOrder(r) {
  const customer = cleanName(r.customer);
  if (!customer) return Problem('an order needs a customer name');

  const date = cleanDate(r.date);
  if (!date) return Problem('"' + (r.date || '') + '" is not a date I can use — write it as 2026-11-22');

  const tier = String(r.tier || 'retail').toLowerCase();
  if (TIERS.indexOf(tier) < 0) return Problem('tier must be retail or wholesale, not "' + r.tier + '"');

  if (!Array.isArray(r.items) || r.items.length === 0)
    return Problem('an order needs at least one product line');
  if (r.items.length > MAX_ITEMS)
    return Problem('an order can hold at most ' + MAX_ITEMS + ' product lines, same as the app form');

  const items = [];
  let total = 0;

  for (let i = 0; i < r.items.length; i++) {
    const it = r.items[i];
    if (!isPlainObject(it)) return Problem('product line ' + (i + 1) + ' is not readable');

    const product = String(it.product || '').trim();
    const info    = CATALOG_RATES[product];
    if (!info) {
      /* Name the closest catalog entries. An unrecognised product is almost
         always a spelling difference, and guessing silently is exactly what
         must not happen — so say what the real names are instead. */
      const needle = product.toLowerCase().replace(/[^a-z0-9]/g, '');
      const near = Object.keys(CATALOG_RATES).filter(k => {
        const h = k.toLowerCase().replace(/[^a-z0-9]/g, '');
        return needle.length > 2 && (h.includes(needle.slice(0, 8)) || needle.includes(h.slice(0, 8)));
      }).slice(0, 4);
      return Problem('"' + product + '" is not in the catalog' +
        (near.length ? '. Did you mean: ' + near.join(' / ') + '?'
                     : '. Product names must match the rate card exactly, e.g. "Groundnut Oil (1 ltr)"'));
    }

    const quantity = positive(it.quantity);
    if (quantity === null) return Problem('quantity for "' + product + '" must be a number above zero');

    /* An unstated rate comes from this buyer's agreed card if they have
       one, otherwise the rate card at the order's own tier — never from
       the other tier, and never zero. A rate stated explicitly always
       wins, because a negotiated one-off price is real. */
    let rate;
    if (it.rate === undefined || it.rate === '' || it.rate === null) {
      const agreed = agreedRate(customer, product);
      rate = (agreed !== null) ? agreed : Number(info[tier]);
    } else {
      rate = nonNegative(it.rate);
    }
    if (rate === null) return Problem('rate for "' + product + '" must be zero or more');

    items.push({ product: product, quantity: quantity, unit: info.unit, rate: rate });
    total += quantity * rate;
  }

  const delivered = (r.delivered === true);

  const usedCard = !!CUSTOMER_RATES[customer.trim().toLowerCase()];

  /* Taxable bill, as ticked on the app's order form: rates are before
     GST, and 5% (2.5 + 2.5) is added on oil, nil on cake, the total then
     rounded to the rupee. Anything but an explicit true is a plain bill.
     Mirrors invoiceTaxAdded() in index.html. */
  const gstBill = (r.gstBill === true);
  let gstAmount = 0, billTotal = Math.round(total * 100) / 100;
  if (gstBill) {
    const byPct = {};
    items.forEach(i => {
      const pct = /cake/i.test(i.product) ? 0 : 5;
      byPct[pct] = (byPct[pct] || 0) + i.quantity * i.rate;
    });
    Object.keys(byPct).forEach(pct => {
      const taxable = Math.round(byPct[pct] * 100) / 100;
      const tax = Math.round(taxable * Number(pct)) / 100;
      const cgst = Math.round(tax / 2 * 100) / 100;
      gstAmount += cgst + Math.round((tax - cgst) * 100) / 100;
    });
    gstAmount = Math.round(gstAmount * 100) / 100;
    billTotal = Math.round(billTotal + gstAmount);
  }

  const out = {
    type:         'order',
    customer:     customer,
    rateCard:     usedCard ? customer : null,
    city:         cleanName(r.city)  || '',
    phone:        String(r.phone || '').replace(/[^\d+]/g, '').slice(0, 15),
    tier:         tier,
    delivered:    delivered,
    deliveryDate: delivered ? date : null,
    items:        items,
    gstBill:      gstBill,
    gstAmount:    gstAmount,
    totalAmount:  billTotal,
    date:         date
  };
  return { ok: true, record: out,
           summary: customer + ' — ' + items.map(i => i.quantity + ' x ' + i.product).join(', ') +
                    ' = ₹' + out.totalAmount.toLocaleString('en-IN') +
                    ' (' + (usedCard ? 'agreed card' : tier) + ', ' + (gstBill ? 'GST added, ' : '') +
                    (delivered ? 'delivered' : 'pending') + ')' };
}

function buildPayment(r) {
  const customer = cleanName(r.customer);
  if (!customer) return Problem('a payment needs a customer name');

  const date = cleanDate(r.date);
  if (!date) return Problem('"' + (r.date || '') + '" is not a date I can use — write it as 2026-11-22');

  const amount = positive(r.amount);
  if (amount === null) return Problem('a payment amount must be above zero');

  const mode = String(r.mode || 'Bank Transfer / UPI');
  if (PAYMENT_MODES.indexOf(mode) < 0)
    return Problem('payment mode must be one of: ' + PAYMENT_MODES.join(', '));

  return { ok: true,
    record: { type: 'payment', customer: customer, amount: amount, mode: mode,
              details: 'Payment from ' + customer + ' via ' + mode, date: date },
    summary: customer + ' paid ₹' + amount.toLocaleString('en-IN') + ' by ' + mode };
}

function seedOrProblem(r) {
  const id = String(r.seedId || '').trim().toLowerCase();
  const seed = SEED_TYPES.find(s => s.id === id);
  if (!seed) return { problem: Problem('"' + (r.seedId || '') + '" is not a variety. Use one of: ' +
                                       SEED_TYPES.map(s => s.id).join(', ')) };
  return { seed: seed };
}

function buildSeed(r) {
  const f = seedOrProblem(r); if (f.problem) return f.problem;
  const date = cleanDate(r.date);
  if (!date) return Problem('"' + (r.date || '') + '" is not a date I can use');
  const quantity = positive(r.quantity);
  if (quantity === null) return Problem('seed quantity must be above zero');
  const rate = nonNegative(r.rate);
  if (rate === null) return Problem('seed rate must be zero or more');
  const supplier = cleanName(r.supplier) || '';

  return { ok: true,
    record: { type: 'seed', seedId: f.seed.id, supplier: supplier, quantity: quantity,
              unit: 'Kg', rate: rate, amount: Math.round(quantity * rate * 100) / 100,
              details: 'Inward: ' + f.seed.name + ' from ' + (supplier || 'Market'), date: date },
    summary: quantity + ' kg ' + f.seed.name + ' in from ' + (supplier || 'Market') };
}

function buildOilArrival(r) {
  const f = seedOrProblem(r); if (f.problem) return f.problem;
  const date = cleanDate(r.date);
  if (!date) return Problem('"' + (r.date || '') + '" is not a date I can use');
  const ltr = positive(r.oilLtr !== undefined ? r.oilLtr : r.quantity);
  if (ltr === null) return Problem('oil arrival quantity (litres) must be above zero');
  const rate = nonNegative(r.rate);
  if (rate === null) return Problem('rate must be zero or more');
  const supplier = cleanName(r.supplier) || '';

  return { ok: true,
    record: { type: 'oil_arrival', seedId: f.seed.id, supplier: supplier || 'Oil Mill / Vendor',
              oilLtr: ltr, quantity: ltr, volume: ltr, unit: 'Ltr', rate: rate,
              amount: Math.round(ltr * rate * 100) / 100,
              details: 'Ready Oil Inward: ' + ltr + ' Ltr ' + f.seed.name +
                       ' from ' + (supplier || 'Vendor'), date: date },
    summary: ltr + ' L ' + f.seed.name + ' oil in from ' + (supplier || 'Vendor') };
}

function buildCrush(r) {
  const f = seedOrProblem(r); if (f.problem) return f.problem;
  const date = cleanDate(r.date);
  if (!date) return Problem('"' + (r.date || '') + '" is not a date I can use');
  const quantity = positive(r.quantity);
  if (quantity === null) return Problem('crushed quantity must be above zero');

  /* Unstated yields are inferred exactly as the app does, density included,
     so a crush logged here and one logged on the phone agree to the litre. */
  let oilLtr = nonNegative(r.oilLtr);
  let cakeKg = nonNegative(r.cakeKg);
  if (oilLtr === null || cakeKg === null) return Problem('oil and cake figures must be zero or more');
  if (oilLtr <= 0) oilLtr = Math.round((quantity * (f.seed.yieldOil  / 100)) / 0.91);
  if (cakeKg <= 0) cakeKg = Math.round( quantity * (f.seed.yieldCake / 100));

  return { ok: true,
    record: { type: 'crush', seedId: f.seed.id, quantity: quantity, unit: 'Kg',
              oilLtr: oilLtr, cakeKg: cakeKg,
              details: 'Crushed ' + quantity + ' Kg ' + f.seed.name +
                       ' (Yield: ' + oilLtr + ' Ltr Oil, ' + cakeKg + ' Kg Cake)', date: date },
    summary: 'Crushed ' + quantity + ' kg ' + f.seed.name +
             ' → ' + oilLtr + ' L oil, ' + cakeKg + ' kg cake' };
}

function buildPackaging(r) {
  const id  = String(r.pkgId || '').trim();
  const pkg = PACKAGING_TYPES.find(p => p.id === id);
  if (!pkg) return Problem('"' + (r.pkgId || '') + '" is not a packaging item. Use one of: ' +
                           PACKAGING_TYPES.map(p => p.id).join(', '));

  const date = cleanDate(r.date);
  if (!date) return Problem('"' + (r.date || '') + '" is not a date I can use');

  const mode = String(r.mode || 'INWARD').toUpperCase();
  if (PACKAGING_MODES.indexOf(mode) < 0)
    return Problem('packaging mode must be INWARD or USAGE');

  const quantity = positive(r.quantity);
  if (quantity === null) return Problem('packaging quantity must be above zero');
  const rate = nonNegative(r.rate);
  if (rate === null) return Problem('rate must be zero or more');
  const supplier = cleanName(r.supplier) || '';

  return { ok: true,
    record: { type: 'packaging', pkgId: pkg.id, mode: mode, quantity: quantity, unit: 'Nos',
              rate: rate, amount: Math.round(quantity * rate * 100) / 100,
              supplier: supplier || (mode === 'INWARD' ? 'Vendor' : 'Plant Floor'),
              details: (mode === 'INWARD' ? 'Inward Purchase' : 'Packing Usage') + ': ' +
                       quantity + ' Nos ' + pkg.name + ' (' + (supplier || 'General') + ')',
              date: date },
    summary: (mode === 'INWARD' ? '+' : '-') + quantity + ' ' + pkg.name };
}

const BUILDERS = {
  order:       buildOrder,
  payment:     buildPayment,
  seed:        buildSeed,
  oil_arrival: buildOilArrival,
  crush:       buildCrush,
  packaging:   buildPackaging
};

/* Validate one record. Returns { ok, record, summary } or { ok:false, error }. */
function validate(raw) {
  if (!isPlainObject(raw)) return Problem('not a record');
  const type = String(raw.type || '').trim().toLowerCase();
  const build = BUILDERS[type];
  if (!build) return Problem('"' + (raw.type || '') + '" is not a record type. Use one of: ' +
                             Object.keys(BUILDERS).join(', '));
  try {
    return build(raw);
  } catch (e) {
    return Problem('could not read this record: ' + ((e && e.message) || e));
  }
}

/* Validate a whole batch. ALL of them must pass or NONE are written — a
   half-entered day's register is worse than an empty one, because the gap is
   invisible. */
function validateBatch(records) {
  if (!Array.isArray(records) || records.length === 0)
    return { ok: false, error: 'no records given' };
  if (records.length > 100)
    return { ok: false, error: 'at most 100 records at a time' };

  const good = [], bad = [];
  records.forEach((r, i) => {
    const v = validate(r);
    if (v.ok) good.push({ index: i, record: v.record, summary: v.summary });
    else bad.push({ index: i, error: v.error });
  });

  if (bad.length) return { ok: false, error: 'some records could not be read', problems: bad };
  return { ok: true, records: good };
}


/* Vercel turns every .js file in api/ into a live URL, including this one,
   which is a helper and not an endpoint. Left alone it would be imported,
   found not to be a request handler, and would answer with a raw 500 —
   alarming if anyone ever hits it by accident. So the default export is a
   handler that politely says there is nothing here, and the real exports
   hang off it as named properties. Requiring this file is unaffected:
   destructuring still finds them, because properties on a function are
   still properties. (Vercel serves functions, never file source, so no
   content from this file is reachable either way.) */
module.exports = function notAnEndpoint(req, res) {
  return res.status(404).json({ error: 'not_found' });
};

module.exports.agreedRate = agreedRate;
module.exports.validate = validate;
module.exports.validateBatch = validateBatch;
module.exports.PAYMENT_MODES = PAYMENT_MODES;
module.exports.PACKAGING_MODES = PACKAGING_MODES;
module.exports.MAX_ITEMS = MAX_ITEMS;
