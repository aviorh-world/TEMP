'use strict';
/* חבילות תוכן. premium = אפשר לנעול בעתיד מאחורי שער ההורים.
   unlocked = פתוח עכשיו. אין תשלום ואין מסך קנייה.
   כדי לנעול אחר כך: unlocked:false, ואז packOpen בודק את השער. */
const PACKS = {
  core: { premium: false, unlocked: true },
  'stories-more': { premium: true, unlocked: true },
  'dress-up': { premium: true, unlocked: true },
  'clinic-farm': { premium: true, unlocked: true },
  'clinic-sea': { premium: true, unlocked: true },
  'stall-bakery': { premium: true, unlocked: true },
  'stall-flowers': { premium: true, unlocked: true },
  'song-book': { premium: true, unlocked: true },
  'album-seasons': { premium: true, unlocked: true },
  garden: { premium: true, unlocked: true },
  laundry: { premium: true, unlocked: true }
};
function packOpen(id) {
  const p = PACKS[id];
  if (!p || !p.premium) return true;
  if (p.unlocked) return true;
  try { return !!Store.get('packs', {})[id]; } catch (e) { return false; }
}
