# Review notes — AI output v1 (why the prompt was iterated)

Reviewed file: [`../ai-output/v1-raw-output.md`](../ai-output/v1-raw-output.md) — 30 cases, TC-01..TC-30.
v1 was not taken into the final suite; this review decided what v2 had to fix.

## What I expected vs. what happened

I expected the ungrounded prompt to invent fields (e-mail, phone, "remember me", promo code).
**It did not.** Every field, button and error message in v1 exists on the site, and all quoted message
texts (TC-02..TC-06, TC-15..TC-18) and the overview numbers in TC-20 ($39.98 / $3.20 / $43.18) were exact.
saucedemo.com is a very popular practice site, so the model had clearly memorised it.

That is a risk in itself: **memorised knowledge is not a source of truth.** It can be out of date, and
for a company's internal system the model has nothing to remember, so the same prompt would produce
confident guesses. v2 therefore grounds the model in a spec and makes it mark assumptions.

## Problems found in v1

| Problem | Cases | Count |
|---|---|---|
| Out of scope (product detail page, sorting) | TC-11, TC-28 | 2 |
| **Invented business rule** stated as expected result ("checkout is blocked" with an empty cart — no requirement says so) | TC-13 | 1 |
| Expected result not checkable ("document the result", "a safe page", "handled safely", "acceptable timeout") | TC-25, TC-26, TC-27, TC-30 | 4 |
| Several conditions in one case (XSS + 256-char + letters; three different seeded defects) | TC-27, TC-29 | 2 |
| Invented boundary (256 characters) — the site has no length limit | TC-27 | 1 |
| Behaviour that cannot exist here ("no duplicate order is created" — the site has no order back-end) | TC-26 | 1 |
| No link to any requirement | all | 30 / 30 |
| No technique, no priority (except a 4-case smoke list) | all | 30 / 30 |

Claims that were checked and turned out **true**: `problem_user` Remove button does not work and Last
Name is not accepted (TC-29); the cart is kept after logout + login (TC-25); `Checkout: Complete!` title
(TC-22). `performance_glitch_user` login (TC-30) took 6.0 s in the recorded run but 0.6 s in an earlier
run, so "slow" is not reliable enough for an assertion. The "pony express image" in TC-22 was not
checked (not used as an oracle).

## Decisions for v2

Ground the model in the spec, state scope, require one condition and one exact oracle per case,
require AC traceability, a named technique and a priority, and make the model label guesses as
`ASSUMPTION`. See [`../prompts/v2-test-design.md`](../prompts/v2-test-design.md).
