# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: loginpage.spec.ts >> login page title test
- Location: tests/loginpage.spec.ts:16:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Account Login"
Received: ""
```

# Test source

```ts
  1  | 
  2  | import { test, expect } from '@playwright/test';
  3  | import { LoginPage } from '../src/pages/LoginPage.js';
  4  | import { HomePage } from '../src/pages/HomePage.js';
  5  | 
  6  | let loginPage: LoginPage;
  7  | let homePage: HomePage;
  8  | 
  9  | test.beforeEach(async ({ page }) => {
  10 |   loginPage = new LoginPage(page);
  11 |   await loginPage.goToLoginPage();
  12 |   homePage = new HomePage(page);
  13 | });
  14 | 
  15 | 
  16 | test('login page title test', async ({ }) => {
  17 |   await loginPage.goToLoginPage();
  18 |   const pageTitle = await loginPage.getPageTitle();
  19 |   console.log(`Login page title is: ${pageTitle}`);
> 20 |   expect(pageTitle).toBe('Account Login');
     |                     ^ Error: expect(received).toBe(expected) // Object.is equality
  21 | 
  22 | });
  23 | 
  24 | test('forgot password link test', async ({  }) => {
  25 |   expect(await loginPage.isForgottenPwdLinkExist()).toBeTruthy();
  26 | });
  27 | 
  28 | test('verify login test', async ({  }) => {
  29 |   await loginPage.doLogin(process.env.USERNAME!, process.env.PASSWORD!);
  30 |   //one expect is pending.
  31 |   expect.soft(await homePage.isLogoutLinkExist()).toBeTruthy();
  32 |   expect.soft(await homePage.getHomePageTitle()).toBe('My Account');
  33 | 
  34 | });
```