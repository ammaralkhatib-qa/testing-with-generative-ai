# Bug reports

## BUG-01 — Item total shows floating-point noise for some carts

| Field | Value |
|---|---|
| Severity / Priority | Medium / Medium (wrong amount shown to the customer at the point of purchase; Total is still correct) |
| Environment | https://www.saucedemo.com, Chromium (Playwright 1.56), 27-Nov-2026 |
| User | `standard_user` |
| Requirement | AC-04.3 Item total = sum of the item prices (money shown with 2 decimals, as everywhere else on the site) |
| Found by | Automated test FT-43 (`tests/checkout.spec.ts`) — not predicted by the AI or by the review |

**Steps to reproduce**
1. Log in as `standard_user` / `secret_sauce`.
2. Add Sauce Labs Backpack ($29.99), Bike Light ($9.99), Bolt T-Shirt ($15.99) and Fleece Jacket ($49.99).
3. Cart > Checkout, enter `Testfirst` / `Testlast` / `00000`, Continue.

**Expected:** `Item total: $105.96`
**Actual:** `Item total: $105.96000000000001` (Tax `$8.48` and Total `$114.44` are correct.)

**Notes:** Carts of 1, 2 and 3 items tested in this suite show 2 decimals (FT-32..FT-35), so the sum is
probably not formatted (`toFixed(2)`) before display. The test is marked `test.fail` with a link to this
report; it will turn red when the bug is fixed, as a reminder to remove the marker.
