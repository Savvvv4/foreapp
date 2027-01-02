# The Fore! drill template

Every drill is one data object with four parts: **setup, scoring, analysis, comparison**. Fore!'s drills, a coach's and a golfer's all use it. No drill has code of its own, so a new drill needs no release.

The template says *what kind* of distance or circle to use. The app fills in the numbers for each golfer. One "holing putts" drill gives a tour player 3 to 9 ft and a beginner 2 to 5 ft.

## Example

```json
{
  "id": "DR116",
  "area": "putt",
  "name": "Par-save ladder",
  "why": "Hole the ones that keep a round going.",
  "steps": ["{balls} putts each from {list} ft.", "Full routine every time."],
  "pressure": false,
  "setup":    { "from": "golfer", "range": "hole", "count": 4, "order": "block", "balls": 4 },
  "score":    { "type": "make", "labels": ["Holed", "Missed"] },
  "analysis": { "split": "station", "min": 10 },
  "compare":  { "course": "holed", "target": { "pct": 80 }, "level": true },
  "suits":    { "max": 20 },
  "media":    [{ "type": "illustration", "scene": "clock" }]
}
```

## About the drill

| Field | Meaning |
|---|---|
| `area` | `putt`, `arg` (greenside), `app` (approach) or `ott` (off the tee) |
| `name`, `why`, `steps` | Words the golfer sees. Up to three steps. Can contain tokens (below) |
| `title` | Optional. Name in the coach's library when `name` contains tokens |
| `pressure` | Marked as pressure and counted apart from ordinary practice |
| `suits` | Optional handicap limits, `min` and `max` |
| `media` | Pictures (see below) |
| `club`, `lies` | Optional. `lies` (F, R, S) lets greenside losses find the drill |

**Tokens:** `{list}` distances, `{span}` first to last, `{lo}` `{hi}`, `{balls}` at each station, `{n}` in all, `{c}` circle, `{2c}` double circle, `{width}` fairway width, `{lies}` the mix of lies, `{full}` a full-shot distance, `{event}` their next event or usual course.

## 1. Setup

| Field | Options |
|---|---|
| `from` | `golfer` their own range · `fixed` same for everyone · `named` lies, shapes, heights · `lies` fairway, rough and sand in the mix they face |
| `range` (golfer) | Putting: `hole`, `hole7`, `between`, `lag`. Greenside: `chip`. Approach: `wedge`, `mid`, `long`, `far`, `any` |
| `values` (fixed, named) | Distances (ft for putts, yd otherwise) or names |
| `count` | How many distances to spread across the range. Leave out for all |
| `order` | `block` one station after another · `random` the app calls each one |
| `balls` | At each station. In all, for `random` and `lies` |

## 2. Scoring

| `type` | Golfer taps | Score | Success means |
|---|---|---|---|
| `make` | Two buttons, named in `labels` | Number made | First button |
| `zones` | Where it finished | Points added up | Zones marked `ok` |
| `direction` | Left, fairway, right | Fairways | Fairway |
| `streak` | Two buttons | Longest run | First button |

A zone is `{ "l": "Inside {c} ft", "p": 2, "ok": true }`: label, points, counts as a success. List them from most points to least.

`circle` is `{ "golfer": "lag" | "chip" | "sand" | "wedge" | "app" }` or `{ "ft": 3 }`.

**Score and success are different.** Score is what the golfer plays for. Success rate is what gets compared, because it means the same thing at any length of drill.

## 3. Analysis

Worked out the same way for every drill:

- **Best, average, last.** Average is the last five goes.
- **By station,** over the last ten goes. A station with fewer than `min` balls is marked early.
- **Weak spot.** A station at least 10 points below the overall rate, once it has `min` balls.
- **Trend.** The latest goes against the same number before them, up to five each, from six goes.
- **Side missed,** for `direction`.

`split: "none"` turns the station view off.

## 4. Comparison

| With | Field | How |
|---|---|---|
| Themselves | always on | Only goes at the same distances, order, scoring and ball count |
| The course | `course` | The same shot in their rounds (below) |
| A target | `target` | `{ "pct": 80 }` of full marks, or `"average"` to beat their own |
| A level | `level` | What the benchmark they compare with would hole. Made putts only; an estimate |
| Other students | coach only | Success rate, not score, when each plays their own distances |

`course` options:

- **Putting:** `holed`, `lag`
- **Greenside:** `updown`, `chip`, `sand`
- **Approach:** `green`, `close`
- **Off the tee:** `fairway`

Pick one only when success means the same in both places. Shot shaping has no match, so it has none. Practice and course are called different at a gap of 10 points or more, once there are 20 practice balls and 15 course shots.

`group` lets several drills share one course comparison. Drills made in the app each get their own.

## Pictures

`media` is a list. Illustrations come first; photos use the same list later, so no drill has to change.

```json
"media": [
  { "type": "illustration", "scene": "gate" },
  { "type": "photo", "src": "https://…/gate.jpg", "alt": "Two tees just wider than the ball", "step": 1 }
]
```

- `step`: leave out for the main picture, or 1 to 3 to sit beside that step.
- **Illustrations** draw themselves from the golfer's numbers, so the picture always matches the words. With no `media`, the app picks a scene that fits.
- **Photos** replace the illustration in the same spot. If a photo can't load, the illustration shows instead. Each needs `alt`, a short description for golfers who can't see it.

| Part of the game | Scenes |
|---|---|
| Putting | `clock`, `gate`, `lag`, `break` |
| Greenside | `green`, `sand` |
| Approach | `range`, `heights` |
| Off the tee | `fairway`, `shape` |

To add a scene, add one entry to `SCENE` in `pictures.js`. It appears in the builder by itself.

## What is saved each time

```json
{ "id": "PS140", "d": "DR116", "rev": 1, "key": "…", "date": "2026-11-28",
  "reps": [1, 1, 0, 1], "seed": 4821, "score": 3, "max": 4, "ok": 3 }
```

- `reps` keeps every ball, so new analysis can run on old sessions.
- `seed` rebuilds the order of a random drill.
- `key` decides which sessions are comparable. If a golfer's distances move, or the drill is edited, a new record starts.
- `score`, `max` and `ok` are stored, so an edit never rewrites someone's history. `rev` is the version they played.

## Who can make and see drills

| Made by | Seen by |
|---|---|
| Fore! | Everyone it suits |
| Coach, `share: "all"` | All their students it suits |
| Coach, `share: "sent"` | Only students they send it to |
| Golfer | Themselves and their coach |

A coach's drill is suggested ahead of Fore!'s when both cover the golfer's biggest loss. Removing a drill takes it out of libraries and routines; saved scores stay.

## Checks before saving

- A name that isn't already used, and at least one step.
- 3 to 60 balls, up to eight fixed distances, each within a sensible range.
- Random order needs two or more distances or shots.
- Zones run from most points to least, with at least one success and one not.
- Every token can be filled in.
- Pictures fit the part of the game, and photos have a description.

The main app should run these on the server too, and escape all coach-written text.

## Still to decide for the main app

- Whether coaches can share drills with other coaches or publish them.
- Who reviews a coach's drill before it reaches others.
- Photo upload: size limits, storage, who checks them, and permission from anyone pictured. Video after that.
- Metres.

The cut-offs above (10 points, 10 balls, 20 and 15 shots) are starting values. Check them against real sessions.
