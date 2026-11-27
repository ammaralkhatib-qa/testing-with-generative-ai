// Checks the factual claims made in the AI output against the live site and writes
// review/site-facts.json. The review log cites these facts as its evidence.
// Run: node review/verify-claims.mjs
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const BASE = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';
const facts = { checkedAt: new Date().toISOString(), base: BASE };

const browser = await chromium.launch();
const sel = (id) => `[data-test="${id}"]`;

async function freshPage() {
  const context = await browser.newContext();
  return context.newPage();
}

async function login(page, username, password = PASSWORD) {
  await page.goto(BASE);
  await page.fill(sel('username'), username);
  await page.fill(sel('password'), password);
  await page.click(sel('login-button'));
}

async function errorText(page) {
  const error = page.locator(sel('error'));
  return (await error.count()) ? (await error.textContent()).trim() : null;
}

async function toStepOne(page, products = ['sauce-labs-backpack']) {
  for (const p of products) await page.click(sel(`add-to-cart-${p}`));
  await page.click(sel('shopping-cart-link'));
  await page.click(sel('checkout'));
}

async function fillInfo(page, first, last, zip) {
  await page.fill(sel('firstName'), first);
  await page.fill(sel('lastName'), last);
  await page.fill(sel('postalCode'), zip);
  await page.click(sel('continue'));
}

async function overviewTotals(page) {
  return {
    itemTotal: (await page.textContent(sel('subtotal-label'))).trim(),
    tax: (await page.textContent(sel('tax-label'))).trim(),
    total: (await page.textContent(sel('total-label'))).trim(),
  };
}

// --- Login messages -------------------------------------------------------
{
  const page = await freshPage();
  const cases = {
    emptyUsername: ['', PASSWORD],
    emptyPassword: ['standard_user', ''],
    wrongPassword: ['standard_user', 'wrong_pw_xyz'],
    unknownUser: ['no_such_user', PASSWORD],
    lockedOut: ['locked_out_user', PASSWORD],
    trailingSpaceUsername: ['standard_user ', PASSWORD],
    upperCaseUsername: ['STANDARD_USER', PASSWORD],
  };
  facts.login = {};
  for (const [name, [u, p]] of Object.entries(cases)) {
    await login(page, u, p);
    facts.login[name] = { url: page.url(), error: await errorText(page) };
  }
  await page.click(sel('error-button'));
  facts.login.errorAfterCloseX = await errorText(page);
  await page.context().close();
}

// --- Direct access without login ------------------------------------------
{
  const page = await freshPage();
  facts.directAccess = {};
  for (const path of ['/inventory.html', '/cart.html', '/checkout-step-one.html', '/checkout-step-two.html', '/checkout-complete.html']) {
    await page.goto(BASE + path);
    await page.waitForURL(BASE + '/');
    facts.directAccess[path] = { url: page.url(), error: await errorText(page) };
  }
  await page.context().close();
}

// --- Product list, cart, logout persistence ---------------------------------
{
  const page = await freshPage();
  await login(page, 'standard_user');
  facts.inventory = {
    url: page.url(),
    title: (await page.textContent(sel('title'))).trim(),
    products: await page.$$eval(sel('inventory-item'), (items) =>
      items.map((i) => ({
        name: i.querySelector('[data-test="inventory-item-name"]').textContent,
        price: i.querySelector('[data-test="inventory-item-price"]').textContent,
        button: i.querySelector('button').textContent,
      })),
    ),
  };
  await page.click(sel('add-to-cart-sauce-labs-backpack'));
  await page.click(sel('add-to-cart-sauce-labs-bike-light'));
  facts.cart = { badgeAfterTwoAdds: await page.textContent(sel('shopping-cart-badge')) };
  await page.click(sel('remove-sauce-labs-bike-light'));
  facts.cart.badgeAfterRemove = await page.textContent(sel('shopping-cart-badge'));
  await page.click(sel('remove-sauce-labs-backpack'));
  facts.cart.badgeVisibleAtZero = await page.locator(sel('shopping-cart-badge')).isVisible();

  await page.click(sel('add-to-cart-sauce-labs-backpack'));
  await page.click('#react-burger-menu-btn');
  await page.click(sel('logout-sidebar-link'));
  facts.logout = { url: page.url() };
  await page.goto(BASE + '/inventory.html');
  facts.logout.directAccessAfterLogout = await errorText(page);
  await login(page, 'standard_user');
  await page.waitForURL('**/inventory.html');
  await page.waitForSelector(sel('inventory-list'));
  facts.logout.badgeAfterReLogin = (await page.locator(sel('shopping-cart-badge')).count())
    ? await page.textContent(sel('shopping-cart-badge'))
    : null;
  await page.context().close();
}

