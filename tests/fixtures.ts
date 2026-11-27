import { test as base } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage, CompletePage, InformationPage, OverviewPage } from './pages/CheckoutPages';

type Pages = {
  loginPage: LoginPage;
  inventory: InventoryPage;
  cart: CartPage;
  information: InformationPage;
  overview: OverviewPage;
  complete: CompletePage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventory: async ({ page }, use) => use(new InventoryPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  information: async ({ page }, use) => use(new InformationPage(page)),
  overview: async ({ page }, use) => use(new OverviewPage(page)),
  complete: async ({ page }, use) => use(new CompletePage(page)),
});

export { expect } from '@playwright/test';

/** Synthetic checkout data: no real personal data is used anywhere in this repo. */
export const SHOPPER = { first: 'Testfirst', last: 'Testlast', postal: '00000' } as const;
