# I go pass?

The Exam Reality Check: Ghanaian banter, an honest Pass Meter, and a small plan for the days left.

Sister site to [w’akyi gu hɔ?](https://uglydev-k2.github.io/wakyi-gu-ho/).

## What's included
- Optional course name that shows on the result and share card.
- Eight questions (attendance, quizzes, assignments, slides, past questions, study plan, days left, sleep), with a reaction after each answer, Back/Exit, and 1–4 keyboard shortcuts.
- Five verdicts with a rubber-stamp grade: A "You go pass, chale.", B "You go pass, but no relax.", C "E dey your hand.", D "Start dey pray.", F "Prepare for resit."
- A Pass Meter, a Real talk paragraph, "Wetin I fit do?" tips taken from your two weakest areas, and a three-part breakdown (Groundwork, Preparation, Exam-day readiness).
- A crunch note when the paper is very close and sleep is poor.
- Share cards drawn on a canvas: Status/Story (1080 × 1920) and Square (1080 × 1080), with native share, save image, and a WhatsApp fallback.
- Reduced-motion support, visible focus states, and screen-reader announcements.

## Files
- `config.js`: questions, scores, categories, verdicts, tips and copy (edit this first)
- `model.js`: pure scoring
- `app.js`: screens, flow and share-card drawing
- `styles.css`, `index.html`
- `tests/model.test.cjs`: run with `node tests/model.test.cjs`

## Scoring
Each answer earns 0–3 points, so the maximum is 24. Pass Meter = total / 24 × 100. Verdict thresholds (%): A ≥85, B ≥65, C ≥45, D ≥25, F <25. Category strength is that category's points / max × 100: Strong ≥75, Shaky ≥40, otherwise Needs work now.

## Run & deploy
There is no build step. Use `python3 -m http.server 8000` locally. For GitHub Pages, publish `main` from the root. Update `siteUrl` in config.js if the repo name differs, and bump the `?v=` query strings when you change assets.

## Privacy
Answers stay in memory in the current tab only: no storage, no cookies, no backend.

A vibe check, not a grade prediction.
