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
- Strokes gained insights (`v2/src/insights.js`), built for competitive juniors, elite amateurs and pros. Benchmarks: Tour pro, +4, scratch, 5, 10; the default is the next level up from how the golfer actually plays.
  - Three levels of entry detail: Score only (estimate), Shot by shot (exact strokes gained), Tour detail (adds the club for every full shot and how each putt missed).
  - One View control (a single line at the top of each analysis page) opens a sheet with which rounds, the benchmark and the level of detail.
  - Three levels of analysis, one switch on the round report and Your game: Essentials (the leak and one thing to practise), Full, Tour (the numbers with approximate tour averages, approach by distance and lie, putting by length against tour make rates, strokes gained by club, miss patterns, every shot of a round).
  - Round report: a reveal right after saving, the worm (strokes gained hole by hole; tap a hole for its story), the bridge (benchmark average → your score), share card.
  - Your game: Handicap DNA, Leak map (lie × distance), Under pressure, Course DNA and a game plan the coach can add to, findings labelled Early sign / Likely / Clear pattern, the Sunday digest and "Your 2026 in golf".
  - Tournament golf: every round has a type (practice, casual, qualifier, tournament) with event, round number and wind, set when adding the round or later in Round details. (Field-adjusted strokes gained is switched off for now.) An All / Competitive / Practice filter applies to all the analysis. Under pressure compares competitive and practice rounds, the first tee, the closing three holes, final rounds, bouncing back, protecting a good round and short putts. The player profile is a shareable page of verified competitive results (the playing marker confirms the scorecard from a WhatsApp link), strokes gained against tour, the numbers and form, with privacy toggles.
  - Coach: the same pages from the student, a note on the course game plan, and a one-page monthly report sent into chat.
  - Sample data: Savdeep is now a competitive amateur (+1) with 16 simulated rounds, Aug–Nov 2026, including four events with markers (about 72 average); putting improves after Chiragh's 21 Nov putting lesson, and approach is the leak.
