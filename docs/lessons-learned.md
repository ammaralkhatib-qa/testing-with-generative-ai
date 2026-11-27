# Lessons learned — Testing with Generative AI

Based on one real run of the workflow in this repo (27-Nov-2026). Numbers come from
[`../review/review-log.md`](../review/review-log.md).

## The workflow

```mermaid
flowchart LR
    A[Explore the live site] --> B[Write spec<br/>user stories + AC]
    B --> C[Prompt v1<br/>no context]
    C --> D[AI output v1<br/>30 cases]
    D --> E{Review v1}
    E -->|scope, vague oracles,<br/>no traceability| F[Prompt v2<br/>role, spec, constraints, format]
    F --> G[AI output v2<br/>41 cases]
    G --> H{Human review<br/>verify every claim<br/>on the site}
    H -->|29 accepted<br/>9 modified| I[Final suite<br/>MD + CSV]
    H -->|3 rejected| X[Discarded<br/>with reason]
    H -->|4 gaps found| I
    I --> J[Playwright tests<br/>High priority]
    J -->|1 real defect| K[Bug report<br/>+ FT-43]
    K --> I
    H -.->|spec corrections| B
```

## Where the AI helped

- **Speed and breadth.** 41 structured, traceable cases in about half a minute. 29 (71%) were usable
  as written; that is a strong first draft, not a finished suite.
- **Decision-table thinking.** It split wrong-password and unknown-user (AI-04/05) and checked
  validation order with two combinations (AI-25/26) without being told which combinations to use.
- **Honest uncertainty, when asked for it.** With the v2 guardrail it flagged 6 assumptions instead of
  stating them as facts, and refused to guess the `error_user` symptom (AI-41). All 6 held up.
- **Exact text.** 0 of 15 quoted messages were wrong — but only because they were in the spec or the
  model had memorised this popular site.

## Where it failed

- **Missed negative and boundary cases** that an experienced tester looks for first: blank (space-only)
  input, rounding in *both* directions, case sensitivity. Each became a reviewer-added case.
- **Lazy oracles.** "Any two products", "Total = Item total + Tax", "a dispatch message": correct, but
  not repeatable. 5 cases needed concrete data.
- **Technique labels used as decoration.** Two cases were labelled BVA without any boundary.
- **v1 invented a business rule** ("checkout with an empty cart is blocked") and wrote untestable
  expected results ("handled safely", "acceptable timeout").
- **It did not find the real defect.** Nobody did, until the tests ran: the four-item cart shows
  `$105.96000000000001` ([BUG-01](bug-reports.md)). Execution still beats speculation.

## Where *I* failed (and why it matters)

My first verification script read the page too early and "proved" three AI claims wrong that were
actually right; I even changed the spec because of one. The Playwright tests, which wait for the
expected state, disagreed and exposed it. A false "hallucination" verdict wastes as much trust as a
missed one. Verification tooling needs the same care as test code.

## Guardrails I follow

1. **Never paste confidential data into a public AI tool.** No customer data, internal system names,
   requirements documents, screenshots, credentials or ticket contents. This repo uses only a public
   practice site and synthetic data (`Testfirst` / `Testlast` / `00000`). At work, use only tools and
   accounts the company has approved, and anonymise inputs.
2. **Ground the model.** Give it the requirements and tell it they are the only source of truth;
   memorised knowledge is not evidence.
3. **Make guessing visible.** Ask for `ASSUMPTION:` labels and a list of uncovered criteria.
4. **Verify every claim before acceptance** — messages, URLs, numbers — against the real system, and
   keep the evidence (`review/site-facts.json`).
5. **Keep traceability.** Every case links to an AC; every final case links back to its AI source;
   every rejection has a reason.
6. **A human owns the result.** The AI drafts; the tester decides, signs the review log and is
   accountable for the suite.
7. **Keep the raw output.** `ai-output/` is never edited, so anyone can audit what the AI produced
   versus what the human changed.
8. **Version prompts like code**, with the reason for each change.

## Mapping to ISTQB CT-GenAI topics

| CT-GenAI idea | Where it shows in this repo |
|---|---|
| Prompt engineering (role, context, instructions, constraints, output format) | `prompts/v2-test-design.md` |
| Iterative prompt refinement | v1 → v2 with a reason for every change |
| Hallucinations and reasoning errors | v1 invented rule (TC-13); lazy oracles; wrong technique labels |
| Verification of AI output / human-in-the-loop | `review/review-log.md`, `review/verify-claims.mjs` |
| Data privacy and security risks | Guardrail 1; synthetic data only |
| Traceability and transparency | AC column, Source column, raw output kept unedited |
