# 추억 우체국 (Memory Post)

A small companion-pet app: a 3D-style dog (and friends) greets you by time of day, reads you the weather
and today's schedule, and now and then goes on a trip and sends back a postcard wearing the outfit you chose.
This is the first MVP skeleton, ported from the approved single-file prototype (`memorypost/index.html`).

Expo SDK 58 · React Native 0.88 · TypeScript · expo-router (4 tabs) · zustand + AsyncStorage · reanimated.

## Run

```bash
npm install
npx expo start          # press a (Android), i (iOS), w (web)
npm run web             # web only
npx expo start --android
npm run typecheck       # tsc --noEmit
npx expo export --platform web   # static web build → dist/
```

`expo-calendar` is a native module: device calendars work in a development build
(`npx expo run:android` / `eas build --profile development`). In Expo Go the schedule card shows a short
note instead; on web it is left out, and the greeting talks about the weather rather than the schedule.

## Web app (PWA)

The same code is published as a web app that installs to the home screen ("홈 화면에 추가").

- Build: `npm run export:web` → `dist/` (about 5 MB). `.env.production` sets the weather proxy URL.
- Host: Cloudflare Pages, connected to this repo. Build command `npm run export:web`, output `dist`,
  Node from `.node-version`. Unknown paths fall back to `index.html` (no `404.html`).
- `public/` is copied as is: `index.html` (template: manifest, icons, Google Fonts, service worker
  registration), `manifest.json`, icons made from `pet_happy.webp`, `sw.js`, `_headers` (cache rules).
- Fonts: the native app bundles the TTFs (`lib/fonts.ts`); web loads Google Fonts instead
  (`lib/fonts.web.ts`, `F` in `theme/tokens.ts`), so only the Korean glyphs on screen are downloaded.
- Offline: `sw.js` keeps the page, the hashed build files and the fonts, so the app opens without a
  connection after the first visit. Weather requests are not cached by the service worker.
- Saved game lives in the browser's localStorage (`memorypost-v1`); the page asks for persistent storage.

Optional env (copy `.env.example` → `.env`, git-ignored):

| Variable | Effect |
| --- | --- |
| `EXPO_PUBLIC_WEATHER_URL` | Base URL of the deployed weather proxy (`server/weather-proxy`). Unset → sample weather ("예시 데이터"). |
| `EXPO_PUBLIC_DEV_MENU=1` | Force dev tools on in a non-dev build (used for the web preview screenshots). |

### Dev menu

Long-press the date on Home (dev builds only) to: force time of day (자동/아침/오후/밤), simulate
being away 1/2/4 days, toggle the prototype's sample schedule, add a travel ticket, and reset.
On a trip, the event card has a "바로 도착" button (dev only).

## Architecture

```
app/                 expo-router screens
  _layout.tsx        fonts, hydration, Tabs (custom TabBar), OverlayHost, check-in/trip timers
  index.tsx          홈        album.tsx  엽서함     wardrobe.tsx  옷장     friends.tsx  친구들
components/
  home/              Hero (greeting, brief, bond level, Pet, Bubble, hearts), CareRow, EventCard, InfoCards
  overlays/          WelcomeOverlay (first run), TravelSheet, DepartOverlay, MailOverlay (envelope + postcard),
                     CardViewer (read an album postcard again), StoreOverlay, NewFriendOverlay, AdOverlay,
                     RegionSheet, NameSheet, DebugSheet, Toast/PushBanner, OverlayHost
  Postcard, PostcardView, Scene, Sheet, NameField, RegionGrid, TabBar, Txt, Icons, OutfitOption, ScreenShell, ui.tsx
store/
  game.ts            persisted game state (zustand persist → AsyncStorage): fresh seed, `?demo` seed, v1 → v2 migration
  ui.ts              transient UI state (bubble, poses, overlays, loaded weather/events)
  actions.ts         game flows ported from the prototype (care, bond/level-up, travel, keep, buy, check-in, dev)
data/                constants: characters (CH), outfits, cities + durations, time of day, regions (17 시·도),
                     image map + HEAD ratios, sample weather/schedule
services/            interfaces with mock implementations
  weather.ts         WeatherProvider → MockWeather | KmaProxyWeather (EXPO_PUBLIC_WEATHER_URL)
  calendar.ts        expo-calendar: permission + today's events, on device only
  purchases.ts       PurchaseService → MockPurchases (RevenueCat later)
  ads.ts             RewardedAds → MockRewardedAds (unused since the white redesign: no rewards to double)
lib/                 Korean particles (이/가, 을/를, 은/는, 와/과, 으로/로, 이에요/예요), time helpers, pet image resolver,
                     letter text, dev flag + `?demo`, shareCard (web: postcard → 1080×1350 PNG),
                     frame (on wide screens the app is a 460px column in the middle)
theme/tokens.ts      white design: #FFFFFF page, #F5F5F3 flat cards, ink #141414 as the only accent; Pretendard on web, Noto Sans KR on device, Gowun Batang for letters
server/weather-proxy Cloudflare Worker for 기상청 단기예보 (see its README)
docs/screens/        pictures of the web build (390×844), taken by scripts/screenshots.js
scripts/             serve-dist.js + screenshots.js used to produce docs/screens; preload-images.js (runs in export:web;
                     set WEB_URL=https://… so the link-preview picture public/og.jpg gets its full address)
```

