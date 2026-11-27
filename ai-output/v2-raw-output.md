# AI output — prompt v2 (raw, unedited)

> **Generated with Claude (Anthropic).** Model: Claude Sonnet, fresh session, no browsing and no tools,
> 27-Nov-2026. Input: [`../prompts/v2-test-design.md`](../prompts/v2-test-design.md) with the spec
> v1.0 pasted in. This file is kept exactly as returned (only this header was added).
> It is **not** reviewed — the human review is in [`../review/review-log.md`](../review/review-log.md).

---

| ID | AC | Title | Technique | Priority | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| AI-01 | AC-01.1 | Valid login opens product list | EP | High | Logged out; login page open | 1. Enter username; 2. Enter password; 3. Click Login | standard_user / secret_sauce | URL is /inventory.html; page title reads "Products" |
| AI-02 | AC-01.2 | Empty username refused | EP | High | Login page open | 1. Leave username empty; 2. Enter password; 3. Click Login | username: (empty); password: secret_sauce | Message "Epic sadface: Username is required"; stays on login page |
| AI-03 | AC-01.3 | Empty password refused | EP | High | Login page open | 1. Enter username; 2. Leave password empty; 3. Click Login | standard_user / (empty) | Message "Epic sadface: Password is required" |
| AI-04 | AC-01.4 | Wrong password refused | DT | High | Login page open | 1. Enter valid username; 2. Enter wrong password; 3. Click Login | standard_user / wrong_pw_xyz | Message "Epic sadface: Username and password do not match any user in this service" |
| AI-05 | AC-01.4 | Unknown username refused | DT | High | Login page open | 1. Enter unknown username; 2. Enter correct password; 3. Click Login | no_such_user / secret_sauce | Message "Epic sadface: Username and password do not match any user in this service" |
| AI-06 | AC-01.5 | Locked-out user refused | EP | High | Login page open | 1. Enter locked_out_user and password; 2. Click Login | locked_out_user / secret_sauce | Message "Epic sadface: Sorry, this user has been locked out."; stays on login page |
| AI-07 | AC-01.6 | Direct access to /inventory.html without login | ST | High | Logged out, fresh session | 1. Open /inventory.html directly | URL: https://www.saucedemo.com/inventory.html | Redirect to login page; message "Epic sadface: You can only access '/inventory.html' when you are logged in." |
| AI-08 | AC-01.6 | Direct access to /cart.html without login | ST | High | Logged out, fresh session | 1. Open /cart.html directly | URL: .../cart.html | Redirect to login page; message "Epic sadface: You can only access '/cart.html' when you are logged in." |
| AI-09 | AC-01.6 | Direct access to checkout page without login | ST | High | Logged out, fresh session | 1. Open /checkout-step-one.html directly | URL: .../checkout-step-one.html | Redirect to login page; message "Epic sadface: You can only access '/checkout-step-one.html' when you are logged in." |
| AI-10 | AC-01.7 | Close error message with X | EG | Low | Login page open | 1. Click Login with empty fields to show error; 2. Click X button on the error | empty fields | Error message is no longer displayed |
| AI-11 | AC-01.8 | Logout blocks protected pages | ST | High | Logged in as standard_user on product list | 1. Open side menu; 2. Click Logout; 3. Open /inventory.html directly | standard_user | After step 2 login page shown; after step 3 redirect to login with "Epic sadface: You can only access '/inventory.html' when you are logged in." |
| AI-12 | OBS-03, AC-01.4 | Trailing space in username (document current behaviour) | EG | Medium | Login page open | 1. Enter username with trailing space; 2. Enter password; 3. Click Login | "standard_user " (trailing space) / secret_sauce | Login is refused (documented behaviour per OBS-03); message "Epic sadface: Username and password do not match any user in this service" (ASSUMPTION: message is the AC-01.4 text) |
| AI-13 | AC-02.1 | Product list content | EP | Medium | Logged in as standard_user | 1. Open product list; 2. Count products; 3. Check each tile | standard_user | 6 products; each shows name, description, price and an "Add to cart" button |
| AI-14 | AC-02.2 | Add to cart updates button and badge | ST | High | Logged in; cart empty | 1. Click Add to cart on first product | standard_user | Button changes to "Remove"; cart badge shows 1 |
| AI-15 | AC-02.2 | Badge increments with a second product | BVA | Medium | One product already in cart | 1. Click Add to cart on a second product | standard_user | Badge shows 2 |
| AI-16 | AC-02.3 | Remove on product list; badge gone at 0 | BVA | Medium | One product in cart (badge 1) | 1. Click Remove on that product | standard_user | Button back to "Add to cart"; badge no longer displayed |
| AI-17 | AC-02.3 | Remove in cart page decreases badge | ST | Medium | Two products in cart | 1. Open cart; 2. Click Remove on one item | standard_user | Item removed from list; badge shows 1 |
| AI-18 | AC-02.4 | Cart page lists added products | EP | Medium | Two products added | 1. Open cart | standard_user | Both products listed, each with quantity 1, name, description, price |
| AI-19 | AC-02.5 | Continue Shopping keeps cart | ST | Medium | One product in cart; on cart page | 1. Click Continue Shopping | standard_user | Product list shown; badge still 1; product button still "Remove" |
| AI-20 | AC-02.6 | Cart persists across logout/login | ST | Medium | One product in cart | 1. Logout via side menu; 2. Log in again as same user in same browser | standard_user | Badge shows 1 after login; cart page lists the product |
| AI-21 | AC-03.1 | Checkout opens step one with only three fields | EP | High | One product in cart; on cart page | 1. Click Checkout | standard_user | URL /checkout-step-one.html; fields First Name, Last Name, Zip/Postal Code are present and no other input fields |
| AI-22 | AC-03.2 | Empty First Name | DT | High | On checkout step one | 1. Leave First Name empty; 2. Fill Last Name; 3. Fill Postal Code; 4. Click Continue | First: (empty); Last: Testlast; Postal: 00000 | Message "Error: First Name is required"; stays on step one |
| AI-23 | AC-03.3 | Empty Last Name | DT | High | On checkout step one | 1. Fill First Name; 2. Leave Last Name empty; 3. Fill Postal Code; 4. Click Continue | First: Testfirst; Last: (empty); Postal: 00000 | Message "Error: Last Name is required" |
| AI-24 | AC-03.4 | Empty Postal Code | DT | High | On checkout step one | 1. Fill First Name; 2. Fill Last Name; 3. Leave Postal Code empty; 4. Click Continue | Testfirst / Testlast / (empty) | Message "Error: Postal Code is required" |
| AI-25 | AC-03.5 | Validation order with all fields empty | DT | Medium | On checkout step one | 1. Leave all fields empty; 2. Click Continue | all empty | Only "Error: First Name is required" shown |
| AI-26 | AC-03.5 | Validation order with Last Name and Postal Code empty | DT | Medium | On checkout step one | 1. Fill First Name only; 2. Click Continue | Testfirst / (empty) / (empty) | Only "Error: Last Name is required" shown (not the Postal Code error) |
| AI-27 | AC-03.6 | Cancel on step one returns to cart | ST | Medium | On checkout step one, one item in cart | 1. Click Cancel | standard_user | Cart page shown with the item still listed |
| AI-28 | AC-03.7 | Valid information proceeds to overview | EP | High | On checkout step one | 1. Fill all three fields; 2. Click Continue | Testfirst / Testlast / 00000 | URL /checkout-step-two.html |
| AI-29 | OBS-02, AC-03.7 | Postal Code accepts letters/symbols (document current behaviour) | BVA | Low | On checkout step one | 1. Fill names; 2. Enter non-numeric postal code; 3. Click Continue | Testfirst / Testlast / "ab#!-" | Document: Continue is accepted and step two opens (no format check, OBS-02); not asserted as a requirement |
| AI-30 | AC-04.1 | Overview lists cart items | EP | Medium | Two products in cart; on step two | 1. Review item list | standard_user | Each item shown with quantity, name and price, matching the cart |
| AI-31 | AC-04.2 | Fixed payment and shipping info, no payment form | EP | Medium | On step two | 1. Read payment and shipping sections; 2. Look for payment input fields | standard_user | "SauceCard #31337" and "Free Pony Express Delivery!" shown; no payment entry form |
| AI-32 | AC-04.3 | Item total equals sum of prices | EP | High | Two products in cart; on step two | 1. Add up item prices shown; 2. Compare with Item total | two products (ASSUMPTION: any two) | Item total equals the sum of the displayed prices |
| AI-33 | AC-04.4 | Tax is 8% rounded to 2 decimals | BVA | High | One product with price whose 8% has more than 2 decimals; on step two | 1. Compute 8% of item total, rounded to 2 decimals; 2. Compare with Tax | ASSUMPTION: a product whose price gives a rounding case, e.g. $9.99 gives 0.7992 so expected $0.80 | Tax equals 8% of item total rounded to 2 decimals |
| AI-34 | AC-04.5 | Total equals item total plus tax | EP | High | On step two with two products | 1. Add Item total and Tax; 2. Compare with Total | standard_user | Total = Item total + Tax |
| AI-35 | AC-04.6 | Cancel on overview returns to product list | ST | Medium | On step two with one item | 1. Click Cancel | standard_user | Product list (/inventory.html) shown, not the cart; badge still 1 |
| AI-36 | AC-04.7, AC-05.1 | Finish completes the order | ST | High | On step two | 1. Click Finish | standard_user | URL /checkout-complete.html; "Thank you for your order!" and a dispatch message shown |
| AI-37 | AC-05.2 | Cart empty after order | ST | High | Order just completed | 1. Look at cart icon; 2. Open cart | standard_user | No badge; cart page lists no items |
| AI-38 | AC-05.3 | Back Home returns to product list | ST | Medium | On complete page | 1. Click Back Home | standard_user | /inventory.html shown with title "Products" |
| AI-39 | OBS-01, AC-02.4 | Checkout with empty cart (document current behaviour) | EG | Low | Logged in; cart empty | 1. Open cart; 2. Click Checkout; 3. Fill info; 4. Continue; 5. Finish | Testfirst / Testlast / 00000 | Document: checkout proceeds, overview shows "Item total: $0", order completes. Logged as known gap, not asserted as correct |
| AI-40 | OBS-04, AC-03.7 | problem_user cannot pass step one (document current behaviour) | EG | Low | Logged in as problem_user, item in cart, on step one | 1. Type Last Name; 2. Observe field; 3. Fill other fields; 4. Click Continue | problem_user / secret_sauce; Testfirst / Testlast / 00000 | Document: Last Name value is not kept and step one cannot be passed (seeded defect OBS-04) |
| AI-41 | OBS-05, AC-04.7 | error_user cannot finish checkout normally (document current behaviour) | EG | Low | Logged in as error_user, item in cart | 1. Go through checkout to overview; 2. Click Finish | error_user / secret_sauce | Document: checkout cannot be finished normally (seeded defect OBS-05); exact symptom is not specified, record what is observed |

