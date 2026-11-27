# Checkout Spec — Swag Labs (saucedemo.com)

| Field | Value |
|---|---|
| Spec ID | SPEC-CHK |
| Version | 1.1 (see change log) |
| System under test | https://www.saucedemo.com (public practice site) |
| Scope | Login → product list → cart → checkout (information, overview, complete) |
| Out of scope | Product detail pages, sorting, visual/a11y audits, payment provider integration (the site has none) |

This spec was written by reading the live site, the way a tester reconstructs requirements when the
product has none written down. Every acceptance criterion (AC) below was checked against the real
behaviour before it was used as an input for AI test design. Where the site behaves in a way a real
product owner would probably not accept, it is recorded as an **observation**, not as a requirement.

## Users (public demo accounts, password `secret_sauce`)

| Username | Intended behaviour |
|---|---|
| `standard_user` | Happy path |
| `locked_out_user` | Login is refused |
| `problem_user` | Known UI defects (used to show defect-detection) |
| `error_user` | Known functional errors in checkout |
| `performance_glitch_user` | Slow login |
| `visual_user` | Visual differences (out of scope here) |

---

## US-01 Login

*As a shopper, I want to log in with my username and password so that I can browse and buy products.*

| AC | Acceptance criterion |
|---|---|
| AC-01.1 | Valid username + password opens the product list (`/inventory.html`) with the title **Products**. |
| AC-01.2 | Empty username shows `Epic sadface: Username is required`. |
| AC-01.3 | Username filled, empty password shows `Epic sadface: Password is required`. |
| AC-01.4 | Wrong username or password shows `Epic sadface: Username and password do not match any user in this service`. |
| AC-01.5 | `locked_out_user` with the correct password shows `Epic sadface: Sorry, this user has been locked out.` and stays on the login page. |
| AC-01.6 | Opening `/inventory.html`, `/cart.html` or any checkout page without logging in redirects to the login page (`/`) with `Epic sadface: You can only access '<path>' when you are logged in.` |
| AC-01.7 | The error message can be closed with its **X** button. |
| AC-01.8 | **Logout** in the side menu returns the user to the login page; protected pages are no longer reachable. |

## US-02 Cart

*As a shopper, I want to add and remove products so that I only buy what I need.*

| AC | Acceptance criterion |
|---|---|
| AC-02.1 | The product list shows 6 products, each with name, description, price and an **Add to cart** button. |
| AC-02.2 | **Add to cart** changes the button to **Remove** and increases the cart badge by 1. |
| AC-02.3 | **Remove** (on the product list or in the cart) decreases the badge; the badge disappears at 0. |
| AC-02.4 | The cart page lists every added product with quantity `1`, name, description and price. |
| AC-02.5 | **Continue Shopping** returns to the product list and keeps the cart. |
| AC-02.6 | The cart is kept after logout and a new login of the same user in the same browser (client-side storage). |

## US-03 Checkout: Your Information

*As a shopper, I want to give my name and postal code so that my order can be delivered.*

| AC | Acceptance criterion |
|---|---|
| AC-03.1 | **Checkout** on the cart page opens `/checkout-step-one.html` with **First Name**, **Last Name** and **Zip/Postal Code** fields. These are the only fields. |
| AC-03.2 | Empty First Name shows `Error: First Name is required`. |
| AC-03.3 | Empty Last Name shows `Error: Last Name is required`. |
| AC-03.4 | Empty Postal Code shows `Error: Postal Code is required`. |
| AC-03.5 | Fields are validated in the order First Name → Last Name → Postal Code; only the first error is shown. |
| AC-03.6 | **Cancel** returns to the cart without losing the items. |
| AC-03.7 | With all three fields filled, **Continue** opens `/checkout-step-two.html`. |

## US-04 Checkout: Overview

*As a shopper, I want to see my order and its total before I confirm.*

| AC | Acceptance criterion |
|---|---|
| AC-04.1 | The overview lists the cart items with quantity, name and price. |
| AC-04.2 | It shows fixed **Payment Information** (`SauceCard #31337`) and **Shipping Information** (`Free Pony Express Delivery!`). There is no payment entry form. |
| AC-04.3 | **Item total** = sum of the item prices. |
| AC-04.4 | **Tax** = 8% of the item total, rounded to 2 decimals. |
| AC-04.5 | **Total** = Item total + Tax. |
| AC-04.6 | **Cancel** returns to the product list (not to the cart) and keeps the cart. |
| AC-04.7 | **Finish** completes the order. |

## US-05 Checkout: Complete

*As a shopper, I want a confirmation so that I know my order went through.*

| AC | Acceptance criterion |
|---|---|
| AC-05.1 | `/checkout-complete.html` shows **Thank you for your order!** and a dispatch message. |
| AC-05.2 | The cart is empty after the order (no badge). |
| AC-05.3 | **Back Home** returns to the product list. |

---

## Observations (real behaviour, not requirements)

| ID | Observation | Why it matters |
|---|---|---|
| OBS-01 | Checkout can be started and finished with an **empty cart**; the overview shows `Item total: $0` and the order is "completed". | In a real shop this is a defect. Tests document it as a known gap rather than asserting it as correct. |
| OBS-02 | The Postal Code field accepts any text (letters, symbols); there is no format or length check. | Boundary/format tests can only assert "accepted", not "rejected". |
| OBS-03 | Login values are not trimmed: `standard_user ` (trailing space) is refused. | Useful negative case. |
| OBS-04 | `problem_user`: characters typed into **Last Name** land in **First Name** (which ends up as the last typed character); Last Name stays empty, so step one fails with `Error: Last Name is required`. The **Remove** button on the product list does not work for this user. | Known seeded defects. |
| OBS-05 | `error_user`: Last Name does not keep typed text, yet **Continue** still opens the overview (validation bypassed); **Finish** leaves the user on the overview. | Known seeded defects. |
| OBS-06 | Fields that contain only spaces pass step one: `" "` in all three fields opens the overview. | Missing negative case: "required" is checked as "not empty", not "not blank". |

## Change log

| Version | Change | Found by |
|---|---|---|
| 1.0 | First version, used as input for prompt v2. | — |
| 1.1 | AC-01.6 now names all checkout pages (step one, step two, complete); all five paths were checked. | Verifying AI-07..09 on the site |
| 1.1 | OBS-04 and OBS-05 made precise (exact symptoms). | Verifying AI-40, AI-41 |
| 1.1 | OBS-06 added (blank values accepted). Neither AI version proposed this case. | Reviewer, while checking AC-03.2..03.4 |