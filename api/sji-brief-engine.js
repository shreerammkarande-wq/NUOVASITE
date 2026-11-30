/* ═══════════════════════════════════════════════════════════════════════
   SHRI JAGDAMBA INDUSTRY — the morning brief
   Pure computation: records in, findings out. No network, no Firestore, no
   dates of its own — the caller passes "today" in. That is what makes it
   testable, and a figure you act on every morning should be tested.

   WHY SO MUCH OF THIS IS COPIED FROM THE MONITOR

   The stock arithmetic below — the yields, the unit conversions, the bottle
   deduction, the clamp at zero — is lifted line for line from index.html.
   Not because copying is good, but because the alternative is worse: if the
   brief computed stock its own sensible way it would quietly disagree with
   the dashboard, and two different answers to "how much groundnut oil do we
   have" would end with nobody trusting either one.

   The Monitor is a single self-contained page loaded straight from a folder
   with no build step, so it cannot import a shared file. So the rule is:
   IF YOU CHANGE A YIELD OR A CONVERSION IN index.html, CHANGE IT HERE TOO.

   WHAT THIS DELIBERATELY DOES NOT DO
   It reports; it never writes. A brief that could also mark things done
   would eventually mark the wrong thing at six in the morning with nobody
   watching. Everything here is read-only.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── copied from index.html ─────────────────────────────────────────── */

const SEED_TYPES = [
  { id: 'groundnut', name: 'Groundnut', unit: 'Kg', yieldOil: 42, yieldCake: 56 },
  { id: 'sunflower', name: 'Sunflower', unit: 'Kg', yieldOil: 38, yieldCake: 60 },
  { id: 'safflower', name: 'Safflower', unit: 'Kg', yieldOil: 32, yieldCake: 66 },
  { id: 'sesame',    name: 'Sesame',    unit: 'Kg', yieldOil: 45, yieldCake: 53 },
  { id: 'mustard',   name: 'Mustard',   unit: 'Kg', yieldOil: 35, yieldCake: 63 },
  { id: 'coconut',   name: 'Coconut (Copra)', unit: 'Kg', yieldOil: 62, yieldCake: 36 },
  { id: 'flaxseed',  name: 'Flaxseed',  unit: 'Kg', yieldOil: 34, yieldCake: 64 },
  { id: 'almond',    name: 'Almond',    unit: 'Kg', yieldOil: 40, yieldCake: 58 }
];

const PACKAGING_TYPES = [
  { id: 'pkg_5l_bottle',    name: '5 Ltr Bottle',    category: 'bottle' },
  { id: 'pkg_1l_bottle',    name: '1 Ltr Bottle',    category: 'bottle' },
  { id: 'pkg_500ml_bottle', name: '500 ml Bottle',   category: 'bottle' },
  { id: 'pkg_200ml_bottle', name: '200 ml Bottle',   category: 'bottle' },
  { id: 'pkg_100ml_bottle', name: '100 ml Bottle',   category: 'bottle' },
  { id: 'pkg_1lx6_box',     name: '1 LTRX6 NO BOX',  category: 'box' },
  { id: 'pkg_1lx10_box',    name: '1 LTRX10 NO BOX', category: 'box' },
  { id: 'pkg_5lx1_box',     name: '5 LTRX1 NO BOX',  category: 'box' },
  { id: 'pkg_5lx2_box',     name: '5 LTRX2 NO BOX',  category: 'box' }
];

function normalizeSeedId(rawText) {
  if (!rawText) return null;
  const p = String(rawText).toLowerCase().trim();
  for (const s of SEED_TYPES) {
    if (p === s.id || p === s.name.toLowerCase() ||
        p.includes(s.id) || p.includes(s.name.toLowerCase())) return s.id;
  }
  if (p.includes('copra')  || p.includes('nariyal'))   return 'coconut';
  if (p.includes('peanut') || p.includes('mungfali') || p.includes('shengdana')) return 'groundnut';
  if (p.includes('kardi'))  return 'safflower';
  if (p.includes('til'))    return 'sesame';
  if (p.includes('sarson') || p.includes('rai'))   return 'mustard';
  if (p.includes('alsi')   || p.includes('jawas')) return 'flaxseed';
  if (p.includes('badam'))  return 'almond';
  return null;
}