// --- Checkout step one ------------------------------------------------------
{
  const page = await freshPage();
  await login(page, 'standard_user');
  await toStepOne(page);
  facts.stepOne = {
    url: page.url(),
    visibleInputs: await page.$$eval('form input:not([type=submit])', (els) =>
      els.filter((e) => e.offsetParent !== null).map((e) => e.getAttribute('data-test')),
    ),
    placeholders: await page.$$eval('form input:not([type=submit])', (els) => els.map((e) => e.placeholder)),
  };
  const combos = {
    allEmpty: ['', '', ''],
    emptyFirst: ['', 'Testlast', '00000'],
    emptyLast: ['Testfirst', '', '00000'],
    emptyPostal: ['Testfirst', 'Testlast', ''],
    onlyFirst: ['Testfirst', '', ''],
    whitespaceOnly: [' ', ' ', ' '],
  };
  facts.stepOne.validation = {};
  for (const [name, [f, l, z]] of Object.entries(combos)) {
    await fillInfo(page, f, l, z);
    await page.waitForTimeout(300);
    const url = page.url();
    facts.stepOne.validation[name] = { url, error: url.includes('step-one') ? await errorText(page) : null };
    if (page.url().includes('step-two')) await page.goBack();
  }
  await page.click(sel('cancel'));
  await page.waitForURL('**/cart.html');
  await page.waitForSelector(sel('cart-list'));
  facts.stepOne.cancel = {
    url: page.url(),
    cartItems: await page.locator(sel('inventory-item')).count(),
  };
  await page.click(sel('checkout'));
  await fillInfo(page, 'Testfirst', 'Testlast', 'ab#!-');
  facts.stepOne.symbolPostalCode = { url: page.url() };
  await page.context().close();
}

// --- Overview, totals, finish, back -------------------------------------------
{
  const page = await freshPage();
  await login(page, 'standard_user');
  await toStepOne(page, ['sauce-labs-bike-light']);
  await fillInfo(page, 'Testfirst', 'Testlast', '00000');
  facts.overview = { oneItem999: await overviewTotals(page) };
  facts.overview.paymentInfo = (await page.textContent(sel('payment-info-value'))).trim();
  facts.overview.shippingInfo = (await page.textContent(sel('shipping-info-value'))).trim();
  facts.overview.inputsOnPage = await page.locator('input:not([type=submit])').count();
  await page.click(sel('cancel'));
  facts.overview.cancel = {
    url: page.url(),
    badge: await page.textContent(sel('shopping-cart-badge')),
  };
  await page.click(sel('add-to-cart-sauce-labs-backpack'));
  await page.click(sel('shopping-cart-link'));
  await page.click(sel('checkout'));
  await fillInfo(page, 'Testfirst', 'Testlast', '00000');
  facts.overview.backpackPlusBikeLight = await overviewTotals(page);
  await page.click(sel('finish'));
  facts.complete = {
    url: page.url(),
    title: (await page.textContent(sel('title'))).trim(),
    header: (await page.textContent(sel('complete-header'))).trim(),
    text: (await page.textContent(sel('complete-text'))).trim(),
    hasImage: await page.locator('img.pony_express').isVisible(),
    badgeVisible: await page.locator(sel('shopping-cart-badge')).isVisible(),
  };
  await page.goBack();
  facts.complete.browserBack = {
    url: page.url(),
    badgeVisible: await page.locator(sel('shopping-cart-badge')).isVisible(),
  };
  await page.goForward();
  await page.click(sel('back-to-products'));
  facts.complete.backHomeUrl = page.url();
  await page.context().close();
}

// --- Empty cart checkout ------------------------------------------------------
{
  const page = await freshPage();
  await login(page, 'standard_user');
  await page.click(sel('shopping-cart-link'));
  await page.click(sel('checkout'));
  facts.emptyCart = { stepOneUrl: page.url() };
  await fillInfo(page, 'Testfirst', 'Testlast', '00000');
  facts.emptyCart.totals = await overviewTotals(page);
  await page.click(sel('finish'));
  facts.emptyCart.afterFinishUrl = page.url();
  await page.context().close();
}

// --- Seeded-defect users ------------------------------------------------------
for (const user of ['problem_user', 'error_user']) {
  const page = await freshPage();
  await login(page, user);
  const result = {};
  await page.click(sel('add-to-cart-sauce-labs-backpack'));
  await page.click(sel('add-to-cart-sauce-labs-bike-light'));
  result.badgeAfterTwoAdds = (await page.locator(sel('shopping-cart-badge')).count())
    ? await page.textContent(sel('shopping-cart-badge'))
    : null;
  const removeBackpack = page.locator(sel('remove-sauce-labs-backpack'));
  if (await removeBackpack.count()) {
    await removeBackpack.click();
    result.badgeAfterRemovingBackpack = await page.textContent(sel('shopping-cart-badge')).catch(() => null);
  }
  await page.click(sel('shopping-cart-link'));
  await page.click(sel('checkout'));
  await page.locator(sel('firstName')).pressSequentially('Testfirst');
  await page.locator(sel('lastName')).pressSequentially('Testlast');
  await page.locator(sel('postalCode')).pressSequentially('00000');
  result.valuesAfterTyping = {
    firstName: await page.inputValue(sel('firstName')),
    lastName: await page.inputValue(sel('lastName')),
    postalCode: await page.inputValue(sel('postalCode')),
  };
  await page.click(sel('continue'));
  result.afterContinue = { url: page.url(), error: await errorText(page) };
  if (page.url().includes('step-two')) {
    await page.click(sel('finish'));
    await page.waitForTimeout(1000);
    result.afterFinishUrl = page.url();
  }
  facts[user] = result;
  await page.context().close();
}

// --- Slow login -------------------------------------------------------------
{
  const page = await freshPage();
  const start = Date.now();
  await login(page, 'performance_glitch_user');
  await page.waitForURL('**/inventory.html');
  facts.performanceGlitchLoginMs = Date.now() - start;
  await page.context().close();
}

await browser.close();
writeFileSync(new URL('./site-facts.json', import.meta.url), JSON.stringify(facts, null, 2) + '\n');
console.log(JSON.stringify(facts, null, 2));
