# ReachIt.io — local media planning & advertising

**Tell us who you want to reach. We'll figure out where, how, and how much to advertise.**

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Workspace data is stored in `./data/db.json` and uploads in `./data/uploads/`. `npm run reset-data` clears both.

## Core journey

Media Planner → choose **I have a budget** or **I know who I want to reach** → answer a few questions →
generated media plan (allocation, reasons, coverage) → adjust / compare / save → **Approve** →
campaign → upload ad (PDF/JPG/PNG, automatic spec preflight) → **Submit** → track each publication
(Submitted → Sent → Received → Confirmed → Published) in Distribution.

## Where things live

| Area | Files |
|---|---|
| Recommendation engine (scoring, allocation, budget estimate, scenarios) | `src/lib/engine.ts` |
| Publication database (**sample data**) | `src/lib/publications.ts` |
| Markets, audiences, categories, goals | `src/lib/taxonomy.ts` |
| Plain-language audience parser | `src/lib/parse.ts` |
| Ad spec preflight | `src/lib/specs.ts` |
| Storage (swap for Postgres here) | `src/lib/db.ts` |
| API routes | `src/app/api/**` |
| Planner UI | `src/components/planner/*` |
| Campaign execution UI | `src/components/campaign/*` |

## How recommendations work

Each publication gets a 0–100 match score: geography (42%) — core vs partial distribution in your
markets; audience (33%); category fit (15%); frequency & inventory vs your goal (10%). Budgets are split
by score, then each publication's share buys the format/frequency mix that best fits the goal
(awareness → bigger ads, leads → more insertions); leftover money goes to the highest-value upgrade.
Every publication not chosen is listed with the reason.

## Data honesty

- All publication profiles and rates are **sample placeholders**, each tagged Sample / Verified / Estimate / Not provided.
  Real names (WeeklyLink, Monsey View, The BP View, Community Connection, Ami) carry sample data only; others are marked Fictional.
- Readership is not provided for any publication and is never used in scoring. Age range is recorded but not scored.
- No publisher integrations exist yet: submission goes to a manual fulfillment queue. "Submitted" never means "published".
- Single demo workspace, no authentication yet.
