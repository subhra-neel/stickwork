# Publishing Stickwork on Google Play

## Two copies, one repository
| Copy | Folder | Vercel project | Web address | Paywall |
| --- | --- | --- | --- | --- |
| Personal | repo root | stickwork-personal | https://stickwork-personal.vercel.app | None, owner code lock |
| Play Store | `store/` (built) | stickwork-store | https://stickwork-store.vercel.app | 3-day trial, one-time unlock |

Change only the personal copy, then run `python3 build-store.py` to rebuild `store/`. Never edit `store/` by hand.
The paywall lives in `store-src/paywall.js`.

## 1. Build the Android app (once, on your laptop)
1. Install Node.js and Java 17, then run `npm i -g @bubblewrap/cli`.
2. In the `store-src` folder run `bubblewrap init --manifest https://stickwork-store.vercel.app/manifest.webmanifest`, then copy the values from `twa-manifest.json` when asked (or replace the generated file with this one).
3. Run `bubblewrap build`. It creates `app-release-bundle.aab` and `android.keystore`. **Back up the keystore and its password.**

## 2. Link the app to the website
1. In Play Console, open Setup → App signing and copy the **SHA-256 of the app signing key**.
2. Paste it into `store-src/assetlinks.json` in place of the placeholder, run `python3 build-store.py`, and push.
3. Vercel then serves it at `https://stickwork-store.vercel.app/.well-known/assetlinks.json`.
Without this, the app shows a browser address bar.

## 3. Create the one-time product
Play Console → Monetize → Products → In-app products → Create:
- Product ID: `stickwork_full` (must match `PRODUCT_ID` in index.html)
- Name: Stickwork full unlock. Set your price and activate it.
Add your Gmail under Setup → License testing so your own test purchases are free.

## 4. How the trial works
- The 3-day trial starts the first time the app opens on a device.
- After it ends, Beginner lessons, free play, Listen, Learn and Play modes, progress and settings stay free. Everything else shows the unlock screen.
- The purchase is checked against Google Play each time the app opens. A refund locks it again, and Restore purchase works on a new phone.
