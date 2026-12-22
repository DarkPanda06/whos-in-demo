// Who is playing. Kept in memory only: nothing is saved or sent, and it goes when the page closes.
import { FRIENDS } from './places.mjs';
export const ME = FRIENDS.me; // name and face, so the player sits in the same list as the friends
Object.assign(ME, { city: '', home: '', ready: false });
export const LOOKS = { cool: 'sunglasses', person: 'long hair', woman: 'wavy hair', man: 'short hair' };
// A real neighbourhood per city, so the made-up places sit somewhere the player knows.
export const AREA = { Delhi: 'Hauz Khas', Mumbai: 'Bandra', Bengaluru: 'Indiranagar', Pune: 'Koregaon Park', Hyderabad: 'Jubilee Hills', Chennai: 'Nungambakkam', Kolkata: 'Park Street', Chandigarh: 'Sector 26' };
export const HOME = {
  hostel: { name: 'hostel', where: (c) => `in your hostel in ${c}`, food: 'Mess dinner was bad again.', group: 'the hostel group', drop: 'your hostel gate' },
  pg: { name: 'PG', where: (c) => `in your PG in ${c}`, food: 'Dinner was the same as yesterday.', group: 'the PG group', drop: 'your PG door' },
  own: { name: 'my own place', where: (c) => `at home in ${c}`, food: 'The fridge is empty.', group: 'the friends group', drop: 'your door' },
};
const SAME = { bangalore: 'Bengaluru', 'new delhi': 'Delhi', bombay: 'Mumbai', calcutta: 'Kolkata', madras: 'Chennai' };
/** Tidy what someone typed: single spaces, capital first letters, a sensible length. */
export const tidy = (s, max) => String(s).replace(/\s+/g, ' ').trim().slice(0, max).trim().replace(/(^|[\s-])(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
export const cityName = (s) => { const c = tidy(s, 22); return SAME[c.toLowerCase()] ?? c; };
export const spot = () => !ME.city ? '' : AREA[ME.city] ? `${AREA[ME.city]}, ${ME.city}` : ME.city;
export const home = () => HOME[ME.home] ?? HOME.own;
