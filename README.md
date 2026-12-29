# Public speaking: six sessions

A short public speaking course for lower-secondary to JC learners, as an interactive site. Six sessions, each with one learning outcome, the enabling learning activities that produce it, and the assessment evidence a teacher can mark.

Open `index.html` in a browser, or visit the GitHub Pages site.

## What is in it

- **The course** — six learning outcomes, how the course runs (group size, materials, final evidence), a thirty-minute adaptation, and the six sessions at a glance.
- **Sessions** — per session: the outcome, the teaching points, the activities with timings, the assessment evidence, and a practice lab.
- **Assessment** — a four-criteria, four-level rubric, a score calculator, four check-the-basics questions with feedback, and notes before you teach.

## The practice labs

All client-side, no account, no server:

| Session | Lab |
| --- | --- |
| 1 Find the one idea | Spine-sentence builder with word count and copy |
| 2 Open with a thing | Two openings to compare, with a verdict |
| 3 Hook, turn, stake | Two-minute timer with a 1:50–2:10 on-time window |
| 4 Voice, body, filler | Filler tally |
| 5 Think on your feet | Random question drill with a 30-second countdown |
| 6 Perform and judge | Rubric calculator that names the next thing to practise |

Progress marks, scores and drafts save in the browser's local storage on that device only. Nothing is sent anywhere.

## Files

- `index.html` — the page shell
- `style.css` — layout and type
- `content.json` — the course content, the single source of truth
- `data.js` — generated from `content.json` (`node build-data.mjs`)
- `app.js` — rendering and the labs

Edit `content.json`, run `node build-data.mjs`, and reload.
