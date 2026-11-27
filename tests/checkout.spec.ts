import { test, expect, SHOPPER } from './fixtures';
import type { ProductSlug } from './pages/InventoryPage';

// Final test cases FT-13, FT-20..FT-23, FT-27, FT-32..FT-35, FT-37, FT-38
// (see final-test-cases/checkout-test-cases.md).

test.beforeEach(async ({ loginPage, inventory }) => {
  await loginPage.open();
  await loginPage.login('standard_user');
  await inventory.expectLoaded();
});

test('FT-13 add to cart switches the button to Remove and shows badge 1 [AC-02.2]', async ({ inventory }) => {
  await expect(inventory.cartBadge).toHaveCount(0);
  await inventory.add('sauce-labs-backpack');
  await expect(inventory.removeButton('sauce-labs-backpack')).toHaveText('Remove');
  await expect(inventory.cartBadge).toHaveText('1');
});

test.describe('US-03 Checkout: Your Information', () => {
  test.beforeEach(async ({ inventory, cart }) => {
    await inventory.add('sauce-labs-backpack');
    await cart.open();
    await cart.checkoutButton.click();
  });

  test('FT-20 checkout opens step one with exactly three fields [AC-03.1]', async ({ page, information }) => {
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(information.firstName).toHaveAttribute('placeholder', 'First Name');
    await expect(information.lastName).toHaveAttribute('placeholder', 'Last Name');
    await expect(information.postalCode).toHaveAttribute('placeholder', 'Zip/Postal Code');
    await expect(page.locator('form input:not([type="submit"])')).toHaveCount(3);
  });

  const missing = [
    { id: 'FT-21', ac: 'AC-03.2', field: 'First Name', first: '', last: SHOPPER.last, postal: SHOPPER.postal },
    { id: 'FT-22', ac: 'AC-03.3', field: 'Last Name', first: SHOPPER.first, last: '', postal: SHOPPER.postal },
    { id: 'FT-23', ac: 'AC-03.4', field: 'Postal Code', first: SHOPPER.first, last: SHOPPER.last, postal: '' },
  ];

  for (const c of missing) {
    test(`${c.id} empty ${c.field} is rejected [${c.ac}]`, async ({ information }) => {
      await information.submit(c.first, c.last, c.postal);
      await information.expectError(`Error: ${c.field} is required`);
    });
  }

  test('FT-27 valid information opens the overview [AC-03.7]', async ({ information, overview }) => {
    await information.submit(SHOPPER.first, SHOPPER.last, SHOPPER.postal);
    await overview.expectLoaded();
  });
});

test.describe('US-04 Checkout: Overview totals', () => {
  // Expected values were calculated by hand during the review and confirmed on the site
  // (review/site-facts.json). Hard-coded on purpose: the test must not re-implement the
  // formula it is checking.
  const orders: { id: string; ac: string; title: string; products: ProductSlug[]; itemTotal: string; tax: string; total: string }[] = [
    { id: 'FT-32', ac: 'AC-04.3', title: 'item total is the sum of two prices', products: ['sauce-labs-backpack', 'sauce-labs-bike-light'], itemTotal: '$39.98', tax: '$3.20', total: '$43.18' },
    { id: 'FT-33', ac: 'AC-04.4', title: 'tax rounds up ($9.99 x 8% = 0.7992)', products: ['sauce-labs-bike-light'], itemTotal: '$9.99', tax: '$0.80', total: '$10.79' },
    { id: 'FT-34', ac: 'AC-04.4', title: 'tax rounds down ($17.98 x 8% = 1.4384)', products: ['sauce-labs-bike-light', 'sauce-labs-onesie'], itemTotal: '$17.98', tax: '$1.44', total: '$19.42' },
    { id: 'FT-35', ac: 'AC-04.5', title: 'total is item total plus tax (three items)', products: ['sauce-labs-backpack', 'sauce-labs-bolt-t-shirt', 'sauce-labs-onesie'], itemTotal: '$53.97', tax: '$4.32', total: '$58.29' },
    { id: 'FT-43', ac: 'AC-04.3', title: 'item total of four items is shown with 2 decimals', products: ['sauce-labs-backpack', 'sauce-labs-bike-light', 'sauce-labs-bolt-t-shirt', 'sauce-labs-fleece-jacket'], itemTotal: '$105.96', tax: '$8.48', total: '$114.44' },
  ];

  for (const o of orders) {
    test(`${o.id} ${o.title} [${o.ac}]`, async ({ inventory, cart, information, overview }) => {
      if (o.id === 'FT-43') {
        // Real defect found while running this suite: the site shows "Item total: $105.96000000000001".
        test.fail(true, 'BUG-01 (docs/bug-reports.md): item total not rounded to 2 decimals');
      }
      await inventory.add(...o.products);
      await cart.open();
      await cart.checkoutButton.click();
      await information.submit(SHOPPER.first, SHOPPER.last, SHOPPER.postal);
      await overview.expectLoaded();

      await expect(overview.items).toHaveCount(o.products.length);
      const sum = (await overview.linePrices()).reduce((a, b) => a + b, 0);
      expect(`$${sum.toFixed(2)}`).toBe(o.itemTotal);
      await expect(overview.itemTotal).toHaveText(`Item total: ${o.itemTotal}`);
      await expect(overview.tax).toHaveText(`Tax: ${o.tax}`);
      await expect(overview.total).toHaveText(`Total: ${o.total}`);
    });
  }
});

test.describe('US-05 Checkout: Complete', () => {
  test.beforeEach(async ({ inventory, cart, information, overview }) => {
    await inventory.add('sauce-labs-backpack');
    await cart.open();
    await cart.checkoutButton.click();
    await information.submit(SHOPPER.first, SHOPPER.last, SHOPPER.postal);
    await overview.finishButton.click();
  });

  test('FT-37 finish shows the order confirmation [AC-04.7, AC-05.1]', async ({ page, complete }) => {
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(complete.title).toHaveText('Checkout: Complete!');
    await expect(complete.header).toHaveText('Thank you for your order!');
    await expect(complete.text).toHaveText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
    );
  });

  test('FT-38 cart is empty after the order [AC-05.2]', async ({ inventory, cart }) => {
    await expect(inventory.cartBadge).toHaveCount(0);
    await cart.open();
    await expect(cart.items).toHaveCount(0);
  });
});
