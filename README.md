# Picnic Math

**Count it. Add it. Share it.**

A calm, audio-first counting and fair-sharing playground for ages ~4–6 — built for a five-year-old who is just meeting addition and isn't ready for multiplication drills yet. Two hands-on games, three daily stickers, lots of gentle animation, no reading required to play.

Everything is local: plain HTML, CSS, and JavaScript, original inline SVG art, bundled open-license fonts, synthesized sound effects, and your device's built-in voice. No frameworks, no build step, no network calls, no accounts, no tracking.

---

## Run it

**Option A — just open it**

Double-click `index.html`. It runs straight from the file system in Chrome, Edge, Firefox, and Safari.

**Option B — tiny local server (best for tablets on your Wi-Fi)**

```bash
cd picnic-math
python3 -m http.server 8765
```

Then open <http://localhost:8765> on the computer, or `http://<computer-ip>:8765` on a tablet/phone on the same network.

**On a tablet**

- Turn the volume up and tap the screen once — browsers only allow sound and speech after a tap.
- "Add to Home Screen" in the browser menu gives it a full-screen, app-like launch with the sun favicon.
- Landscape or portrait both work; portrait tablet is the sweet spot.

**Needs:** a modern browser with JavaScript on. Sound is best in Chrome, Edge, and Safari (speech voices vary by device — see [Audio & accessibility](#audio--accessibility)).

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
- **Narration** uses the browser's built-in Web Speech API (no recorded voices, no downloads). It prefers a friendly English voice when the device offers one and speaks at a slightly slower rate for young listeners.
- **Sound effects** are synthesized on the fly with the Web Audio API: mallet-like notes rising up the scale as fruit lands, a small run of notes when the die rolls, a soft descending two-note "not fair yet" motif (never a buzzer), and a bright chime phrase for making ten or sharing fairly.
- The **speaker button** in the top bar turns sound and narration off/on and remembers the choice.
- Speech is **best-effort**: some browsers (and some Linux/Chromebook setups) have no installed voices. The game is fully playable with visuals and sound effects alone, and Count with me keeps a calm counting rhythm even when speech is unavailable. On iOS or Chrome, the first tap on the page unlocks audio.
- Visible on-screen text mirrors every spoken prompt, so the game also works with sound off.

**Motor and visual access**
- Big tap targets (fruit, cookies, die, roll button, plates) and generous spacing; tap alternatives exist for every drag action.
- Full keyboard play: `Tab` reaches all controls, `Enter`/`Space` activates them (tray fruit and cookies work with keyboard activation), `Escape` closes the goals and grown-ups dialogs (not celebrations, so a sticker can't be dismissed by accident), and focus is trapped inside open dialogs and returned to the opener on close.
- A **Skip to play** link jumps past the decorative background; prompts are announced via `role="status"` / `aria-live="polite"`; plates, ten-frame cells, and cookies carry labels.
- **Reduced motion**: with the OS's "reduce motion" setting on, background loops, confetti, and FLIP flight animations are calmed or skipped.
- Semantic landmarks (`header`, `main`), headings on each screen, and visible focus rings.

---

## Privacy & data

- **No network requests at runtime.** Fonts, styles, scripts, art, and favicon are all local files. Nothing is sent anywhere, and there are no analytics, cookies, or third-party embeds.
- **Only local storage** is used, under the key `picnic-math-v1`, holding: sound on/off, today's goals and their date, total rounds played (a counter, never shown as a score), and which Share Fair round is next.
- To reset everything, open the browser console and run `localStorage.removeItem('picnic-math-v1')`, or clear site data for the page.

---

## File map

```text
picnic-math/
├── index.html              App shell: top bar, SVG icon sprite, sunny meadow world, script/style order
├── README.md               This file
├── assets/
│   ├── favicon.svg         Smiling sun app icon
│   └── fonts/
│       ├── fraunces-latin.woff2    Display face (headings, numbers)
│       ├── nunito-latin.woff2      Rounded body/UI face
│       ├── OFL-Fraunces.txt        SIL Open Font License 1.1
│       └── OFL-Nunito.txt          SIL Open Font License 1.1
├── css/
│   ├── base.css            Design tokens, fonts, meadow/sun/clouds/hills, top bar, shared buttons, focus + skip link
│   ├── home.css            Home hero, Make 10 / Share Fair cards, goals card
│   ├── game.css            Game panel shell, prompt bubble, Make 10 (die, ten-frame, tray, equation)
│   ├── share.css           Share Fair plates, cookies, tray, slot layouts
│   └── overlays.css        Goals sheet, grown-ups guide, celebrations, confetti/seal animations, responsive rules
└── js/
    ├── art.js              Original SVG builders (fruit, cookie, basket, die pips, icons), number words, reduced-motion helper
    ├── audio.js            Web Audio synth effects + Web Speech narration queue (speak / speakAsync)
    ├── core.js             State + localStorage, goals, home/navigation, pointer drag engine, FLIP helper, confetti, dialogs + focus trap
    ├── modals.js           Goals sticker-sheet dialog and grown-ups guide dialog
    ├── add.js              Make 10 game logic, narration, Count with me, celebration
    ├── share.js            Share Fair game logic, dealing/dragging, uneven + tidy flow, equal-groups celebration
    └── boot.js             Starts the app on DOM ready
```

**Small customization pointers**
- Share Fair sequence and class sizes: `SHARE_ROUNDS` at the top of `js/core.js`.
- Daily goals and labels: `GOALS` in `js/core.js`.
- Die range (currently 1–3): `max` in `startRoll()` in `js/add.js`.
- Voice rate/pitch: the `rate` and `pitch` options in `js/audio.js`.

---

## Credits & licenses

- **Design, writing, code, and inline SVG artwork** — made for this project.
- **Fraunces** — Copyright 2018 The Fraunces Project Authors (<https://github.com/undercasetype/Fraunces>), licensed under the SIL Open Font License 1.1. Full license: `assets/fonts/OFL-Fraunces.txt`.
- **Nunito** — Copyright 2014 The Nunito Project Authors (<https://github.com/googlefonts/nunito>), licensed under the SIL Open Font License 1.1. Full license: `assets/fonts/OFL-Nunito.txt`.
- **Icons, favicon, fruit, cookies, bee, sun, clouds, hills, daisies** — original inline SVG in `index.html`, `assets/favicon.svg`, and `js/art.js`; no third-party icon sets are bundled.
- Research articles and tools listed under [Research & inspiration](#research--inspiration) remain the property of their authors and are linked, not included.

---

## Testing notes

The play flow was exercised in headless Chrome (Playwright) at desktop, tablet, and phone sizes, covering: a full Make 10 round, Count with me, reset/replay, drag and tap in Share Fair, uneven → Tidy up, the 2- and 4-plate rounds (including 12-cookie rounds), all three goal stickers earning and persisting across reload, daily reset behavior, sound toggle, goals and grown-ups dialogs, Escape/backdrop close, and focus trapping — with zero console or page errors. Layouts were visually reviewed at 1366×768, 1280×720, 1024×768, 768×1024, and 390×844.

If you change something and want to spot-check: open the app, play one Make 10 round, one Share Fair round, close and reload, and confirm the Goals count and sticker sheet still match.
