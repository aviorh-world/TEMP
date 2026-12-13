# Publishing My Games

App id and product id live in `native/app.json`. Change `appId` there before the first store upload, then run `npm run sync` inside `native/`. The id in this repo is `com.aviorh.mygames`. The one-time product id is `full_unlock` (non-consumable). Later packs, if you add them, should be separate product ids (for example 9.90 ILS). Do not change `full_unlock` after it is live.

The website build does not sell anything: every game is open. In the grown-up area, “Store preview” shows the locks so you can test them. In the Android and iOS apps, games that are not in `FREE_GAMES` (`js/access.js`) stay locked until Google Play or the App Store reports `full_unlock`.

Free games: shapes, memory, coloring, dog, music, story, restaurant, and car race (first stage only; its other stages stay locked until `full_unlock`, see `FREE_LEVELS` in `js/access.js`).

## What you do by hand

1. The privacy contact is aviorh@gmail.com in `privacy.html` (Hebrew, English, and Spanish). Host the page (GitHub Pages is enough) and paste that URL into both consoles.
2. Google Play Console: a one-time **$25** registration. New personal accounts must run a **closed test with 12 testers for 14 days** before production. This is Google’s rule, not something the project can skip.
3. Apple Developer Program: **$99 per year**. A personal or organization account. Kids category needs the age band 5 and under.
4. Create the app records. Android application id and iOS bundle id must both be the `appId` from `app.json`.
5. Create a **non-consumable** in-app product with id `full_unlock` on both stores. Set the price to **19.90 ILS** and **$4.99** (or the closest price tier). The label in the app is only a hint. The store shows the real price.
6. Content rating questionnaires (IARC on Google, Apple’s age rating). Declare no ads, no unrestricted web, no user-generated public sharing, and a one-time purchase behind a parent gate.
7. Google Play Families: complete the Families policy form. Ads: none. Target age: children. Teacher approved is optional.
8. Apple Kids: set the age category, add the privacy policy URL, and do not link out to the open web from the child UI. There is no TV or video link in the app. Privacy, purchase, and restore open only after the parent math gate.
9. Signing. Android: create an upload keystore and keep the file and passwords offline. Enroll in Play App Signing. iOS: create a distribution certificate and a provisioning profile in Xcode. This repo has no secrets and no release keystore.
10. Screenshots in `docs/store/screenshots/` are phone-sized (1080×1920). Add a 7-inch and a 10-inch tablet set if the consoles ask. Feature graphic for Play is 1024×500. A draft was made outside the repo (feature-graphic.png in the store-prep files). The CI job also builds an unsigned release bundle (AAB) to check that it builds.
11. Hebrew lines that have no recorded file still use the device voice. ElevenLabs was not run for this release.

## Build

```bash
cd kids-games/native
npm install
npm run sync
cd android && ./gradlew assembleDebug
```

iOS is generated for a Mac (`npx cap open ios`). It is not built on Linux.

`npm run sync` copies the site into `www/` (gitignored) and runs `cap sync`. Localized names are written again after sync: Hebrew `המשחקים שלי`, English `My Games`, Spanish `Mis juegos`.

## Reviewer demo mode

Apple and Google reviewers need to test all games without buying. In the native app, open the parent area (solve the multiplication gate) and tap the version number (bottom of the parent screen) **7 times within 3 seconds**. This unlocks every game for the session. Document this in the "Review notes" field when submitting to App Store Connect and Google Play Console:

> To unlock all games: open Settings → tap the parent icon (👨‍👩‍👧) → solve the multiplication gate → tap the version label (v1.0.0) seven times. All games will unlock.

## Privacy

`privacy.html` says the app collects nothing, has no ads, and does not use third-party analytics. Stars and settings stay on the device. Payments are handled by the stores. The policy includes effective dates and explicit COPPA/GDPR-K compliance statements required by both stores.

Privacy policy URL for both consoles: `https://aviorh-world.github.io/TEMP/kids-games/privacy.html`

Support email for both consoles: `aviorh@gmail.com`

This file is a checklist, not legal advice. An osek patur in Israel should confirm tax invoices and store tax forms with an accountant.
