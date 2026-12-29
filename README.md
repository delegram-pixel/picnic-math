# Picnic Math

**Count it. Add it. Share it.**

A calm, audio-first counting and fair-sharing playground for ages ~4–6 — built for a five-year-old who is just meeting addition and isn't ready for multiplication drills yet. Two hands-on games, three daily stickers, lots of gentle animation, no reading required to play.

Everything is local: plain HTML, CSS, and JavaScript, original inline SVG art, bundled open-license fonts, synthesized sound effects, and a bundled pack of natural-sounding voice clips (129 short recordings, generated once at build time so every device hears the same warm voice). No frameworks, no build step, no network calls, no accounts, no tracking.

---

## Run it

**Option A — play online (any device)**

Open **<https://picnic-math.vercel.app/>** on a phone, tablet, or computer. Add it to the home screen and it behaves like an app — full screen, its own sun icon, and it keeps working offline after the first visit.

**Option B — just open it**

Double-click `index.html`. It runs straight from the file system in Chrome, Edge, Firefox, and Safari. (Offline install and home-screen install need the hosted HTTPS link above or a local server.)

**Option C — tiny local server (best for tablets on your Wi-Fi)**

```bash
cd picnic-math
python3 -m http.server 8765
```

Then open <http://localhost:8765> on the computer, or `http://<computer-ip>:8765` on a tablet/phone on the same network.

