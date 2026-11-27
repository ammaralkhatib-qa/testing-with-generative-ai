# Testing with Generative AI

[![Playwright tests](https://github.com/ammaralkhatib-qa/testing-with-generative-ai/actions/workflows/tests.yml/badge.svg)](https://github.com/ammaralkhatib-qa/testing-with-generative-ai/actions/workflows/tests.yml)

How I use generative AI to design and automate tests **without handing over my judgement**.
One complete, real run on the checkout of [saucedemo.com](https://www.saucedemo.com): requirements →
prompts → raw AI output → human review against the live site → final suite → Playwright tests.
Everything the AI produced is kept unedited, so you can compare it with what I changed and why.

## The short story

I gave Claude (Anthropic) a structured prompt and my requirements spec. It returned **41 test cases in
about half a minute**. I then checked every message, URL and number on the real site:

| Result of the human review | Count |
|---|---|
| Accepted as written | **29** (71%) |
| Modified (vague oracle, missing data, wrong technique, incomplete coverage) | **9** (22%) |
| Rejected (duplicates) | **3** (7%) |
| Missing cases I had to add (blank input, rounding down, case sensitivity, a seeded defect) | **4** |
| Invented fields or messages | **0** (with the grounded v2 prompt) |
| Real defect found when the tests ran — by nobody's prediction | **1** ([BUG-01](docs/bug-reports.md)) |

The AI was a fast, useful first drafter. It was **not** a tester: it missed the classic negative and
boundary cases, wrote "lazy" expected results, and did not foresee the one real bug
(`Item total: $105.96000000000001`). I also document [my own verification mistakes](review/review-log.md#reviewer-mistakes-kept-on-purpose).

## What this shows

- **Prompt engineering:** role, context, constraints and output format; v1 → v2 iteration with a reason for each change ([prompts/](prompts/)).
- **Verification of AI output:** every claim checked on the live site, evidence kept as JSON ([review/](review/)).
- **Human-in-the-loop:** a case-by-case review log with Accepted / Modified / Rejected and reasons.
- **Test design techniques:** equivalence partitioning, boundary values (tax rounding both ways), decision tables, state transitions, error guessing.
- **Traceability:** user story → acceptance criterion → AI case → final case → automated test.
- **Automation:** Playwright + TypeScript, light page objects, data-driven tests, known gaps pinned with annotations, a known bug tracked with `test.fail`.
- **Responsible use:** no confidential data in public AI tools, synthetic test data only ([guardrails](docs/lessons-learned.md#guardrails-i-follow)).

## Workflow

```mermaid
flowchart LR
    A[Live site] --> B[Spec<br/>stories + AC]
    B --> C[Prompt v1]
    C --> D[AI v1: 30 cases]
    D --> E{Review}
    E --> F[Prompt v2]
    F --> G[AI v2: 41 cases]
    G --> H{Human review<br/>verify on site}
    H --> I[Final suite: 43 cases]
    I --> J[Playwright tests]
    J -->|BUG-01| I
    H -.->|spec fixes| B
```

| Step | Folder | What is in it |
|---|---|---|
| 1. Requirements | [`requirements/`](requirements/checkout-spec.md) | 5 user stories, 31 acceptance criteria, 6 observations of real (odd) behaviour, change log |
| 2. Prompts | [`prompts/`](prompts/) | v1 (naive) and v2 (structured, grounded) with the reasons for the change |
| 3. AI output | [`ai-output/`](ai-output/) | Raw, unedited output of both prompts — labelled "generated with Claude (Anthropic)" |
| 4. Review | [`review/`](review/) | Case-by-case review log, metrics, v1 notes, verification script and its evidence (`site-facts.json`) |
| 5. Final suite | [`final-test-cases/`](final-test-cases/) | 43 reviewed cases in Markdown and CSV, each with its source |
| 6. Automation | [`tests/`](tests/) | Playwright + TypeScript for all High-priority cases and two known gaps |
| 7. Lessons | [`docs/lessons-learned.md`](docs/lessons-learned.md) | Where AI helped, where it failed, guardrails, CT-GenAI mapping |

## Test results (local, Chromium, Playwright 1.56.1)

The suite was run twice in a row on 27-Nov-2026 with no retries:

| Run | Tests | Passed | Failed | Duration |
|---|---|---|---|---|
| 1 | 27 | 27 | 0 | 29.4 s |
| 2 | 27 | 27 | 0 | 43.5 s |

27 tests implement 23 final cases (all 21 High-priority cases plus two known gaps). One of the 27,
FT-43, is an *expected failure* for BUG-01 and counts as passed while the bug exists.

## How to run

Requirements: Node.js 20+.

```bash
npm ci
npx playwright install chromium
npm test                 # run the suite
npm run report           # open the HTML report
npm run typecheck        # TypeScript check
npm run verify:site      # re-check the AI's claims on the live site -> review/site-facts.json
```

On a network with TLS inspection, set `NODE_OPTIONS=--use-system-ca` first (Node 22.15+/24) so Node
trusts the system certificate store.

## Project structure

```
requirements/checkout-spec.md     user stories, acceptance criteria, observations
prompts/                          v1 and v2 prompt templates + reasons for iteration
ai-output/                        raw AI output (never edited)
review/                           review log, v1 notes, verify-claims.mjs, site-facts.json
final-test-cases/                 reviewed suite (.md + .csv)
tests/
  pages/                          light page objects (login, inventory, checkout pages)
  fixtures.ts                     page-object fixtures, synthetic shopper data
  login.spec.ts                   FT-01..FT-07, FT-09
  checkout.spec.ts                FT-13, FT-20..FT-23, FT-27, FT-32..FT-35, FT-37, FT-38, FT-43
  known-gaps.spec.ts              FT-29, FT-40 (current behaviour pinned, annotated)
docs/                             lessons learned, bug report
.github/workflows/tests.yml       CI: type check, tests, HTML report artifact
```

## Honesty notes

- The AI output was produced by Claude (Anthropic) in a fresh session with no browsing or tools, from
  exactly the prompts in `prompts/`. Only a header was added to each output file.
- The target is a public practice site. No employer systems, documents or data are used anywhere.
- All counts above come from the review log and from real local runs; nothing is estimated.

## Author

**Ammar Alkhatib** — QA Engineer, Amman, Jordan. ISTQB® CTFL 4.0.1, studying ISTQB CT-GenAI.
[LinkedIn](https://www.linkedin.com/in/ammaral) · [GitHub](https://github.com/ammaralkhatib-qa)

License: [MIT](LICENSE)
