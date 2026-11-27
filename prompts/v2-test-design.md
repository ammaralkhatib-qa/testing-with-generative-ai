# Prompt v2 — structured, grounded, reviewable

| Field | Value |
|---|---|
| Version | v2 (current) |
| Used with | Claude (Anthropic), fresh session, no browsing, no tools |
| Inputs | This prompt + the full text of [`../requirements/checkout-spec.md`](../requirements/checkout-spec.md) pasted at `{{SPEC}}` |
| Output | [`../ai-output/v2-raw-output.md`](../ai-output/v2-raw-output.md) |

## What changed from v1, and why

| v1 problem (seen in the v1 review) | v2 change |
|---|---|
| No context: the model relied on what it "remembers" about the site | **Context:** the reviewed spec is pasted in; the model must use it as the only source of truth |
| Cases outside the scope (product detail page, sorting) | **Scope** stated, with an explicit out-of-scope list |
| Vague expected results ("document the result", "a safe page") | **Constraint:** one observable, checkable expected result per case; exact message text from the spec |
| Several conditions in one case (TC-27, TC-29) | **Constraint:** one condition under test per case |
| No traceability | **Output:** an `AC` column that must reference spec IDs |
| No test design technique | **Instruction:** name the technique (EP, BVA, decision table, state transition, error guessing) per case |
| Guessing is invisible | **Guardrail:** anything not in the spec must be marked `ASSUMPTION:` instead of stated as fact |
| Free-form table | **Format:** fixed columns, ready to copy into CSV |

## Prompt text (sent exactly as below, with `{{SPEC}}` replaced by the spec)

```text
ROLE
You are a senior QA engineer who designs system test cases from requirements.

CONTEXT
The system under test is the public demo shop Swag Labs (https://www.saucedemo.com).
The requirements spec below is the ONLY source of truth. It was written by a tester
from the real site behaviour. Public demo credentials are allowed; do not use any real
personal data — use obviously synthetic names and postal codes.

<spec>
{{SPEC}}
</spec>

TASK
Design a compact but complete set of test cases for US-01 to US-05.

CONSTRAINTS
1. Use only screens, fields, buttons, users and messages that appear in the spec.
   If you need anything that is not in the spec, write "ASSUMPTION:" in front of it.
2. One condition under test per case. Expected results must be observable and exact
   (quote the exact message text from the spec when there is one).
3. Every case must reference at least one acceptance criterion ID (e.g. AC-03.2).
   Observations (OBS-xx) may be referenced, but must be tested as "document current
   behaviour", not as requirements.
4. Apply and name a test design technique for each case: EP (equivalence partitioning),
   BVA (boundary value analysis), DT (decision table), ST (state transition) or EG
   (error guessing).
5. Priority: High = blocks purchase or security of access; Medium = wrong data or
   wrong navigation; Low = cosmetic or rare.
6. Do not repeat the same check in two cases.
7. Out of scope: product detail page, sorting, visual and accessibility checks.

OUTPUT FORMAT
A single Markdown table with exactly these columns:
ID | AC | Title | Technique | Priority | Preconditions | Steps | Test data | Expected result
IDs: AI-01, AI-02, ... Steps numbered inside the cell, separated by "; ".
After the table, list every ASSUMPTION you made, and list any acceptance criterion you
could not cover and why.
```