Images are the prototype's webp assets in `assets/images` (dog `pet_*`, `cat_*`, `fox_*`, `lion_*`,
`penguin_*`, `char_*`, `bg_*`). Every character has idle/wave/happy/sad/sleep and straw/beret/beanie,
so wardrobe, travel and postcards work for all five.

### Behavior notes

- Time of day follows the clock (05–11 아침, 11–20 오후, else 밤; night dims the room and shows the sleep pose).
- Daily care resets per calendar day; 3/3 gives +10 bond. Bond ≥100 → level up; Lv.5 unlocks 고양이.
- 2+ days away → sad pose and "…보고 싶었어요"; tapping/greeting welcomes back. Nothing is lost.
- First run: meet the dog → name it (or later, on the friends tab) → pick a region. Saves made before v2 skip this.
- The dog keeps the trip outfit on until its postcard is opened.
- The first trip takes one minute and costs no ticket, so the first postcard arrives while the app is still open.
- One travel ticket per week, plus one for every 7 days with all three cares done. Trips last 1/3/8 real hours and
  land automatically (checked every 20 s and on resume). Without a ticket the card says when the next one comes.
- Postcards: city × outfit × character. The album tracks 16 dog combos plus a "친구들이 보낸 엽서" section;
  6 postcards unlock the hidden 여우. Tapping a kept postcard opens it again; on web it can be saved as a picture.
- `?demo` opens a lived-in state (23 days, 5 postcards) kept apart from the visitor's own save. Finishing the day's
  care brings the cat and the next postcard brings the fox; "바로 도착" is shown there.
- When the forecast can't be loaded the card says so; sample numbers are only used when no proxy is configured.
- 사자 (₩4,400) and 펭귄 (겨울 한정, until 2월 28일) go through the mock store sheet → "결제 중…" → "구매 완료!".
- No gacha, no random paid items, no steps/health, no location (region is picked from 17 시·도).

## Mock vs real

| Area | Status |
| --- | --- |
| Game state, persistence | Real (AsyncStorage). Starts fresh (Lv.1, day 1, empty album); `?demo` for a lived-in state. |
| Weather | Mock sample by default. Real 기상청 data via the Worker when `EXPO_PUBLIC_WEATHER_URL` is set. 미세먼지 is not shown until an 에어코리아 source is added (KMA has no dust); the slot shows 일교차 instead. |
| Calendar | Real on device (expo-calendar, read-only, today only, never uploaded). Web/denied → note. Sample schedule via dev menu. |
| Purchases | Mock (`MockPurchases`), nothing charged. |
| Rewarded ad | Removed from the UI with the in-game shells (2026-11 redesign). |
| Push notifications | In-app banner only (arrival, "보고 싶어요"). |
| Places on postcard backs | Real, well-known places written by hand (year-round spots; no live data). |

## Next steps

1. Replace `MockPurchases` with RevenueCat (`react-native-purchases`) and add restore purchases.
2. Local notifications (expo-notifications): trip arrival, day-2/day-4 "보고 싶어요", quiet hours 21–08.
3. Deploy the weather Worker; add 초단기실황 for current temp and 에어코리아 for 미세먼지.
4. Calendar permission prompt in the first run (device builds).
5. TourAPI for places.
6. Tests for `store/actions.ts` flows, `npx expo lint`, EAS build profiles, app icon/splash art.
