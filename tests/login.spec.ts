import { test, expect } from './fixtures';

// Final test cases FT-01..FT-07 and FT-09 (see final-test-cases/checkout-test-cases.md).

test.describe('US-01 Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('FT-01 valid login opens the product list [AC-01.1]', async ({ loginPage, inventory }) => {
    await loginPage.login('standard_user');
    await inventory.expectLoaded();
  });

  const refused = [
    { id: 'FT-02', ac: 'AC-01.2', title: 'empty username', user: '', password: 'secret_sauce', message: 'Epic sadface: Username is required' },
    { id: 'FT-03', ac: 'AC-01.3', title: 'empty password', user: 'standard_user', password: '', message: 'Epic sadface: Password is required' },
    { id: 'FT-04', ac: 'AC-01.4', title: 'wrong password', user: 'standard_user', password: 'wrong_pw_xyz', message: 'Epic sadface: Username and password do not match any user in this service' },
    { id: 'FT-05', ac: 'AC-01.4', title: 'unknown username', user: 'no_such_user', password: 'secret_sauce', message: 'Epic sadface: Username and password do not match any user in this service' },
    { id: 'FT-06', ac: 'AC-01.5', title: 'locked-out user', user: 'locked_out_user', password: 'secret_sauce', message: 'Epic sadface: Sorry, this user has been locked out.' },
  ];

  for (const c of refused) {
    test(`${c.id} login is refused: ${c.title} [${c.ac}]`, async ({ page, loginPage }) => {
      await loginPage.login(c.user, c.password);
      await loginPage.expectError(c.message);
      await expect(page).toHaveURL(/saucedemo\.com\/$/);
    });
  }

  test('FT-09 logout returns to login and blocks protected pages [AC-01.8]', async ({ page, loginPage, inventory }) => {
    await loginPage.login('standard_user');
    await inventory.expectLoaded();
    await inventory.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goto('/inventory.html');
    await loginPage.expectError("Epic sadface: You can only access '/inventory.html' when you are logged in.");
  });
});

test.describe('FT-07 protected pages without login [AC-01.6]', () => {
  const protectedPaths = ['/inventory.html', '/cart.html', '/checkout-step-one.html', '/checkout-step-two.html', '/checkout-complete.html'];

  for (const path of protectedPaths) {
    test(`FT-07 ${path} redirects to the login page`, async ({ page, loginPage }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await loginPage.expectError(`Epic sadface: You can only access '${path}' when you are logged in.`);
    });
  }
});
