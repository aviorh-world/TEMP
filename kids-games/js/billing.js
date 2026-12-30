'use strict';
/* רכישה חד-פעמית. מזהה המוצר חייב להיות זהה ל-native/app.json.
   באתר אין חנות: הכול פתוח. באפליקציה השער להורים קודם, ורק אז החנות. */
const Billing = {
  PRODUCT: 'full_unlock',
  owned: false,
  ready: false,
  _booting: false,
  isNative() {
    try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; }
  },
  previewLocks() { return !this.isNative() && !!Store.get('previewLocks', false); },
  allowsPremium() {
    if (this.previewLocks()) return this.owned;
    if (!this.isNative()) return true;
    return this.owned;
  },
  platform() {
    const P = window.CdvPurchase?.Platform;
    const os = window.Capacitor?.getPlatform?.();
    return os === 'android' ? P?.GOOGLE_PLAY : os === 'ios' ? P?.APPLE_APPSTORE : undefined;
  },
  offer() {
    const platform = this.platform();
    const store = window.CdvPurchase?.store;
    return (platform && store?.get(this.PRODUCT, platform)?.getOffer?.()) || null;
  },
  priceLabel(offer = this.offer()) {
    const price = offer?.pricingPhases?.[0]?.price;
    return typeof price === 'string' && price.trim() ? price.trim() : '';
  },
  async boot() {
    if (!this.isNative()) { this.owned = !!Store.get('devUnlock', false); this.ready = true; return; }
    if (this._booting || this.ready) return;
    this._booting = true;
    this.owned = !!Store.get('entitled', false);
    const C = window.CdvPurchase;
    const platform = this.platform();
    if (!C || !C.store || !platform) { this._booting = false; return; }
    const { store, ProductType } = C;
    const item = { id: this.PRODUCT, type: ProductType.NON_CONSUMABLE };
    try {
      store.register({ platform, ...item });
      store.when().approved(function (tx) { tx.finish(); });
      store.when().finished(() => this._readOwned(store));
      store.when().productUpdated(() => document.dispatchEvent(new Event('kg-billing-change')));
      await store.initialize([platform]);
      this._readOwned(store);
    } catch (e) {}
    this._booting = false;
    this.ready = true;
    document.dispatchEvent(new Event('kg-billing-change'));
  },
  _readOwned(store) {
    try {
      const p = store.get(this.PRODUCT, this.platform());
      const owned = !!(p && (p.owned || (p.canPurchase === false && p.owned)));
      const owned2 = !!(p && p.owned);
      this.owned = owned || owned2;
      if (store.owned) this.owned = store.owned({ id: this.PRODUCT, platform: this.platform() }) || this.owned;
    } catch (e) {}
    Store.set('entitled', this.owned);
    if (typeof App !== 'undefined' && document.getElementById('menu') && document.getElementById('menu').classList.contains('on')) App.menu();
  },
  async purchase(shownPrice) {
    if (!this.isNative()) { this.owned = true; Store.set('devUnlock', true); return true; }
    const C = window.CdvPurchase;
    if (!C || !C.store) throw new Error('store');
    const offer = this.offer();
    if (!offer || !shownPrice || this.priceLabel(offer) !== shownPrice) throw new Error('offer');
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
  VERSION: '1.0.13',
  _reviewTaps: 0,
  _reviewTimer: 0,
  tapVersion() {
    if (this.isNative()) return false;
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
