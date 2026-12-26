# Astronymb

Kabbalah, numerology and astrology: four courses, a library of old and modern books, a daily reading, personal day, week and month horoscopes, friend compatibility and a browsable Index. Android app built with Capacitor.

## Get the APK
Every push to `main` builds the app on GitHub Actions. Download **Astronymb.apk** from the **latest** release (Releases on the right of the repo page), then open it on an Android phone and allow "install unknown apps" when asked.

## Firebase (accounts and friends)
- Project: `astronymb`. Config lives in `src/firebase-config.js` (public identifiers, not secrets).
- Turn on **Authentication → Email/Password** and **Firestore Database**.
- Paste `firestore.rules` into **Firestore → Rules** and click **Publish**.

## Develop
```
npm install
npm run build          # bundles src/ into www/
npx cap sync android   # copies www/ into the Android project
```
Open `www/index.html` through any local web server to test in a browser.

## Structure
- `src/10-core.js` lessons, terms, library, Tree, numerology, birth chart
- `src/20-views.js` app views and the daily reading
- `src/30-people.js` Firebase accounts, friends and compatibility
- `src/28-art.js` daily art: a real public-domain image (NASA, The Met, Wikimedia Commons scans of old books) picked from the day's sky, never repeated, with a personal "Why this image"
- `src/23-cycles.js` wheel of the year, decans, lunar mansions, planet phases, eclipses and the year's numbers
- `src/27-palette.js` the day's colors and sacred-geometry shape
- `src/29-lore.js` Symbols and Lore: gods, people, places, symbols, stars, festivals and tales
- `src/31-friend.js` person profiles: big three, their day, colors, numbers, personality, and the two of you
- `src/91-update.js` live updates from the latest GitHub release
- `src/47-ar.js` sky camera (AR) in the Sky tab
- `src/22-horoscope.js` day/week/month horoscopes with house placements
- `src/45-index.js` the Index (browsable reference) and the transit explainer
- `firestore.rules` security rules for profiles, friend codes and requests
