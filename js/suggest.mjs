// Turns the fields into one plan, then looks for what friends saved close by. Works for any place in the data.
import { PLACES } from './places.mjs';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), SERVICE = { dineout: 'Dineout', food: 'Food', scenes: 'Scenes' };
export const offerText = (o) => !o ? null : o.type === 'percent' ? `${o.value}% off` : o.type === 'bogo' ? 'buy 1 get 1' : `₹${o.value} off`;

export function can(p) { return ['dineout', 'food', 'scenes'].filter((k) => p?.[{ dineout: 'table', food: 'delivery', scenes: 'event' }[k]]); }

export function suggest(u, kind = u.kind) {
  const p = PLACES[u.place];
  if (!p) return { kind, service: SERVICE[kind] ?? null, known: false, title: u.placeName, offer: offerText(u.offer), day: u.day };
  if (!can(p).includes(kind)) kind = can(p)[0];
  const base = { kind, service: SERVICE[kind], known: true, id: p.id, title: p.name, img: p.img, saves: p.saves, others: can(p) };
  if (kind === 'food') {
    const o = p.delivery.offer, cart = p.delivery.cart, off = !o || cart < o.min * 100 ? 0 : o.type === 'percent' ? Math.round(cart * o.value / 100) : o.value * 100;
    return { ...base, offer: offerText(o), rule: o ? `on orders above ₹${o.min}` : null, when: 'Tonight, one drop at the hostel gate', need: 3, going: 4, total: cart - off, cart, off };
  }
  if (kind === 'scenes') {
    const near = Object.values(PLACES).filter((q) => q.id !== p.id && q.table && dist(p, q) < 120).sort((a, b) => dist(p, a) - dist(p, b))[0];
    return { ...base, offer: p.event.what, rule: null, when: `${cap(p.event.day)}, ${p.event.time}`, need: 4, share: p.event.price, extra: near && { id: near.id, title: near.name, img: near.img, line: `Table at ${near.table.time}, ${Math.round(dist(p, near))} m away`, saves: near.saves, price: 0 } };
  }
  const o = p.table.offer, day = o?.day ?? u.day ?? 'tonight';
  const near = Object.values(PLACES).filter((q) => q.id !== p.id && q.event?.day === day && q.saves.length > 1 && dist(p, q) < 120).sort((a, b) => b.saves.length - a.saves.length)[0];
  return { ...base, offer: offerText(o), rule: o ? 'if you dine in' : null, when: `${cap(day)}, ${p.table.time}`, need: 4, share: 0, extra: near && { id: near.id, title: near.name, img: near.img, line: `${near.event.what}, ${near.event.time}. ${Math.round(dist(p, near))} m away`, saves: near.saves, price: near.event.price } };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export const TOOLS = {
  dineout: ['dineout/search_restaurants_dineout', 'dineout/get_available_slots', 'dineout/book_table'],
  scenes: ['scenes/get_event_details', 'scenes/list_event_shows', 'scenes/create_event_cart'],
  food: ['food/get_restaurant_menu', 'food/update_food_cart', 'food/apply_food_coupon'],
};
