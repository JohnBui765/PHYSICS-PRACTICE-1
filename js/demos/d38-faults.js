/* d38 · Spot the fault (Tìm lỗi đấu nối): the wall plate of d33 as found in the owner's photos, opened, with no numbers
   on it. Its parts are the five faults, so Find it and Name it become "spot the fault" with no new code: the picture is
   d33's Behind view with the safe version off (see d33-wallplate.js). */
import { demo as plate } from './d33-wallplate.js';

export const demo = {
  id: 'd38', name: 'Spot the fault', vi: 'Tìm lỗi đấu nối', zone: 'home', h: plate.h,
  parts: [
    { id: 'bare-copper', en: 'bare copper outside a terminal' },
    { id: 'taped-joint', en: 'twisted and taped joint' },
    { id: 'unearthed-socket', en: 'earth terminal with nothing on it' },
    { id: 'unmarked-colours', en: 'conductors not identified by colour' },
    { id: 'no-earth-contact', en: 'sockets with no earth contact' }
  ],
  mount(st) {
    st.setup = Object.assign({}, st.setup || {}, { view: 'behind', safe: false, badges: false });
    return plate.mount(st);
  }
};