**Needs:** a modern browser with JavaScript on. Narration uses the bundled voice clips, so it sounds the same everywhere; sound plays after the first tap (see [Audio & accessibility](#audio--accessibility)).

---

## Play on any device

Picnic Math is a Progressive Web App (PWA): the whole game (about 5 MB including fonts, icons, and all 129 voice clips) is cached on the device by a service worker after the first load.

| Device | How to get it |
| --- | --- |
| **iPhone / iPad** (Safari) | Open the link → **Share** button → **Add to Home Screen** → **Add**. It gets the sun icon and opens full screen. |
| **Android** (Chrome) | Open the link → tap **Install app** (or menu **⋮ → Add to Home screen**). |
| **Windows / ChromeOS** (Chrome, Edge) | Click the install icon in the address bar, or menu → **Install Picnic Math**. |
| **Mac** (Chrome, Edge) | Click the install icon in the address bar (Safari: **File → Add to Dock**). |
| **Firefox / anything else** | Just open the link — it plays fully in the tab. Firefox doesn't install web apps to the home screen; use Chrome/Safari for that. |

- **Offline play:** after one visit over HTTPS, turn on airplane mode and reload — the app, both games, and today's stickers all still work. There is no "connection lost" screen.
- **Touch:** tap works for every action (tap fruit to place it; tap a cookie to deal it to the emptiest plate; tap a plate cookie to send it back to the tray). Dragging works with mouse, finger, and stylus, and the page won't scroll while a fruit or cookie is being dragged.
- **Sound on mobile:** the first tap unlocks narration and sound effects. On iPhone/iPad, check that the ringer switch isn't on silent if you want to hear the voice.
- **Updates:** when online, the page itself is fetched from the network first, so changes go live on the next visit; the other files refresh quietly in the background. Offline, the cached copy loads instantly.
- **Reset a device:** close the installed app/clear the tab's site data (or run `localStorage.removeItem('picnic-math-v1')` in the console).

**Hosting:** the live copy is on Vercel at <https://picnic-math.vercel.app/>, connected to the `main` branch of <https://github.com/delegram-pixel/picnic-math> — pushing to `main` deploys automatically. The app is plain static files, so any HTTPS static host works (Vercel, Netlify, Cloudflare Pages, GitHub Pages, an S3 bucket), and all paths are relative, so it also runs from a sub-folder. The service worker (`sw.js`) only activates on HTTPS or `localhost`; on a plain-http LAN address the game still plays online but won't cache for offline use.

---

## The games

### Make 10 — counting and adding to 10

A ten-frame becomes a picnic blanket with ten gingham spots.

1. **Roll the die** (1, 2, or 3). The die tumbles, then lands on a number.
2. **Add that many fruit** — strawberries, clementines, limes, blueberries, or peaches appear in the tray. Tap a fruit, or drag it, to place it on the next spot on the blanket.
3. **See the number sentence** only after the group settles, e.g. `4 + 2 = 6 fruits`. Each roll adds another cumulative line, so the child sees the running total growing.
4. **Count with me** highlights the filled spots one at a time and says each number, anchoring "how many" to the last number counted.
5. Fill the tenth spot and the blanket is full: confetti, a little tune, "You made ten!", and the sticker sheet comes out if a goal was earned.

The die is capped at 3 so a round is short and the last roll always fits the spaces left. Wrong taps aren't possible: fruit only goes to the next open spot.

### Share Fair — fair sharing and equal groups

Cookies in a gingham tray need to be shared fairly across plates.

- **Tap a cookie in the tray** and it flies to the emptiest plate; **drag it** anywhere to choose a plate. Cookies can be dragged plate-to-plate, and tapping a cookie on a plate sends it back to the tray.
- The prompt nudges without scolding: *"Keep going! Every plate needs the same number."*
- If the tray empties before the plates match, the little bee says *"Not fair yet — every plate needs the same."* A **Tidy up** button gathers all the cookies back to the tray so the child can try again. Nothing buzzes or says "wrong".
- When every plate matches, the celebration names the thinking two ways: *"Four plus four makes eight"* (repeated addition) and *"2 groups of 4 make 8"* (equal groups). There is no `×` symbol anywhere.

Eight rounds cycle so the idea generalizes beyond one picture:

| Round | Plates | Cookies on each plate | Total |
| ----: | -----: | --------------------: | ----: |
|     1 |      2 |                     2 |     4 |
|     2 |      3 |                     2 |     6 |
|     3 |      2 |                     3 |     6 |
|     4 |      4 |                     2 |     8 |
|     5 |      3 |                     3 |     9 |
|     6 |      2 |                     4 |     8 |
|     7 |      3 |                     4 |    12 |
|     8 |      4 |                     3 |    12 |

### Today's picnic goals

Three stickers on the daily sticker sheet:

| Sticker | Earned by |
| --- | --- |
| **Fill the blanket** | Making ten in Make 10 |
| **Share it fair** | Finishing any Share Fair round |
| **3 picnic rounds** | Playing three rounds today (either game counts) |

- Stickers are **just for today**. They reset each morning by the device's local calendar date, so there is nothing to lose by leaving and coming back.
- No streaks, no timers, no scores, no leaderboards, no "you missed a day".
- The top-bar **Goals** button opens the sticker sheet; the home page shows the three goals too. New stickers get a small `New sticker unlocked!` row on the celebration screen.

---

## Learning design

Picnic Math is built around a few well-established early-math ideas rather than around quizzes.

| In the app | Why it's there |
| --- | --- |
| **Ten-frame blanket** (2 rows of 5) | Makes five and ten perceptually "anchor" numbers. After a few plays, children start seeing 8 as "2 less than 10" instead of counting from 1 every time. |
| **Roll → add → see the equation** | Addition is introduced as *joining*: one quantity is put with another, then the number sentence describes what just happened. |
| **Fruit placed one at a time, in order** | Counts as cardinality practice: one tap = one fruit, and the last number tells "how many". "Count with me" reinforces the stable counting sequence. |
| **Digit + word in equations** | The visible `4 + 2 = 6` is short and readable, with a hidden accessible sentence ("Four plus two equals six fruits.") for screen readers. The child doesn't need to read it — the bee narrates it. |
| **Tap-to-deal** | One tap puts a cookie on the emptiest plate, giving a low-effort way into fair sharing; dragging gives finer control for children who want it. |
| **Uneven is not failure** | Uneven sharing gets a gentle note and a "Tidy up" helper, so the child can revise the distribution without shame. |
| **Repeated addition + "groups of"** | Share Fair describes equal groups as repeated addition ("Four plus four makes eight") and as groups ("2 groups of 4 make 8"), the bridge from addition to multiplication. |
| **No `×`, no drills, no times tables** | Multiplication readiness at this age is about equal groups, fair sharing, and noticing "how many in each group, how many groups" — not symbol fluency. |
| **Short rounds, variable totals** | The eight Share Fair rounds and the 1–3 die keep every round short and let children meet 2, 3, and 4 groups and group sizes 2, 3, and 4. |

Deliberately left out: timers, countdowns, scores, lives, streak guilt, wrong-answer buzzers, flashing red errors, ads, purchases, pop-ups, text the child must read, and any free-text or open-chat feature.

### How grown-ups can help

- Play alongside for **5–10 minutes**, then stop while it still feels like a treat.
- Let him tap, drag, and count aloud. There's no need to quiz or correct.
- Wonder aloud: *"How many more to make ten?"* or *"How many are on each plate now?"*
- Bring it to snack time with real plates, cookies, or berries.

The same notes live in the app's **For grown-ups** dialog.

---

## Research & inspiration

These public resources informed the design. They are external links (not bundled, and the app makes no network calls to them):

**Ten-frames, making ten, and counting**
- **Illustrative Mathematics — "Ten Frame Addition" (K.OA.A.1)** — kindergarten task where players roll or draw 0–5, add counters to a shared ten-frame, and count the total; supports the concrete "counting all" stage, with number sentences added once equations are introduced. <https://tasks.illustrativemathematics.org/content-standards/K/OA/A/1/tasks/1406>
- **NRICH — Jenni Back, "Place Value: The Ten-Ness of Ten" (2014)** — explains how ten-frames make five-and-ten structure visible and how children begin to see 8 as "2 missing from 10". <https://nrich.maths.org/articles/place-value-ten-ness-ten>
- **The Math Learning Center — Number Frames** — a free manipulative app for ten-frames, double ten-frames, and other frames; useful for parallel practice on a tablet or interactive whiteboard. <https://www.mathlearningcenter.org/apps/number-frames>

**Fair sharing and beginnings of multiplication**
- **DREME TE (Stanford) — "Beginning with Multiplication and Division"** — shows toddlers and preschoolers already fair-sharing sets and building equal groups, and how adults can support that with grouping talk. <https://prek-math-te.stanford.edu/operations/beginning-multiplication-and-division>
- **Cheeseman, J., Downton, A., Ferguson, S., & Roche, A. — "Meeting multiplicative thinking through thought-provoking tasks"** — *Mathematics Education Research Journal, 35*(4), 789–820. On building multiplicative thinking from equal-group and sharing tasks rather than rote procedures. <https://doi.org/10.1007/s13394-022-00413-1>
- **Jacob, L., & Mulligan, J. (2014) — "Using Arrays to Build Towards Multiplicative Thinking in the Early Years"** — *Australian Primary Mathematics Classroom, 19*(1) (ERIC EJ1093251). On early fair-share/equal-group foundations and how arrays later structure multiplicative thinking. <https://files.eric.ed.gov/fulltext/EJ1093251.pdf>

**Evaluated, not bundled**
- **canvas-confetti** (MIT) — a great lightweight confetti library; replaced here by a small DOM confetti layer so the game stays dependency-free and works offline from `file://`.
- **OpenMoji** (CC BY-SA 4.0) — charming open emoji artwork that was considered for fruit and cookies; replaced by original inline SVG fruit, cookies, bees, and flowers so the art style stays consistent and no attribution requirements are triggered at runtime.

---

## Audio & accessibility

**Sound and narration**
- **Narration** plays bundled voice clips — one short MP3 per spoken line, generated with the natural-sounding Kokoro voice `af_heart` at a gentle pace for young listeners. Because the clips ship with the app, the voice sounds the same (and never robotic) on every phone, tablet, computer, and browser, and works offline. If a line ever has no clip (for example after editing the text), the app quietly falls back to the device's built-in Web Speech voice.
- **Sound effects** are synthesized on the fly with the Web Audio API: mallet-like notes rising up the scale as fruit lands, a small run of notes when the die rolls, a soft descending two-note "not fair yet" motif (never a buzzer), and a bright chime phrase for making ten or sharing fairly.
- The **speaker button** in the top bar turns sound and narration off/on and remembers the choice.
- Voice clips also drive pacing: **Count with me** highlights each fruit as its number is spoken and moves on when the word ends. On iOS, Chrome, and Safari, the first tap on the page unlocks audio and clip playback (and primes the device-voice fallback). If audio is blocked or a clip is missing, the game stays fully playable with visuals and sound effects, and Count with me keeps a calm counting rhythm.
- Visible on-screen text mirrors every spoken prompt, so the game also works with sound off.

**Motor and visual access**
- Big tap targets (fruit, cookies, die, roll button, plates) and generous spacing; tap alternatives exist for every drag action.
- Full keyboard play: `Tab` reaches all controls, `Enter`/`Space` activates them (tray fruit and cookies work with keyboard activation), `Escape` closes the goals and grown-ups dialogs (not celebrations, so a sticker can't be dismissed by accident), and focus is trapped inside open dialogs and returned to the opener on close.
- A **Skip to play** link jumps past the decorative background; prompts are announced via `role="status"` / `aria-live="polite"`; plates, ten-frame cells, and cookies carry labels.
- **Reduced motion**: with the OS's "reduce motion" setting on, background loops, confetti, and FLIP flight animations are calmed or skipped.
- Semantic landmarks (`header`, `main`), headings on each screen, and visible focus rings.

---

## Privacy & data

- **No tracking, no third-party requests.** Fonts, styles, scripts, art, icons, and voice clips are all same-origin files. Nothing is sent anywhere, and there are no analytics, cookies, or third-party embeds. After the first visit, the service worker serves the files locally from the device cache.
- **Only local storage** is used, under the key `picnic-math-v1`, holding: sound on/off, today's goals and their date, total rounds played (a counter, never shown as a score), and which Share Fair round is next. The service worker cache (`picnic-math-v1`) holds only the app's own files.
- To reset everything, open the browser console and run `localStorage.removeItem('picnic-math-v1')`, or clear site data for the page.

---

## File map

```text
picnic-math/
├── index.html              App shell: top bar, SVG icon sprite, sunny meadow world, script/style order
├── manifest.webmanifest    PWA manifest: name, sun icons, standalone display, start URL
├── sw.js                   Service worker: precaches the app shell, serves offline, refreshes quietly
├── README.md               This file
├── assets/
│   ├── favicon.svg         Smiling sun favicon
│   ├── voice/              Bundled narration: 129 short MP3s (one per spoken line)
│   ├── icons/
│   │   ├── icon-32.png             Browser tab icon
│   │   ├── icon-192.png / icon-512.png   Home-screen / install icons
│   │   ├── icon-maskable-512.png   Full-bleed icon for Android adaptive masks
│   │   └── apple-touch-icon.png    iOS home-screen icon
│   └── fonts/
│       ├── fraunces-latin.woff2    Display face (headings, numbers)
│       ├── nunito-latin.woff2      Rounded body/UI face
│       ├── OFL-Fraunces.txt        SIL Open Font License 1.1
│       └── OFL-Nunito.txt          SIL Open Font License 1.1
├── css/
│   ├── base.css            Design tokens, fonts, meadow/sun/clouds/hills, top bar, shared buttons, safe areas, focus + skip link
│   ├── home.css            Home hero, Make 10 / Share Fair cards, goals card
│   ├── game.css            Game panel shell, prompt bubble, Make 10 (die, ten-frame, tray, equation)
│   ├── share.css           Share Fair plates, cookies, tray, slot layouts
│   └── overlays.css        Goals sheet, grown-ups guide, celebrations, confetti/seal animations, responsive rules
└── js/
    ├── art.js              Original SVG builders (fruit, cookie, basket, die pips, icons), number words, reduced-motion helper
    ├── voice-map.js        Generated lookup: spoken line -> MP3 in assets/voice/ (written by tools/voice_gen.py)
    ├── audio.js            Web Audio synth effects + narration player (bundled clips first, device-voice fallback)
    ├── core.js             State + localStorage, goals, home/navigation, pointer drag engine, FLIP helper, confetti, dialogs + focus trap
    ├── modals.js           Goals sticker-sheet dialog and grown-ups guide dialog
    ├── add.js              Make 10 game logic, narration, Count with me, celebration
    ├── share.js            Share Fair game logic, dealing/dragging, uneven + tidy flow, equal-groups celebration
    └── boot.js             Starts the app on DOM ready and registers the service worker (HTTPS/localhost only)
└── tools/
    └── voice_gen.py        Build-time script that renders the narration MP3s and js/voice-map.js (not loaded by the app)
```

**Small customization pointers**
- Share Fair sequence and class sizes: `SHARE_ROUNDS` at the top of `js/core.js`.
- Daily goals and labels: `GOALS` in `js/core.js`.
- Die range (currently 1–3): `max` in `startRoll()` in `js/add.js`.
- Voice rate/pitch: the `rate` and `pitch` options in `js/audio.js`.
- If you add or remove any app file or voice clip, update the `SHELL` list in `sw.js` and bump `CACHE` (e.g. `picnic-math-v3`) so installed copies refresh.
- If you change any spoken line (in `js/add.js`, `js/share.js`, `js/core.js`, or the sound toggle in `js/audio.js`), add the new sentence to `tools/voice_gen.py`, re-run it (instructions are at the top of that file), then update `SHELL`/`CACHE` in `sw.js`. Any line you forget keeps working through the device-voice fallback.

---

## Credits & licenses

- **Design, writing, code, and inline SVG artwork** — made for this project.
- **Narration voice** — generated at build time with **Kokoro-82M** (© hexgrad, Apache License 2.0, <https://huggingface.co/hexgrad/Kokoro-82M>) via **kokoro-onnx** (MIT, <https://github.com/thewh1teagle/kokoro-onnx>), using the `af_heart` voice. The rendered MP3 clips in `assets/voice/` are bundled with the app; the model itself is not included and no speech synthesis runs in the browser during normal play.
- **Fraunces** — Copyright 2018 The Fraunces Project Authors (<https://github.com/undercasetype/Fraunces>), licensed under the SIL Open Font License 1.1. Full license: `assets/fonts/OFL-Fraunces.txt`.
- **Nunito** — Copyright 2014 The Nunito Project Authors (<https://github.com/googlefonts/nunito>), licensed under the SIL Open Font License 1.1. Full license: `assets/fonts/OFL-Nunito.txt`.
- **Icons, favicon, fruit, cookies, bee, sun, clouds, hills, daisies** — original inline SVG in `index.html`, `assets/favicon.svg`, and `js/art.js`; no third-party icon sets are bundled.
- Research articles and tools listed under [Research & inspiration](#research--inspiration) remain the property of their authors and are linked, not included.

---

## Testing notes

Checked with automated browser runs (Playwright) plus visual review of screenshots:

- **Play flow** (headless Chrome): ~110 checks covering a full Make 10 round, Count with me, reset/replay, drag and tap in Share Fair, uneven → Tidy up, the 2- and 4-plate rounds (including 12-cookie rounds), all three goal stickers earning and persisting across reload, daily reset behavior, sound toggle, goals and grown-ups dialogs, Escape/backdrop close, and focus trapping.
- **Voice pack**: every possible narration line (all 129: roll and equation prompts, fruit names, counting 1–10, celebrations with each sticker message, fair-share explanations, round intros) is present in the lookup map and every file loads as audio; Make 10, Count with me, Share Fair, celebrations, and the sound toggle play the recorded clips (Count with me in order, none falling back to device speech), an unknown line falls back gracefully, and the clips also play offline — 14 checks.
- **Touch** (phone profile with real touch events): tapping and finger-dragging fruit, cookies, and plate-to-plate moves, no page scroll during a drag, finishing a Share Fair round by tap, and "Share again" by tap — 16 checks.
- **PWA / offline**: manifest and all icons load, the service worker installs and controls the page, all 23 app files and all 129 voice clips are precached, a reload succeeds with the network switched off (fonts and a voice clip still play), and both games are playable offline — 13 checks locally and 14 checks against the live Vercel URL (which also confirms the voice clip plays and Make 10 works in airplane mode).
- **`file://` mode**: opening `index.html` straight from disk still loads all 129 voice clips and plays them.
- **Cross-browser**: the home screen, a Make 10 round with mouse drag, Share Fair (drag, auto-deal, celebration, next round), dialogs, and PWA/offline reload also pass in Firefox. Safari/WebKit could not be launched on this Linux test machine; iOS-specific behavior is handled in code and noted above (speech unlocked on first tap, `-webkit-` audio/backdrop prefixes, safe-area insets, `100vh` fallbacks ahead of `100dvh`, guarded pointer capture).
- **Layouts**: visual review at 320×568, 360×740, 390×844, 768×1024, 844×390 (phone landscape), 1024×768, 1280×640, 1366×768, 1280×720, and 1920×1080 — no horizontal overflow or clipped controls, zero console or page errors.

If you change something and want to spot-check: open the app, play one Make 10 round, one Share Fair round, close and reload, and confirm the Goals count and sticker sheet still match. On the hosted copy, also reload once with airplane mode on.
