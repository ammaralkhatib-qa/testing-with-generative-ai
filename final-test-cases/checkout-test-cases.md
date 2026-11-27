# Final test suite — saucedemo.com checkout

Reviewed suite: 43 cases. **Source** shows where each case came from (`AI-xx` = AI v2 output, accepted or
modified; `R-xx` = added by the reviewer; `EXEC` = added after test execution). Decisions and evidence:
[`../review/review-log.md`](../review/review-log.md). Same data as CSV: [`checkout-test-cases.csv`](checkout-test-cases.csv).

Password for all users: `secret_sauce`. Synthetic shopper data: `Testfirst` / `Testlast` / `00000`.
**Automated**: spec file in `tests/` that implements the case.

| ID | Source | AC | Title | Technique | Priority | Automated | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|---|---|
| FT-01 | AI-01 | AC-01.1 | Valid login opens the product list | EP | High | login.spec | Login page open | 1. Enter username; 2. Enter password; 3. Click Login | standard_user | URL `/inventory.html`; title `Products` |
| FT-02 | AI-02 | AC-01.2 | Empty username is refused | EP | High | login.spec | Login page open | 1. Leave username empty; 2. Enter password; 3. Click Login | (empty) / secret_sauce | `Epic sadface: Username is required`; stays on `/` |
| FT-03 | AI-03 | AC-01.3 | Empty password is refused | EP | High | login.spec | Login page open | 1. Enter username; 2. Click Login | standard_user / (empty) | `Epic sadface: Password is required` |
| FT-04 | AI-04 | AC-01.4 | Wrong password is refused | DT | High | login.spec | Login page open | 1. Enter valid username and wrong password; 2. Click Login | standard_user / wrong_pw_xyz | `Epic sadface: Username and password do not match any user in this service` |
| FT-05 | AI-05 | AC-01.4 | Unknown username is refused | DT | High | login.spec | Login page open | 1. Enter unknown username and valid password; 2. Click Login | no_such_user | Same message as FT-04 |
| FT-06 | AI-06 | AC-01.5 | Locked-out user is refused | EP | High | login.spec | Login page open | 1. Log in | locked_out_user | `Epic sadface: Sorry, this user has been locked out.`; stays on `/` |
| FT-07 | AI-07 (mod) | AC-01.6 | Protected pages redirect to login when logged out | ST | High | login.spec (5 rows) | Fresh session | 1. Open the path directly | `/inventory.html`, `/cart.html`, `/checkout-step-one.html`, `/checkout-step-two.html`, `/checkout-complete.html` | Redirect to `/`; `Epic sadface: You can only access '<path>' when you are logged in.` |
| FT-08 | AI-10 | AC-01.7 | Error message can be closed | EG | Low | — | Login page open | 1. Click Login with empty fields; 2. Click X on the error | — | Error no longer shown |
| FT-09 | AI-11 | AC-01.8 | Logout blocks protected pages | ST | High | login.spec | Logged in | 1. Menu > Logout; 2. Open `/inventory.html` | standard_user | Login page after step 1; access message for `/inventory.html` after step 2 |
| FT-10 | AI-12 | OBS-03 | Username with trailing space is refused | EG | Medium | — | Login page open | 1. Log in | `standard_user ` (trailing space) | AC-01.4 message |
| FT-11 | R-03 | AC-01.4 | Username is case-sensitive | EP | Medium | — | Login page open | 1. Log in | STANDARD_USER | AC-01.4 message |
| FT-12 | AI-13 | AC-02.1 | Product list content | EP | Medium | — | Logged in | 1. Check each product tile | standard_user | 6 products, each with name, description, price, `Add to cart` |
| FT-13 | AI-14 | AC-02.2 | Add to cart updates button and badge | ST | High | checkout.spec | Logged in, empty cart | 1. Click Add to cart on Backpack | Sauce Labs Backpack | Button `Remove`; badge `1` |
| FT-14 | AI-16 | AC-02.3 | Badge disappears at 0 | BVA | Medium | — | 1 product in cart | 1. Click Remove on it (product list) | Backpack | Button back to `Add to cart`; no badge |
| FT-15 | AI-17 | AC-02.3 | Remove in the cart decreases the badge | ST | Medium | — | 2 products in cart | 1. Open cart; 2. Remove one | Backpack, Bike Light | Item gone; badge `1` |
| FT-16 | AI-18 | AC-02.4 | Cart lists added products | EP | Medium | — | 2 products added | 1. Open cart | Backpack, Bike Light | Both listed with quantity `1`, name, description, price |
| FT-17 | AI-19 | AC-02.5 | Continue Shopping keeps the cart | ST | Medium | — | 1 product, on cart page | 1. Click Continue Shopping | Backpack | Product list; badge `1`; button `Remove` |
| FT-18 | AI-20 | AC-02.6 | Cart is kept after logout and login | ST | Medium | — | 1 product in cart | 1. Logout; 2. Log in as the same user | standard_user | Badge `1`; product in cart |
| FT-19 | R-04 | AC-02.3 | Remove fails for problem_user (seeded defect) | EG | Low | — | Logged in as problem_user, 2 products | 1. Click Remove on Backpack | problem_user | Document: badge stays `2` (known defect) |
| FT-20 | AI-21 | AC-03.1 | Step one has exactly three fields | EP | High | checkout.spec | 1 product, on cart page | 1. Click Checkout | — | `/checkout-step-one.html`; inputs First Name, Last Name, Zip/Postal Code only |
| FT-21 | AI-22 | AC-03.2 | Empty First Name is rejected | DT | High | checkout.spec | On step one | 1. Fill Last Name, Postal Code; 2. Continue | (empty) / Testlast / 00000 | `Error: First Name is required`; stays on step one |
| FT-22 | AI-23 | AC-03.3 | Empty Last Name is rejected | DT | High | checkout.spec | On step one | 1. Fill First Name, Postal Code; 2. Continue | Testfirst / (empty) / 00000 | `Error: Last Name is required` |
| FT-23 | AI-24 | AC-03.4 | Empty Postal Code is rejected | DT | High | checkout.spec | On step one | 1. Fill First and Last Name; 2. Continue | Testfirst / Testlast / (empty) | `Error: Postal Code is required` |
| FT-24 | AI-25 | AC-03.5 | All empty shows only the first error | DT | Medium | — | On step one | 1. Continue with all fields empty | — | Only `Error: First Name is required` |
| FT-25 | AI-26 | AC-03.5 | Last Name is checked before Postal Code | DT | Medium | — | On step one | 1. Fill First Name only; 2. Continue | Testfirst | Only `Error: Last Name is required` |
| FT-26 | AI-27 | AC-03.6 | Cancel on step one returns to the cart | ST | Medium | — | On step one, 1 item | 1. Click Cancel | — | `/cart.html` with the item |
| FT-27 | AI-28 | AC-03.7 | Valid information opens the overview | EP | High | checkout.spec | On step one | 1. Fill all fields; 2. Continue | Testfirst / Testlast / 00000 | `/checkout-step-two.html` |
| FT-28 | AI-29 (mod) | OBS-02 | Postal Code accepts symbols | EP | Low | — | On step one | 1. Fill all fields; 2. Continue | Postal `ab#!-` | Document: overview opens (no format check) |
| FT-29 | R-01 | OBS-06 | Space-only values pass step one | BVA | Medium | known-gaps.spec | On step one | 1. Enter a single space in each field; 2. Continue | `" "` x3 | Document: overview opens (known gap) |
| FT-30 | AI-30 | AC-04.1 | Overview lists the cart items | EP | Medium | — | 2 items, on overview | 1. Check the item list | Backpack, Bike Light | Same items, quantity and prices as the cart |
| FT-31 | AI-31 | AC-04.2 | Fixed payment and shipping info | EP | Medium | — | On overview | 1. Read payment and shipping | — | `SauceCard #31337`; `Free Pony Express Delivery!`; no input fields |
| FT-32 | AI-32 (mod) | AC-04.3 | Item total is the sum of prices | EP | High | checkout.spec | On overview | 1. Compare item total with prices | Backpack $29.99 + Bike Light $9.99 | `Item total: $39.98`; `Tax: $3.20`; `Total: $43.18` |
| FT-33 | AI-33 (mod) | AC-04.4 | Tax rounds up | BVA | High | checkout.spec | On overview | 1. Read tax | Bike Light $9.99 (8% = 0.7992) | `Tax: $0.80`; `Total: $10.79` |
| FT-34 | R-02 | AC-04.4 | Tax rounds down | BVA | High | checkout.spec | On overview | 1. Read tax | Bike Light + Onesie = $17.98 (8% = 1.4384) | `Tax: $1.44`; `Total: $19.42` |
| FT-35 | AI-34 (mod) | AC-04.5 | Total is item total plus tax | EP | High | checkout.spec | On overview | 1. Read totals | Backpack + Bolt T-Shirt + Onesie | `Item total: $53.97`; `Tax: $4.32`; `Total: $58.29` |
| FT-36 | AI-35 | AC-04.6 | Cancel on overview returns to the product list | ST | Medium | — | On overview, 1 item | 1. Click Cancel | — | `/inventory.html` (not the cart); badge `1` |
| FT-37 | AI-36 (mod) | AC-04.7, AC-05.1 | Finish shows the confirmation | ST | High | checkout.spec | On overview | 1. Click Finish | — | `/checkout-complete.html`; title `Checkout: Complete!`; `Thank you for your order!`; `Your order has been dispatched, and will arrive just as fast as the pony can get there!` |
| FT-38 | AI-37 | AC-05.2 | Cart is empty after the order | ST | High | checkout.spec | Order completed | 1. Check badge; 2. Open cart | — | No badge; no items |
| FT-39 | AI-38 | AC-05.3 | Back Home returns to the product list | ST | Medium | — | On complete page | 1. Click Back Home | — | `/inventory.html` |
| FT-40 | AI-39 (mod) | OBS-01 | Empty cart can be checked out | EG | Medium | known-gaps.spec | Logged in, empty cart | 1. Cart > Checkout; 2. Fill info; 3. Continue; 4. Finish | Testfirst / Testlast / 00000 | Document: `Item total: $0`, `Tax: $0.00`, `Total: $0.00`; order completes (known gap) |
| FT-41 | AI-40 (mod) | OBS-04 | problem_user cannot pass step one | EG | Low | — | problem_user, 1 item, on step one | 1. Type First Name, Last Name, Postal Code; 2. Continue | Testfirst / Testlast / 00000 | Document: First Name becomes `t`, Last Name empty, `Error: Last Name is required` |
| FT-42 | AI-41 (mod) | OBS-05 | error_user validation bypass and Finish failure | EG | Low | — | error_user, 1 item, on step one | 1. Type all fields; 2. Continue; 3. Finish | Testfirst / Testlast / 00000 | Document: Last Name stays empty but overview opens; Finish stays on overview |
| FT-43 | EXEC | AC-04.3 | Item total of four items has 2 decimals | BVA | High | checkout.spec (`test.fail`, BUG-01) | On overview | 1. Read item total | Backpack + Bike Light + Bolt T-Shirt + Fleece Jacket | Expected `Item total: $105.96`. **Actual: `$105.96000000000001`** (BUG-01) |
