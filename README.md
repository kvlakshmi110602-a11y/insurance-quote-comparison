# Insurance Quote Comparison Tool

A sample-data full-stack project by **Venkata Lakshmi Kothapalli** — Full Stack Developer (United States). Contact: vlakshmik1106@gmail.com

> Sample/fake data only. Illustrative tool — **not financial or insurance advice**, and none of these are real quotes or carriers. No real insurer, customer, or proprietary data.

## What it does
Comparing insurance quotes by monthly premium alone is misleading — a cheaper quote may simply buy less coverage. This tool normalizes eight sample quotes so they can be compared fairly:
- **Cost per $1,000 of coverage per year** (annual premium + fees ÷ coverage), the fair-comparison number.
- **Annual cost and total term cost** in integer cents (whole-life sample has no fixed term total, shown honestly as null).
- **Transparent value score (0–100)** with a published breakdown: cost efficiency 40, coverage vs target 25, sample rating 15, features (riders/convertible/renewable) 20.
- **Warnings**: coverage below target, quote expiring within 7 days, no conversion option.
- **Filters and sorts**: max monthly budget, minimum coverage, product type; sort by value, cheapest premium, cost per $1,000, or most coverage.
- **Highlights**: best value, cheapest, and most coverage are reported separately — they are rarely the same quote.
- **Side-by-side compare** (2–4 quotes) with annual-cost delta vs the cheapest and an explainable recommendation.

## Tech stack (actual stack only)
React.js, TypeScript, JavaScript, HTML5, CSS3, Node.js REST API, WCAG accessibility (labelled controls, `aria-live` summary, warnings as text not colour alone), Jest/React Testing Library/Playwright-ready structure with zero-install Node tests included. MySQL/SQL Server are the natural persistence step (in-memory sample data here, stated honestly).

## Architecture / flowchart
```mermaid
flowchart LR
  A[Sample quotes<br/>premium · coverage · riders] --> B[Normalize<br/>cost per $1,000/yr]
  B --> C[Value score<br/>cost · coverage · rating · features]
  C --> D[Warnings<br/>below target · expiring]
  D --> E[Filter + sort<br/>budget · coverage · type]
  E --> F[Side-by-side compare<br/>via REST API]
```
Diagram image: [`docs/architecture.svg`](docs/architecture.svg)

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/quotes?budgetCents=4000&sort=value` | Filtered/sorted quotes + highlights |
| GET | `/api/summary` | Count, highlights, expiring-soon ids |
| GET | `/api/quotes/:id` | One analyzed quote |
| POST | `/api/compare` | Body `{"ids":["Q-101","Q-102"]}` → deltas + recommendation (400 on invalid selection) |

## Run it (zero install)
```bash
node server/server.js   # http://localhost:3022
npm test                # 14 Node tests
```
The React/TypeScript source is in `src/`; `public/index.html` is a zero-install demo over the same API.

## Honest limits
In-memory sample data (resets on restart), invented carriers/ratings, simplified scoring weights, no underwriting, health, state, tax, or rider-cost modelling. Real quotes require a licensed insurer/agent and full policy terms.