function normalizePackagingId(rawText) {
  if (!rawText) return null;
  const p = String(rawText).toLowerCase().replace(/\s+/g, '');
  if (p.includes('5ltrbottle')  || p.includes('5lbottle') || (p.includes('5l')    && p.includes('bottle'))) return 'pkg_5l_bottle';
  if (p.includes('1ltrbottle')  || p.includes('1lbottle') || (p.includes('1l')    && p.includes('bottle'))) return 'pkg_1l_bottle';
  if (p.includes('500mlbottle') || (p.includes('500ml') && p.includes('bottle'))) return 'pkg_500ml_bottle';
  if (p.includes('200mlbottle') || (p.includes('200ml') && p.includes('bottle'))) return 'pkg_200ml_bottle';
  if (p.includes('100mlbottle') || (p.includes('100ml') && p.includes('bottle'))) return 'pkg_100ml_bottle';
  if (p.includes('1lx6')  || p.includes('1ltrx6')  || (p.includes('1l') && p.includes('6')  && p.includes('box'))) return 'pkg_1lx6_box';
  if (p.includes('1lx10') || p.includes('1ltrx10') || (p.includes('1l') && p.includes('10') && p.includes('box'))) return 'pkg_1lx10_box';
  if (p.includes('5lx1')  || p.includes('5ltrx1')  || (p.includes('5l') && p.includes('1')  && p.includes('box'))) return 'pkg_5lx1_box';
  if (p.includes('5lx2')  || p.includes('5ltrx2')  || (p.includes('5l') && p.includes('2')  && p.includes('box'))) return 'pkg_5lx2_box';
  for (const pk of PACKAGING_TYPES) {
    if (p === pk.id.replace(/_/g, '') || p === pk.name.toLowerCase().replace(/\s+/g, '')) return pk.id;
  }
  return null;
}

/* Buyers supplied in their own cans. Must match UNBOTTLED_BUYERS in
   index.html — the brief and the dashboard have to agree about stock. */
const UNBOTTLED_BUYERS = ['jsbk'];

function takesNoBottle(customerName) {
  return UNBOTTLED_BUYERS.indexOf(String(customerName || '').trim().toLowerCase()) >= 0;
}

function getBottleFromProduct(productName) {
  const p = (productName || '').toLowerCase();
  if (p.includes('5 ltr')  && !p.includes('loose')) return 'pkg_5l_bottle';
  if (p.includes('1 ltr')  && !p.includes('loose')) return 'pkg_1l_bottle';
  if (p.includes('500 ml')) return 'pkg_500ml_bottle';
  if (p.includes('200 ml')) return 'pkg_200ml_bottle';
  if (p.includes('100 ml')) return 'pkg_100ml_bottle';
  return null;
}

function getCrushNumbers(l, targetSeedId) {
  const seedId = targetSeedId || normalizeSeedId(l.seedId || l.seed_id || l.seed || l.variety || l.details || '');
  const seed   = SEED_TYPES.find(s => s.id === seedId);
  const qty    = Number(l.quantity || l.seedsCrushed || l.seeds_crushed || l.seedQty || l.qty || 0);
  let oilLtr   = Number(l.oilLtr || l.oil_produced  || l.oilProduced  || l.oil  || l.oilQuantity  || 0);
  let cakeKg   = Number(l.cakeKg || l.cake_produced || l.cakeProduced || l.cake || l.cakeQuantity || 0);
  if (qty > 0 && seed) {
    /* 0.91 is the density: a kilogram of oil is more than a litre of it. */
    if (oilLtr <= 0) oilLtr = Math.round((qty * (seed.yieldOil  / 100)) / 0.91);
    if (cakeKg <= 0) cakeKg = Math.round( qty * (seed.yieldCake / 100));
  }
  return { seedId: seedId, qty: qty, oilLtr: oilLtr, cakeKg: cakeKg };
}

