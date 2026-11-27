import { test, expect, SHOPPER } from './fixtures';

// These tests pin down CURRENT behaviour that the review classified as a product gap
// (spec observations OBS-01 and OBS-06). They pass today on purpose. If the site is fixed,
// they fail and tell us to turn them into normal negative tests.

test.beforeEach(async ({ loginPage, inventory }) => {
  await loginPage.open();
  await loginPage.login('standard_user');
  await inventory.expectLoaded();
});

test('FT-29 blank (space-only) values pass step one [OBS-06]', async ({ cart, information, overview }) => {
  test.info().annotations.push({ type: 'known gap', description: 'Required fields accept whitespace-only input' });
  await cart.open();
  await cart.checkoutButton.click();
  await information.submit(' ', ' ', ' ');
  await overview.expectLoaded();
});

test('FT-40 an empty cart can be checked out [OBS-01]', async ({ page, cart, information, overview }) => {
  test.info().annotations.push({ type: 'known gap', description: 'Order with zero items is accepted' });
  await cart.open();
  await expect(cart.items).toHaveCount(0);
  await cart.checkoutButton.click();
  await information.submit(SHOPPER.first, SHOPPER.last, SHOPPER.postal);
  await expect(overview.itemTotal).toHaveText('Item total: $0');
  await expect(overview.total).toHaveText('Total: $0.00');
  await overview.finishButton.click();
  await expect(page).toHaveURL(/\/checkout-complete\.html$/);
});
