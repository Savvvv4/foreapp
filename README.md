# Fore! app prototype

Clickable prototype of the Fore! golf app. A static site: Vercel serves `dist/` with no build step.

- `src/` holds the page and JS, in the order they are joined (`1.html`, then `2.js` to `12.js`). `10.js` is swing review v2: synced voice-over analysis, optional coach demo, per-review pricing. `12.js` adds the two ways in (analyse now, or share), the full-screen analyser with zoom and frame jogging, and full-screen compare.
- `host/` holds what only the hosted iPhone version needs: head tags, full-screen styles, update check, icons, manifest.
- `./build.sh` rebuilds `dist/`. Commit `dist/` too, because Vercel does not build it.

The previous Figma Make prototype is in git history at commit f448458.

## v2: coach + golfer prototype (`/v2`)

foreapp.vercel.app/v2 is the redesign prototype with both sides of the app: Chiragh (coach) and Savdeep (his student) share one set of data.

- Full screen on a phone (add it to the home screen to use it like an installed app); a framed phone on desktop.
- The floating button swaps between coach and golfer in one tap (drag it out of the way if it covers something). Its ⋯ opens the demo menu: guided flows, reset, tap targets.
- Notifications meant for the other person appear on your screen; tap one to switch to them.
- On desktop: `S` switches, `M` opens the menu, `Esc` goes back. `?as=golfer` opens straight into the golfer's side.
- `/v2/both.html` shows both phones side by side with the flow guide.

Sources are in `v2/src/`; `python3 v2/build.py` rebuilds `dist/v2/` (commit it too).