function getProductConversion(productName, quantity, unit) {
  const p   = (productName || '').toLowerCase();
  const qty = Number(quantity || 0);
  let seedId = null;
  for (const s of SEED_TYPES) {
    if (p.includes(s.id) || (s.id === 'coconut' && p.includes('copra'))) { seedId = s.id; break; }
  }
  if (!seedId) {
    if      (p.includes('peanut') || p.includes('mungfali') || p.includes('shengdana')) seedId = 'groundnut';
    else if (p.includes('kardi'))  seedId = 'safflower';
    else if (p.includes('til'))    seedId = 'sesame';
    else if (p.includes('sarson') || p.includes('rai'))   seedId = 'mustard';
    else if (p.includes('alsi')   || p.includes('jawas')) seedId = 'flaxseed';
  }
  if (!seedId) return { seedId: null, oilLtr: 0, cakeKg: 0 };

  let oilLtr = 0, cakeKg = 0;
  if (p.includes('oil')) {
    if      (p.includes('5 ltr'))  oilLtr = qty * 5;
    else if (p.includes('1 ltr'))  oilLtr = qty * 1;
    else if (p.includes('500 ml')) oilLtr = qty * 0.5;
    else if (p.includes('200 ml')) oilLtr = qty * 0.2;
    else oilLtr = (unit === 'Kg') ? qty / 0.91 : qty;
  } else if (p.includes('cake')) {
    if      (p.includes('50 kg')) cakeKg = qty * 50;
    else if (p.includes('25 kg')) cakeKg = qty * 25;
    else cakeKg = qty;
  }
  return { seedId: seedId, oilLtr: oilLtr, cakeKg: cakeKg };
}

/* ── the brief's own rules ──────────────────────────────────────────────
   Thresholds, gathered in one place and named, so they can be argued with
   rather than hunted for. */

const RULES = {
  oilLowLtr:        20,   // litres of a variety below which it is worth saying
  seedLowKg:        50,   // kg of raw seed
  packagingLowNos: 100,   // bottles or boxes
  deliveryOverdueDays: 7, // an undelivered order older than this
  quietCustomerDays:  60, // a past buyer with nothing since
  crushingSilentDays:  5, // no crushing logged for this long
  listCap:             5  // how many entries any one list shows
};

/* ── small helpers ──────────────────────────────────────────────────── */

const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const day = d => String(d || '').slice(0, 10);
const r1  = n => Math.round(n * 10) / 10;

function daysBetween(fromISO, toISO) {
  const a = Date.parse(fromISO + 'T00:00:00Z');
  const b = Date.parse(toISO   + 'T00:00:00Z');
  if (!isFinite(a) || !isFinite(b)) return null;
  return Math.round((b - a) / 86400000);
}

function shiftDays(iso, delta) {
  const t = Date.parse(iso + 'T00:00:00Z');
  return new Date(t + delta * 86400000).toISOString().slice(0, 10);
}

/* The same test the Monitor uses, so the brief's count and the red banner
   in the app can never disagree. */
function isUnverifiedPayment(l) {
  return !!l && l.type === 'order' && l.source === 'app'
      && /claimed|paid|mismatch/i.test(l.paymentStatus || '')
      && l.paymentVerified !== true;
}

/* ── Where stock counting begins ────────────────────────────────────────
   A stock_reset record marks the day stock was started afresh. Everything
   dated before it is still a business record — it still counts for sales,
   dues and customers — but it no longer moves the stock figures.

   This MUST match countsTowardStock() in index.html exactly. If the brief
   and the dashboard disagree about where counting starts, they will report
   different stock, and the brief is the one nobody can check at 6am. */
