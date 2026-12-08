# Fore! app prototype

Clickable prototype of the Fore! golf app. A static site: Vercel serves `dist/` with no build step.

**The site root (foreapp.vercel.app) is now v2, below.** The earlier swing-review prototype described in this section moved to foreapp.vercel.app/v1.

- `src/` holds the page and JS, in the order they are joined (`1.html`, then `2.js` to `12.js`). `10.js` is swing review v2: synced voice-over analysis, optional coach demo, per-review pricing. `12.js` adds the two ways in (analyse now, or share), the full-screen analyser with zoom and frame jogging, and full-screen compare.
- `host/` holds what only the hosted iPhone version needs: head tags, full-screen styles, update check, icons, manifest.
- `./build.sh` rebuilds `dist/v1/` and then the v2 root. Commit `dist/` too, because Vercel does not build it.

The previous Figma Make prototype is in git history at commit f448458.

## v2: coach + golfer prototype (the site root)

foreapp.vercel.app is the redesign prototype with both sides of the app: Chiragh (coach) and Savdeep (his student) share one set of data. Old `/v2` links redirect to the root.

- Full screen on a phone (add it to the home screen to use it like an installed app); a framed phone on desktop.
- The floating button swaps between coach and golfer in one tap (drag it out of the way if it covers something). Its ⋯ opens the demo menu: guided flows, reset, tap targets.
- Notifications meant for the other person appear on your screen; tap one to switch to them.
- Rounds & strokes gained (golfer side, from Home; coach sees it on the student page): shot-by-shot entry told as a story (score and putts, then each shot's lie and yards, then putt lengths; "Say it" fills a hole by voice, simulated), exact strokes gained per shot against tour, scratch, 10 or 20 handicap baselines, a round report, a strokes gained page per part of the game, and score-only rounds with an estimate. Ported from the v1 prototype; sources in `v2/src/rounds.js`.
- Range bays (golfer side, from Home): Zen Golf Range & Academy, Sector 59, at the prices on Zen's counter boards (effective 1 May 2026, same as the Zen-Prototype repo): range sessions and Day Pass with Zen Card or standard rates, resident and senior coach lessons (single and group), lesson packs, the Beginners' Golf Programme, Regular and VIP memberships with family discounts, and event enquiries. Booking pass with QR, move and cancel. Sources in `v2/src/ranges.js`.
- On desktop: `S` switches, `M` opens the menu, `Esc` goes back. `?as=golfer` opens straight into the golfer's side.
- `/both.html` shows both phones side by side with the flow guide.

Sources are in `v2/src/`; `python3 v2/build.py` rebuilds `dist/index.html`, `dist/both.html`, `dist/manifest.json` and `dist/img/` (commit them too). `dist/fore-redesign-v5.html` and its `sw.js` are untouched.
