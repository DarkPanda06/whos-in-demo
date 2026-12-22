// Who's In: the rules. No screen code, no network, no language model. All money is integer paise.
// Runs unchanged in Node (tests) and in the browser (prototype).

/** Equal split that always adds up to the exact total. First names in the list carry the odd paise. */
export function splitEqual(total, ids) {
  if (!Number.isSafeInteger(total) || total < 0 || !ids.length) throw new Error('bad split');
  const base = Math.floor(total / ids.length); let odd = total - base * ids.length;
  return Object.fromEntries(ids.map((id) => [id, base + (odd-- > 0 ? 1 : 0)]));
}

/** Rule 1: find wants that overlap. A want is only counted if its owner chose to share it. */
export function overlaps(wants, friendIds) {
  const by = new Map();
  for (const w of wants) {
    if (!w.shared || !friendIds.includes(w.who)) continue;
    if (!by.has(w.place)) by.set(w.place, new Set());
    by.get(w.place).add(w.who);
  }
  return [...by].map(([place, who]) => ({ place, who: [...who] })).filter((x) => x.who.length > 1).sort((a, b) => b.who.length - a.who.length);
}

export class Plan {
  constructor({ id, need, invited, sharePaise, fixedTotalPaise = null }) {
    if (need < 2 || invited.length < need) throw new Error('need at least two people, and enough invites');
    Object.assign(this, { id, need, invited: [...invited], sharePaise, fixedTotalPaise });
    this.answers = {}; this.holds = {}; this.status = 'ASKING';
  }
  /** Rule 2: each person answers alone, and can attach conditions. */
  answer(who, yes, { onlyIf = 0, maxPaise = Infinity } = {}) {
    if (this.status !== 'ASKING') throw new Error('the clock has run out');
    if (!this.invited.includes(who)) throw new Error('not invited');
    this.answers[who] = { yes, onlyIf, maxPaise };
  }
  /** Everyone whose yes still stands once all conditions are applied together. */
  standing() {
    let set = this.invited.filter((w) => this.answers[w]?.yes);
    for (;;) {
      const price = this.fixedTotalPaise && set.length ? Math.ceil(this.fixedTotalPaise / set.length) : this.sharePaise;
      const next = set.filter((w) => this.answers[w].onlyIf <= set.length && price <= this.answers[w].maxPaise);
      if (next.length === set.length) return set;
      set = next;
    }
  }
  /** The clock ends. Silence counts as out. */
  close() {
    if (this.status !== 'ASKING') throw new Error('already closed');
    this.status = this.standing().length >= this.need ? 'HOLDING' : 'RELEASED';
    if (this.status === 'HOLDING') { this.going = this.standing(); this.shares = splitEqual(this.fixedTotalPaise ?? this.sharePaise * this.going.length, this.going); }
    return this.status;
  }
  /** Rule 3: a yes only counts when that person's own share is held. */
  hold(who) {
    if (this.status !== 'HOLDING' || !this.going.includes(who)) throw new Error('no hold due');
    this.holds[who] = this.shares[who];
    return this.shares[who];
  }
  /** Books only if every share is in. Otherwise every hold is released. */
  settle() {
    if (this.status !== 'HOLDING') throw new Error('nothing to settle');
    if (this.going.every((w) => this.holds[w] === this.shares[w])) { this.status = 'BOOKED'; this.takenPaise = Object.values(this.holds).reduce((a, b) => a + b, 0); }
    else { this.status = 'RELEASED'; this.holds = {}; this.takenPaise = 0; }
    return this.status;
  }
  /** What friends can see. It never says who said no, who is silent, or anyone's limit. */
  groupView() { const s = this.standing(); return { status: this.status, need: this.need, inCount: s.length, names: s }; }
}

/** Split a discounted bill by what each person ordered. Always adds up to the exact total. */
export function splitByItems(totalPaise, items) {
  const sum = Object.values(items).reduce((a, b) => a + b, 0); if (!sum) throw new Error('empty order');
  const rows = Object.entries(items).map(([id, w]) => ({ id, v: Math.floor(totalPaise * w / sum), r: (totalPaise * w) % sum }));
  let left = totalPaise - rows.reduce((a, r) => a + r.v, 0);
  for (const r of [...rows].sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1))) { if (left-- <= 0) break; r.v++; }
  return Object.fromEntries(rows.map((r) => [r.id, r.v]));
}
