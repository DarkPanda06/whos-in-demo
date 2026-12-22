// Sample world. Every person, place, price and offer is invented. x and y are metres on the demo map.
export const FRIENDS = {
  me: { name: 'You', c: '#FC8019', face: 'cool' }, arjun: { name: 'Arjun', c: '#2F6BFF' }, meera: { name: 'Meera', c: '#E0408A' },
  dev: { name: 'Dev', c: '#1E9E6A' }, zoya: { name: 'Zoya', c: '#7B4DFF' }, rohan: { name: 'Rohan', c: '#C2571A' },
};
export const PLACES = {
  ember: { id: 'ember', name: 'Ember Grill', handle: '@embergrill', x: 430, y: 400, img: 'c_burger', usual: 'dineout', saves: ['dev'],
    table: { time: '7:30 pm', offer: { type: 'percent', value: 30, day: 'thursday' } }, delivery: { offer: { type: 'percent', value: 20, min: 599 }, cart: 75000 } },
  low: { id: 'low', name: 'Low Ceiling', handle: '@lowceiling', x: 485, y: 372, img: 'c_disco', usual: 'scenes', saves: ['arjun', 'meera', 'zoya'],
    event: { what: 'DJ night', day: 'thursday', time: '9:30 pm', price: 39900 } },
  mic: { id: 'mic', name: 'Basement Comedy', handle: '@basementcomedy', x: 690, y: 610, img: 'c_mic', usual: 'scenes', saves: ['arjun', 'meera', 'zoya'],
    event: { what: 'Open mic', day: 'friday', time: '8:30 pm', price: 49900 } },
  fold: { id: 'fold', name: 'Fold', handle: '@folddumplings', x: 618, y: 684, img: 'c_gyoza', usual: 'dineout', saves: ['rohan', 'meera'],
    table: { time: '7:15 pm', offer: null }, delivery: { offer: null, cart: 64000 } },
  wok: { id: 'wok', name: 'Wok Lane', handle: '@woklane', x: 250, y: 660, img: 'c_ramen', usual: 'food', saves: ['arjun', 'meera'],
    delivery: { offer: { type: 'flat', value: 120, min: 599 }, cart: 84000 } },
};
export const REELS = [
  { id: 'ember', img: 'c_burger', toy: 'o_burger', caption: '30% off every Thursday if you dine in. Giant burgers. Bring people. @embergrill', notes: ['thursday dinner?', 'too lazy, order in'] },
  { id: 'mic', img: 'c_mic', toy: 'o_mic', caption: 'Open mic is back this Friday, 8:30 pm. Tickets are ₹499 and they go fast. @basementcomedy', notes: ['who wants to go', ''] },
  { id: 'wok', img: 'c_ramen', toy: 'o_ramen', caption: '₹120 off above ₹599 on delivery tonight. Hot noodles till 2 am. @woklane', notes: ['hostel order?', ''] },
];
