'use strict';
/* חבילות תוכן. premium נעול כמו שאר המשחקים שאינם ב-FREE_GAMES:
   פתוח באתר, ונעול באפליקציה או בתצוגת חנות עד full_unlock. */
const PACKS = {
  core: { premium: false },
  'stories-more': { premium: true },
  'dress-up': { premium: true },
  'clinic-farm': { premium: true },
  'clinic-sea': { premium: true },
  'stall-bakery': { premium: true },
  'stall-flowers': { premium: true },
  'song-book': { premium: true },
  'album-seasons': { premium: true },
  garden: { premium: true },
  laundry: { premium: true }
};
function packOpen(id) {
  const p = PACKS[id];
  if (!p || !p.premium) return true;
  if (typeof Billing === 'undefined') return true;
  return Billing.allowsPremium();
}
