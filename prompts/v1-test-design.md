# Prompt v1 — first attempt

| Field | Value |
|---|---|
| Version | v1 |
| Used with | Claude (Anthropic), fresh session, no browsing, no tools |
| Inputs | Prompt text only (no spec attached) |
| Output | [`../ai-output/v1-raw-output.md`](../ai-output/v1-raw-output.md) |
| Verdict | Replaced by v2 — see "Why v1 was not good enough" |

## Prompt text (sent exactly as below)

```text
You are a QA engineer. Write test cases for the checkout flow of the Swag Labs demo shop
at https://www.saucedemo.com — login, adding products to the cart, and checkout until the
order is complete. Include positive and negative cases. Give each test case an ID, title,
steps and expected result, in a Markdown table.
```

## Why v1 was not good enough

Found during the review of the v1 output (details in [`../review/v1-review-notes.md`](../review/v1-review-notes.md)):

1. **No context, so the model filled gaps with "typical shop" knowledge.** The prompt names a
   real site but gives the model nothing about it, so any detail it adds is a guess.
2. **No constraints.** Nothing told the model to stay inside the real fields and messages, or to
   say "unknown" instead of guessing.
3. **No traceability.** Cases cannot be linked back to a requirement, so coverage cannot be checked.
4. **No test design technique requested.** Boundary and decision-table thinking was left to chance.
5. **Free-form output.** A Markdown table with long steps is hard to review row by row and cannot
   be imported into a test management tool.
