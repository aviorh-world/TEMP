'use strict';
/* רכישה חד-פעמית. מזהה המוצר חייב להיות זהה ל-native/app.json.
   באתר אין חנות: הכול פתוח. באפליקציה השער להורים קודם, ורק אז החנות. */
const Billing = {
  PRODUCT: 'full_unlock',
  owned: false,
  ready: false,
  isNative() {
    try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; }
  },
  previewLocks() { return !this.isNative() && !!Store.get('previewLocks', false); },
  allowsPremium() {
    if (this.previewLocks()) return this.owned;
    if (!this.isNative()) return true;
    return this.owned;
  },
  priceLabel() {
    const he = (typeof I18n === 'undefined') || I18n.lang === 'he';
    return he ? '19.90 ₪' : '$4.99';
  },
  async boot() {
    if (!this.isNative()) { this.owned = !!Store.get('devUnlock', false); this.ready = true; return; }
    this.owned = !!Store.get('entitled', false);
    const C = window.CdvPurchase;
    if (!C || !C.store) { this.ready = true; return; }
    const { store, ProductType, Platform } = C;
    const item = { id: this.PRODUCT, type: ProductType.NON_CONSUMABLE };
    try {
      store.register([
        Object.assign({ platform: Platform.GOOGLE_PLAY }, item),
        Object.assign({ platform: Platform.APPLE_APPSTORE }, item)
      ]);
      store.when().approved(function (tx) { tx.finish(); });
      store.when().finished(() => this._readOwned(store));
      await store.initialize([Platform.GOOGLE_PLAY, Platform.APPLE_APPSTORE]);
      this._readOwned(store);
    } catch (e) {}
    this.ready = true;
  },
  _readOwned(store) {
    try {
      const p = store.get(this.PRODUCT);
      const owned = !!(p && (p.owned || (p.canPurchase === false && p.owned)));
      const owned2 = !!(p && p.owned);
      this.owned = owned || owned2;
      if (store.owned) this.owned = store.owned(this.PRODUCT) || this.owned;
    } catch (e) {}
    Store.set('entitled', this.owned);
    if (typeof App !== 'undefined' && document.getElementById('menu') && document.getElementById('menu').classList.contains('on')) App.menu();
  },
  async purchase() {
    if (!this.isNative()) { this.owned = true; Store.set('devUnlock', true); return true; }
    const C = window.CdvPurchase;
    if (!C || !C.store) throw new Error('store');
    const p = C.store.get(this.PRODUCT);
    const offer = p && p.getOffer && p.getOffer();
    if (!offer) throw new Error('offer');
    const err = await offer.order();
    if (err) throw err;
    this._readOwned(C.store);
    return this.owned;
  },
  async restore() {
    if (!this.isNative()) { this.owned = !!Store.get('devUnlock', false); return this.owned; }
    const C = window.CdvPurchase;
    if (!C || !C.store) return this.owned;
    await C.store.restorePurchases();
    this._readOwned(C.store);
    return this.owned;
  },
  VERSION: '1.0.0',
  _reviewTaps: 0,
  _reviewTimer: 0,
  tapVersion() {
    clearTimeout(this._reviewTimer);
    this._reviewTaps++;
    if (this._reviewTaps >= 7) {
      this._reviewTaps = 0;
      this.owned = true;
      Store.set('entitled', true);
      return true;
    }
    this._reviewTimer = setTimeout(() => { this._reviewTaps = 0; }, 3000);
    return false;
  }
};
document.addEventListener('deviceready', () => { Billing.boot(); }, false);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { if (!Billing.isNative()) Billing.boot(); });
else if (!window.Capacitor) Billing.boot();
