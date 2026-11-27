import { expect, type Locator, type Page } from '@playwright/test';

/** Product slugs as used in the site's data-test ids, e.g. add-to-cart-sauce-labs-backpack. */
export type ProductSlug =
  | 'sauce-labs-backpack'
  | 'sauce-labs-bike-light'
  | 'sauce-labs-bolt-t-shirt'
  | 'sauce-labs-fleece-jacket'
  | 'sauce-labs-onesie';

export class InventoryPage {
  readonly title: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  addButton(product: ProductSlug) {
    return this.page.getByTestId(`add-to-cart-${product}`);
  }

  removeButton(product: ProductSlug) {
    return this.page.getByTestId(`remove-${product}`);
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.title).toHaveText('Products');
  }

  async add(...products: ProductSlug[]) {
    for (const product of products) await this.addButton(product).click();
  }

  async logout() {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}