- Performance tab (golfer; `v2/src/perf.js`), in place of Swings. Three sections: **Strokes gained · Practice · Swings** (Overview and Your focus removed 20 Dec 2026). Everything is at most two taps from the tab:
  - **Strokes gained (v5, 20 Dec 2026):**
    - **Filters at the top:** round type, dates and benchmark, in one sheet. They apply to the tab and every page it opens.
    - **Five cards:** Scoring, Off the tee, Approach, Greenside and Putting. Each shows strokes gained a round against the benchmark, the core numbers and a button into its stats.
    - **Rounds:** scoring average, best round, last 5 against the 5 before, scoring average by month, and All rounds.
    - **Under pressure:** built from the holes of every round, so it never waits on practice rounds. First hole, closing three holes, par or better after a bogey, bogey runs. Its page adds holes 1–3, the first tee shot, final rounds of events, bogey after a birdie, a good front nine, short putts on 16–18, and events against practice once there are 5 of each.
    - **Clubs:** clubs logged, the best and the costliest club, and Club stats.
    - **Scoring stats page:** par 3 / 4 / 5, how holes end, front and back nine, event rounds by round number, consistency.
  - **Shot review system (22 Dec 2026, spec: claude/fore-shot-review-system.md):**
    - **Yardages:** My golf › Yardages.
    - **Add a round has three modes:** Scorecard (score, putts, fairways, greens), Strokes gained (every shot), Advanced (adds clubs, putt misses, pin, wind and intent). They replace the separate switches. The date, round type and event are asked when the round is saved. Wind is per hole only (Advanced): direction or Calm, then Light or Strong, carried over.
    - **Entry:** club wheel predicted from yardages and wind; distance chips plus a fine wheel; pin and wind once a hole; Green / Layup / Recovery; flag any shot.
    - **After saving:** What happened? review of up to 5 shots by Decision, Swing, Luck or Mental.
    - **Analysis:** round debrief; Why shots were lost on the tab; Clubs against your yardages.
  - **Putting, saving par and links (27 Dec 2026, `v2/src/putt.js`):**
    - **Logging a missed putt (Advanced):** tap where it finished (past on the left, past on the right, or short), then how far it left. Short, or 2 ft or more past, is speed. Within a foot past is line, and one tap says start line, read or luck. From 20 ft, finishing within 10% of the length is a good putt.
    - **Entry v7 (28 Dec 2026, `v2/src/entry5.js`; replaces v4 to v6 and the 18-hole card):** every hole opens on score and putts, then one shot at a time. Score minus putts says how many shots to ask for (`e5Rem`), so the shot that found the green skips the lie, a penalty is only offered when there's a stroke to spare, the last putt is never entered, and the next hole opens by itself. Hole, par, yards and arrows sit in the header, and tapping the hole opens the card (jump to a hole, finish early, discard); score buttons are coloured against par (`e5Vc`); a par 3's yards are set on a 5 yd ruler that opens on the card's number; this hole's score sits above its shots. The golfer picks the lie, in a row above the picture; the picture gives distance and direction, read out above it ("75 yd to the pin", tap to type) (tee shots: the strip suggests a lie until one is picked). At the green: the pin once a hole, then the ball around the pin, no green edge drawn. Missed putts: drop the ball around the hole, which gives pace and side (`puttPace`). Misses offer a cause, never required, saved in `round.rev.s`. Changing the score afterwards asks where the extra stroke went (penalty or a shot) or which comes out. Unfinished rounds from older versions carry over (`e5Fix`, `e5Norm`).
    - **Landing panels in two moments (28 Dec 2026, `e5Land`):** placing first (the question, the lie row, the picture with a resting ball that asks to be dragged), then answering (the result as the headline, a cause if it missed, the process question). The switch happens when the ball is let go, with folds (`.e5-fd`) so nothing moves under the finger. A missed approach dims the picture until the lie is picked. Tap the lie or distance in the headline to change it. Shot, club and Penalty sit in one quiet line above; the pin is changed from Other; logged shots shrink to one line each while there's something to answer.
    - **Process check (28 Dec 2026, `v2/src/process.js`):** every shot except tap-ins (`TAP_FT`, 2 ft) answers "Stuck to your process?" with the button that moves on; No asks what slipped (Rushed, Doubted it, Distracted, Nerves; can be skipped). Holed putts over 2 ft, chip-ins and lost balls ask it on their own panel. Stored on the shot as `pr` and `prw`. Mental is no longer a chip under "Why?": a slip on a shot that missed is saved as its Mental cause unless another cause was picked. Read on the round report (Process card) and Under pressure (when it holds). Holes logged before this aren't asked (`lg`). Sample rounds carry made-up answers (`procSample`).
    - **Break and slope (28 Dec 2026):** every putt over 2 ft, holed or missed, asks "How did it break?" on its own step before anything else about that putt: a 3 × 3 (left to right, straight, right to left by uphill, flat, downhill), one tap, then it moves on; Don't know skips. After a putt that ran past, the likely answer for the return putt is outlined (`brHint`). Stored as `br` and `sl`. The putt picture draws the curve; misses read as low or high side (`brSide`). Putting page: Break and Slope cards (`brkCards`). Sample rounds carry made-up answers (`brkSample`).
    - **Unfinished round:** "Finish your round" and "Add a new round" both show; Add a round says a new one replaces the unfinished one. Ids carry on after a reload (`idFix`), so a new round never shares an id with an older one.
    - **Putting page:** a one-sentence diagnosis by length, good putts, same miss or scattered, holing putts (3–20 ft), long putts, stress left behind, why you three-putt, finding the pace.
    - **Approach:** what you leave, and by lie. **Greenside and round report:** saving par. **Scoring:** what causes big scores.
    - **What goes together:** links across the filtered rounds, with the ones checked and not found.
  - **Courses anywhere and the day's yardages (28 Dec 2026, `v2/src/courses.js`):** Add a round searches courses by name, town or country (an invented sample of places; production uses a licensed feed behind our own server), then asks which tees. 9 and 27-hole courses, metric cards and courses with no scorecard work. While logging, Yards is tappable, and par 3s have a −/+ for the yardage played. The club is named on the button that confirms each shot, so every club counts in Club vs yardages. The round keeps its own copy of the card (`r.play`); `pos[0].ts='set'` marks a tee yardage the golfer set. Tees can be fixed later from the round report, and strokes gained follows.
  - **One round, in full (28 Dec 2026, `v2/src/round1.js`):** "Every part of this round" on the round report opens Scoring, Off the tee, Approach, Greenside, Putting and Clubs for that round only. Counts ("3 of 5"), not percentages, next to the golfer's usual (all their other rounds logged the same way, once there are three). Strokes gained by hole, and every shot in that part. This round / All rounds switches scope. Scorecard rounds get Scoring only. The date filter has "One round…". Findings that need many rounds stay on the all-rounds pages.
  - **Practice:** up next, three tiles (Drills · Routines · Progress), For your focus (with this week's count), this week, recent.
  - **Swings:** analyse, get a review, from your coach, your swings.
  - The + button adds a round, starts practice, or analyses or sends a swing.
  - Anything that used to open Your game, Practice or Swings now lands on the matching section. Their sub-pages open on top.
  - Home shows one Performance card in place of the separate cards.
- Practice (`v2/src/practice.js`; golfer: Home card, Your game, each strokes gained page, avatar › My golf; coach: the student's game → their practice). One screen with four tabs:
  - **Today:** one thing to do now, chosen in this order: the coach's drill, today's routine, or the biggest gain from your rounds, each with its reason. Below it: recommended drills ("approach from 100–150 yd costs you 1.3 shots a round"), this week as day dots, and recent scores.
  - **Drills:** search and filters, saved drills first, then by part of the game. There are 15 drills, five of them pressure drills.
  - **Routines:** start any routine with one tap, or make a new one.
  - **Progress:** each drill matched to the same shots in your rounds, with bars for practice, rounds and tournaments and a plain status ("Better in practice than on the course"). Below that, where your practice time goes compared with where you lose shots.
  - Scoring is one tap a ball with three trays: make or miss, zones with points, and left / fairway / right. Undo sits in the corner and the drill ends itself after the last ball.
  - Scores are compared only with your own average and best. There are no handicap levels or targets.
- Range bays (golfer side, from Home): Zen Golf Range & Academy, Sector 59, at the prices on Zen's counter boards (effective 1 May 2026, same as the Zen-Prototype repo): range sessions and Day Pass with Zen Card or standard rates, resident and senior coach lessons (single and group), lesson packs, the Beginners' Golf Programme, Regular and VIP memberships with family discounts, and event enquiries. Booking pass with QR, move and cancel. Sources in `v2/src/ranges.js`.
- On desktop: `S` switches, `M` opens the menu, `Esc` goes back. `?as=golfer` opens straight into the golfer's side.
- `/both.html` shows both phones side by side with the flow guide.

Sources are in `v2/src/`; `python3 v2/build.py` rebuilds `dist/index.html`, `dist/both.html`, `dist/manifest.json` and `dist/img/` (commit them too). `dist/fore-redesign-v5.html` and its `sw.js` are untouched.