function stockEpochOf(logs) {
  let epoch = null;
  logs.forEach(l => {
    if (!l || l.type !== 'stock_reset') return;
    const d = day(l.date);
    if (d && (!epoch || d > epoch)) epoch = d;
  });
  return epoch;
}

function countsTowardStock(l, epoch) {
  if (!epoch) return true;
  const d = day(l.date);
  if (!d) return false;          // undated: excluded, same as the app
  return d >= epoch;
}

/* ── the brief ──────────────────────────────────────────────────────── */

function buildBrief(logs, customers, todayISO) {
  logs      = Array.isArray(logs) ? logs : [];
  customers = Array.isArray(customers) ? customers : [];
  const today = day(todayISO);

  const orders   = logs.filter(l => l.type === 'order');
  const payments = logs.filter(l => l.type === 'payment');

  /* ══ 1. MONEY NEEDING ACTION ══════════════════════════════════════ */

  const unverified = logs.filter(isUnverifiedPayment).map(l => ({
    orderNo:  l.orderNo || l.id,
    customer: l.customer || '',
    amount:   num(l.totalAmount || l.amount),
    ref:      l.paymentUtr || '',
    date:     day(l.date)
  }));

  /* Dues per customer: everything billed, less everything paid. */
  const ledger = new Map();
  const touch = name => {
    const key = String(name || '').trim();
    if (!key) return null;
    if (!ledger.has(key)) ledger.set(key, { customer: key, billed: 0, paid: 0, lastOrder: null });
    return ledger.get(key);
  };
  orders.forEach(o => {
    const e = touch(o.customer);
    if (!e) return;
    e.billed += num(o.totalAmount || o.amount);
    const d = day(o.date);
    if (d && (!e.lastOrder || d > e.lastOrder)) e.lastOrder = d;
  });
  payments.forEach(p => {
    const e = touch(p.customer);
    if (e) e.paid += num(p.amount || p.totalAmount);
  });

  const dues = Array.from(ledger.values())
    .map(e => ({ customer: e.customer, due: Math.round(e.billed - e.paid) }))
    .filter(e => e.due > 0)
    .sort((a, b) => b.due - a.due);

  /* Undelivered for too long. An order with no date cannot be aged, so it is
     left out rather than counted as infinitely old. */
  const overdue = orders
    .filter(o => o.delivered !== true && day(o.date))
    .map(o => ({
      orderNo:  o.orderNo || o.id,
      customer: o.customer || '',
      amount:   num(o.totalAmount || o.amount),
      date:     day(o.date),
      ageDays:  daysBetween(day(o.date), today)
    }))
    .filter(o => o.ageDays !== null && o.ageDays >= RULES.deliveryOverdueDays)
    .sort((a, b) => b.ageDays - a.ageDays);

  const money = {
    unverifiedCount:  unverified.length,
    unverifiedAmount: Math.round(unverified.reduce((t, u) => t + u.amount, 0)),
    unverified:       unverified,
    duesTotal:        dues.reduce((t, d) => t + d.due, 0),
    duesCount:        dues.length,
    topDues:          dues.slice(0, RULES.listCap),
    overdueCount:     overdue.length,
    overdue:          overdue.slice(0, RULES.listCap)
  };

  /* ══ 2. STOCK AND PRODUCTION ══════════════════════════════════════
     Ported from renderAll() in index.html. Keep the two in step. */

  const seedInward = {}, seedCrushed = {};
  const oilProduced = {}, oilInward = {}, oilSold = {}, oilPending = {};
  const cakeProduced = {}, cakeSold = {};
  const pkgInward = {}, pkgUsed = {}, pkgPending = {};

  SEED_TYPES.forEach(s => {
    seedInward[s.id] = 0; seedCrushed[s.id] = 0;
    oilProduced[s.id] = 0; oilInward[s.id] = 0; oilSold[s.id] = 0; oilPending[s.id] = 0;
    cakeProduced[s.id] = 0; cakeSold[s.id] = 0;
  });
  PACKAGING_TYPES.forEach(p => { pkgInward[p.id] = 0; pkgUsed[p.id] = 0; pkgPending[p.id] = 0; });

  const epoch = stockEpochOf(logs);

  logs.forEach(l => {
    /* Before the cut-off: history, not stock. */
    if (!countsTowardStock(l, epoch)) return;

    const sId = normalizeSeedId(l.seedId || l.seed_id || l.seed || l.variety || l.details || '');

    if (l.type === 'seed' && sId && seedInward[sId] !== undefined) {
      seedInward[sId] += num(l.quantity || l.qty);

    } else if (l.type === 'oil_arrival' && sId && oilInward[sId] !== undefined) {
      oilInward[sId] += num(l.oilLtr || l.oil_produced || l.quantity);

    } else if (l.type === 'crush' && sId) {
      const c = getCrushNumbers(l, sId);
      if (seedCrushed[sId]  !== undefined) seedCrushed[sId]  += c.qty;
      if (oilProduced[sId]  !== undefined) oilProduced[sId]  += c.oilLtr;
      if (cakeProduced[sId] !== undefined) cakeProduced[sId] += c.cakeKg;

    } else if (l.type === 'packaging') {
      const pkId = normalizePackagingId(l.pkgId || l.packagingId || l.itemId || l.details || '');
      const q    = num(l.quantity || l.qty);
      if (pkId && pkgInward[pkId] !== undefined) {
        if (l.mode === 'USAGE') pkgUsed[pkId] += q; else pkgInward[pkId] += q;
      }

    } else if (l.type === 'order') {
      const isDelivered = (l.delivered === true);
      const items = Array.isArray(l.items) ? l.items
                  : (l.product ? [{ product: l.product, quantity: l.quantity, unit: l.unit }] : []);
      items.forEach(it => {
        const conv = getProductConversion(it.product, it.quantity, it.unit);
        if (conv.seedId) {
          if (isDelivered) {
            if (oilSold[conv.seedId]  !== undefined) oilSold[conv.seedId]  += conv.oilLtr;
            if (cakeSold[conv.seedId] !== undefined) cakeSold[conv.seedId] += conv.cakeKg;
          } else if (oilPending[conv.seedId] !== undefined) {
            oilPending[conv.seedId] += conv.oilLtr;
          }
        }
        /* A sold bottle is a bottle off the shelf — unless the buyer
           takes oil in their own cans, in which case nothing leaves the
           bottle shelf at all. Kept in step with the app's own list; if
           the two ever drift, the brief and the dashboard will quietly
           report different stock. */
        const bId = takesNoBottle(l.customer) ? null : getBottleFromProduct(it.product);
        if (bId && pkgUsed[bId] !== undefined) {
          const bQty = num(it.quantity);
          if (isDelivered) pkgUsed[bId] += bQty; else pkgPending[bId] += bQty;
        }
      });
    }
  });

  /* Clamped at zero, exactly as the dashboard does it. A negative stock
     figure means the paperwork is behind, not that oil has gone missing. */
  const stock = SEED_TYPES.map(s => ({
    id:     s.id,
    name:   s.name,
    seedKg: r1(Math.max(0, seedInward[s.id] - seedCrushed[s.id])),
    oilLtr: r1(Math.max(0, (oilProduced[s.id] + oilInward[s.id]) - oilSold[s.id])),
    cakeKg: r1(Math.max(0, cakeProduced[s.id] - cakeSold[s.id])),
    oilCommitted: r1(oilPending[s.id])
  }));

  const pkgStock = PACKAGING_TYPES.map(p => ({
    id:        p.id,
    name:      p.name,
    nos:       Math.max(0, Math.round(pkgInward[p.id] - pkgUsed[p.id])),
    committed: Math.round(pkgPending[p.id])
  }));

  const lastCrush = logs.filter(l => l.type === 'crush' && day(l.date) && countsTowardStock(l, epoch))
                        .map(l => day(l.date)).sort().pop() || null;

  /* Worth saying only if there is something to say about it. A variety the
     unit has never stocked at all is silence, not an alert — otherwise every
     morning would open with eight varieties "low" at zero, and the one that
     genuinely ran out would be lost in the noise. */
  const oilEverHeld  = id => oilInward[id] > 0 || oilProduced[id] > 0;

  const production = {
    oilLow: stock.filter(x => oilEverHeld(x.id) && x.oilLtr < RULES.oilLowLtr)
                 .map(x => ({ name: x.name, ltr: x.oilLtr }))
                 .sort((a, b) => a.ltr - b.ltr),
    seedLow: stock.filter(x => seedInward[x.id] > 0 && x.seedKg < RULES.seedLowKg)
                  .map(x => ({ name: x.name, kg: x.seedKg }))
                  .sort((a, b) => a.kg - b.kg),
    packagingLow: pkgStock.filter(p => pkgInward[p.id] > 0 && p.nos < RULES.packagingLowNos)
                          .map(p => ({ name: p.name, nos: p.nos }))
                          .sort((a, b) => a.nos - b.nos),
    lastCrush:      lastCrush,
    daysSinceCrush: lastCrush ? daysBetween(lastCrush, today) : null,
    stockSince:     epoch,
    stock:          stock,
    packaging:      pkgStock
  };

  /* ══ 3. CUSTOMERS AND REVIEWS ═════════════════════════════════════ */

  const reviewed = new Set(
    customers.filter(c => c.googleReview === true)
             .map(c => String(c.name || '').trim().toLowerCase()));

  const buyers = Array.from(ledger.values());

  const noReview = buyers.filter(b => !reviewed.has(b.customer.toLowerCase()))
                         .map(b => b.customer);

  const quiet = buyers
    .filter(b => b.lastOrder && daysBetween(b.lastOrder, today) >= RULES.quietCustomerDays)
    .map(b => ({ customer: b.customer, lastOrder: b.lastOrder, daysQuiet: daysBetween(b.lastOrder, today) }))
    .sort((a, b) => a.daysQuiet - b.daysQuiet);

  const weekAgo = shiftDays(today, -7);
  const newAppBuyers = Array.from(new Set(
    orders.filter(o => o.source === 'app' && day(o.date) > weekAgo)
          .map(o => String(o.customer || '').trim())
          .filter(Boolean)));

  const people = {
    totalBuyers:         buyers.length,
    reviewsDone:         buyers.length - noReview.length,
    reviewsPending:      noReview.length,
    reviewsPendingNames: noReview.slice(0, 10),
    quietCount:          quiet.length,
    quiet:               quiet.slice(0, RULES.listCap),
    newAppBuyers:        newAppBuyers
  };

  /* ══ 4. SALES TRENDS ══════════════════════════════════════════════ */

  const d7  = shiftDays(today, -7);
  const d14 = shiftDays(today, -14);
  const inRange = (o, from, to) => { const d = day(o.date); return !!d && d > from && d <= to; };

  const thisWeek = orders.filter(o => inRange(o, d7,  today));
  const lastWeek = orders.filter(o => inRange(o, d14, d7));
  const sum = arr => Math.round(arr.reduce((t, o) => t + num(o.totalAmount || o.amount), 0));
  const thisVal = sum(thisWeek), lastVal = sum(lastWeek);

  const byProduct = new Map();
  thisWeek.forEach(o => (Array.isArray(o.items) ? o.items : []).forEach(it => {
    const k   = it.product || 'Unnamed';
    const cur = byProduct.get(k) || { product: k, qty: 0, value: 0 };
    cur.qty   += num(it.quantity);
    cur.value += num(it.quantity) * num(it.rate);
    byProduct.set(k, cur);
  }));
  const products = Array.from(byProduct.values())
    .map(p => ({ product: p.product, qty: r1(p.qty), value: Math.round(p.value) }))
    .sort((a, b) => b.value - a.value);

  const tierOf = o => String(o.tier || 'retail').toLowerCase();
  const sales = {
    thisWeekValue:  thisVal,
    lastWeekValue:  lastVal,
    thisWeekCount:  thisWeek.length,
    lastWeekCount:  lastWeek.length,
    changePct:      lastVal > 0 ? Math.round(((thisVal - lastVal) / lastVal) * 100) : null,
    topProducts:    products.slice(0, RULES.listCap),
    noSales:        thisWeek.length === 0,
    retailValue:    sum(thisWeek.filter(o => tierOf(o) === 'retail')),
    wholesaleValue: sum(thisWeek.filter(o => tierOf(o) !== 'retail'))
  };

  /* ══ WHAT ACTUALLY NEEDS DOING ════════════════════════════════════
     The point of the brief. Ordered by what costs money soonest, and
     capped — a list of twenty actions is a list nobody reads. */

  const inr  = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const plur = (n, one, many) => (n === 1 ? one : many);
  const actions = [];

  if (money.unverifiedCount > 0)
    actions.push('Verify ' + money.unverifiedCount + ' app ' +
      plur(money.unverifiedCount, 'payment', 'payments') +
      ' (' + inr(money.unverifiedAmount) + ') against the bank');

  if (money.overdueCount > 0)
    actions.push(money.overdueCount + ' ' + plur(money.overdueCount, 'order', 'orders') +
      ' undelivered over ' + RULES.deliveryOverdueDays + ' days — oldest is ' +
      money.overdue[0].ageDays + ' days');

  if (money.duesTotal > 0)
    actions.push(inr(money.duesTotal) + ' outstanding across ' + money.duesCount + ' ' +
      plur(money.duesCount, 'buyer', 'buyers'));

  if (production.oilLow.length)
    actions.push('Low oil stock: ' + production.oilLow.map(o => o.name + ' ' + o.ltr + ' L').join(', '));

  if (production.seedLow.length)
    actions.push('Low seed stock: ' + production.seedLow.map(o => o.name + ' ' + o.kg + ' kg').join(', '));

  if (production.packagingLow.length)
    actions.push('Reorder packaging: ' + production.packagingLow.map(o => o.name + ' ' + o.nos).join(', '));

  if (production.daysSinceCrush !== null && production.daysSinceCrush >= RULES.crushingSilentDays)
    actions.push('No crushing logged for ' + production.daysSinceCrush + ' days');

  if (people.quietCount > 0)
    actions.push(people.quietCount + ' ' + plur(people.quietCount, 'buyer has', 'buyers have') +
      ' gone quiet over ' + RULES.quietCustomerDays + ' days');

  if (people.reviewsPending > 0)
    actions.push(people.reviewsPending + ' ' + plur(people.reviewsPending, 'buyer', 'buyers') +
      ' still to ask for a Google review');

  return {
    date:        today,
    generatedAt: new Date().toISOString(),
    headline:    actions.length ? actions[0] : 'Nothing needs attention this morning.',
    actions:     actions.slice(0, 8),
    money:       money,
    production:  production,
    people:      people,
    sales:       sales,
    rules:       RULES
  };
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

module.exports.buildBrief = buildBrief;
module.exports.stockEpochOf = stockEpochOf;
module.exports.countsTowardStock = countsTowardStock;
module.exports.RULES = RULES;
module.exports.SEED_TYPES = SEED_TYPES;
module.exports.PACKAGING_TYPES = PACKAGING_TYPES;
module.exports.normalizeSeedId = normalizeSeedId;
module.exports.normalizePackagingId = normalizePackagingId;
module.exports.getProductConversion = getProductConversion;
module.exports.getCrushNumbers = getCrushNumbers;
module.exports.getBottleFromProduct = getBottleFromProduct;
module.exports.takesNoBottle = takesNoBottle;
module.exports.UNBOTTLED_BUYERS = UNBOTTLED_BUYERS;
module.exports.isUnverifiedPayment = isUnverifiedPayment;
