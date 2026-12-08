# Publishing Stickwork on Google Play

## Two copies, kept separate
| Copy | Branch | Web address | Paywall |
| --- | --- | --- | --- |
| Personal (your tablet) | `main` in `subhra-neel/stickwork` | https://subhra-neel.github.io/stickwork/ | None |
| Play Store | `play-store`, published from the `subhra-neel/stickwork-play` repo | https://subhra-neel.github.io/stickwork-play/ | 3-day trial, then one-time unlock |

Every new feature is built on `main` first, then merged into `play-store`. Never merge `play-store` into `main`.
To set up the store copy's address once: create an empty public repo named `stickwork-play`, then ask Claude to push the `play-store` branch to it as `main` and turn on GitHub Pages.

Stickwork is a web app, so the Play version is a Trusted Web Activity (TWA): a thin Android shell that opens the hosted app full screen and adds Google Play Billing.

## 1. Build the Android app (once, on your laptop)
1. Install Node.js and Java 17, then run `npm i -g @bubblewrap/cli`.
2. In this `play` folder run `bubblewrap init --manifest https://subhra-neel.github.io/stickwork-play/manifest.webmanifest`, then copy the values from `twa-manifest.json` when asked (or replace the generated file with this one).
3. Run `bubblewrap build`. It creates `app-release-bundle.aab` and `android.keystore`. **Back up the keystore and its password.**

## 2. Link the app to the website
1. In Play Console, open Setup → App signing and copy the **SHA-256 of the app signing key**.
2. Paste it into `assetlinks.json` in place of the placeholder.
3. The file must be served at `https://subhra-neel.github.io/.well-known/assetlinks.json`, which is the root of the domain, not `/stickwork/`. Create a repo named `subhra-neel.github.io`, add `.well-known/assetlinks.json` and a `.nojekyll` file.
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