**ASSUMPTIONS**
- ASSUMPTION: Test data first/last names "Testfirst"/"Testlast" and postal code "00000" are synthetic values.
- ASSUMPTION: In AI-12 the refusal message is the AC-01.4 text (OBS-03 only says it is refused).
- ASSUMPTION: In AI-32 and AI-33 specific product prices are not in the spec; the tester picks products from the live list and computes expected values by hand. The $9.99 example is illustrative.
- ASSUMPTION: Step-one protected page for AI-09 is /checkout-step-one.html (spec says "a checkout page").
- ASSUMPTION: The OBS-05 failure symptom is unknown, so AI-41 records what is observed.
- ASSUMPTION: Checkout, Continue, Cancel, Finish, Back Home, Logout and Continue Shopping are the button labels as written in the spec.

**Not covered / gaps**
- No AC is fully uncovered. Gaps in depth: performance_glitch_user (slow login) and visual_user are in the users table but have no AC and are out of scope or not asserted, so no case. AC-01.6 is covered for three paths only (inventory, cart, checkout step one). The dispatch message text in AC-05.1 is not quoted in the spec, so only its presence can be checked. Exact error symptom for OBS-05 is unspecified. AC-02.2 per-product behaviour for all 6 products is not exhaustively tested (EP: one representative product).
