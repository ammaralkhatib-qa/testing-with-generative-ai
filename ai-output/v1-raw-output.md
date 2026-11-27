# AI output — prompt v1 (raw, unedited)

> **Generated with Claude (Anthropic).** Model: Claude Sonnet, fresh session, no browsing and no tools,
> 27-Nov-2026. Input: [`../prompts/v1-test-design.md`](../prompts/v1-test-design.md) only.
> This file is kept exactly as returned (only this header was added). It is **not** reviewed —
> see [`../review/v1-review-notes.md`](../review/v1-review-notes.md).

---

## Swag Labs (saucedemo.com) - Checkout Flow Test Cases

Test data: valid users `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`; password `secret_sauce`.

| ID | Title | Steps | Expected result |
|----|-------|-------|-----------------|
| TC-01 | Login with valid credentials | 1. Open https://www.saucedemo.com. 2. Enter `standard_user` / `secret_sauce`. 3. Click Login. | User lands on the Products page (/inventory.html) showing 6 products, the cart icon and the burger menu. |
| TC-02 | Login with wrong password | 1. Open the login page. 2. Enter `standard_user` / `wrong_pw`. 3. Click Login. | The user stays on the login page. Error: "Epic sadface: Username and password do not match any user in this service". |
| TC-03 | Login with locked-out user | 1. Enter `locked_out_user` / `secret_sauce`. 2. Click Login. | Error: "Epic sadface: Sorry, this user has been locked out." No login. |
| TC-04 | Login with empty username | 1. Leave Username empty. 2. Enter password. 3. Click Login. | Error: "Epic sadface: Username is required". |
| TC-05 | Login with empty password | 1. Enter `standard_user`. 2. Leave Password empty. 3. Click Login. | Error: "Epic sadface: Password is required". |
| TC-06 | Direct access to inventory without login | 1. In a new session, open /inventory.html directly. | The user is redirected to the login page. Error: "Epic sadface: You can only access '/inventory.html' when you are logged in." |
| TC-07 | Add a single product to the cart | 1. Log in as `standard_user`. 2. Click "Add to cart" on Sauce Labs Backpack. | The button changes to "Remove". The cart badge shows 1. |
| TC-08 | Add multiple products to the cart | 1. Log in. 2. Add Backpack, Bike Light and Bolt T-Shirt. 3. Open the cart. | The badge shows 3. The cart lists the 3 items with correct names, prices and quantity 1. |
| TC-09 | Remove a product from the Products page | 1. Add 2 products. 2. Click "Remove" on one. | The button reverts to "Add to cart". The badge shows 1. |
| TC-10 | Remove a product in the cart page | 1. Add 2 products. 2. Open the cart. 3. Click Remove on one item. | The item disappears from the list. The badge is updated. |
| TC-11 | Add a product from the product detail page | 1. Click a product name. 2. Click "Add to cart". 3. Open the cart. | The product is in the cart. The detail-page button shows "Remove". |
| TC-12 | Cart persists after navigation | 1. Add 2 products. 2. Click "Continue Shopping". 3. Reopen the cart. | The cart still holds both items. |
| TC-13 | Start checkout with an empty cart | 1. Log in with no items. 2. Open the cart. 3. Click Checkout. | Expected (business rule): checkout is blocked. Note: the demo app currently allows continuing, so log this as a defect or observation. |
| TC-14 | Checkout - enter valid customer information | 1. Add a product. 2. Cart > Checkout. 3. Enter First Name "John", Last Name "Doe", Zip "11118". 4. Click Continue. | The user moves to "Checkout: Overview" (step two). |
| TC-15 | Checkout - empty first name | 1. On the information page, leave First Name empty and fill the rest. 2. Click Continue. | Error: "Error: First Name is required". The user stays on the page. |
| TC-16 | Checkout - empty last name | 1. Leave Last Name empty. 2. Click Continue. | Error: "Error: Last Name is required". |
| TC-17 | Checkout - empty postal code | 1. Leave Zip empty. 2. Click Continue. | Error: "Error: Postal Code is required". |
| TC-18 | Checkout - all fields empty | 1. Click Continue with all fields empty. | Error: "Error: First Name is required" (first failing validation). |
| TC-19 | Cancel on the information page | 1. Click Cancel. | The user returns to the cart with the items intact. |
| TC-20 | Verify the order overview | 1. Add Backpack (29.99) and Bike Light (9.99). 2. Complete the information step. | The overview lists both items with the right quantities and prices. Item total is $39.98, tax is 8% ($3.20), and total is $43.18. Payment info "SauceCard #31337" and shipping info "Free Pony Express Delivery!" are shown. |
| TC-21 | Cancel on the overview page | 1. On the overview, click Cancel. | The user returns to the Products page. The cart items are retained. |
| TC-22 | Complete the order (end-to-end happy path) | 1. Log in. 2. Add a product. 3. Cart > Checkout. 4. Enter valid info > Continue. 5. Click Finish. | The "Checkout: Complete!" page shows "Thank you for your order!" and the pony express image. The cart badge is cleared. |
| TC-23 | Back Home after the order | 1. After TC-22, click "Back Home". | The user lands on the Products page with an empty cart (no badge). |
| TC-24 | Logout during a shopping session | 1. Add an item. 2. Open the menu > Logout. | The user returns to the login page. |
| TC-25 | Cart after logout and login | 1. Add an item. 2. Logout. 3. Log in again. | The cart state is checked against the expected behaviour (items kept in the demo). Document the result. |
| TC-26 | Browser Back after order completion | 1. Complete an order. 2. Press the browser Back button. | The order cannot be re-submitted. The user sees the overview or a safe page and no duplicate order is created. |
| TC-27 | Special characters and long values in checkout fields | 1. Enter `<script>alert(1)</script>` as First Name, a 256-char Last Name, and letters as Zip. 2. Click Continue. | No script executes. The input is handled safely. Record whether the app validates the Zip format (the demo may accept it). |
| TC-28 | Product sorting does not break the cart | 1. Sort by "Price (low to high)". 2. Add the first item. 3. Check the cart. | The correct product (the cheapest, Onesie $7.99) is in the cart. |
| TC-29 | Checkout with problem_user | 1. Log in as `problem_user`. 2. Add products. 3. Checkout with valid data. | Expected: normal flow. Known demo defects (wrong images, Remove button not working, last name not accepted) are logged as failures. |
| TC-30 | Checkout with performance_glitch_user | 1. Log in as `performance_glitch_user`. 2. Run the full flow to Finish. | The flow completes. Login and page loads are slow but within an acceptable timeout. The order is successful. |

Notes: TC-01, TC-07, TC-14 and TC-22 are the priority smoke set. TC-13, TC-25, TC-27, TC-29 and TC-30 depend on demo-site quirks, so confirm the expected result with the product owner before treating them as hard pass/fail.
