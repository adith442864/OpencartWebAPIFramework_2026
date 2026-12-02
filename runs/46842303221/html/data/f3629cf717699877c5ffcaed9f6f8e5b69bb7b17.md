# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: loginpagefix.spec.ts >> login to app with invalid credentials with fixture data
- Location: tests/loginpagefix.spec.ts:54:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('textbox', { name: 'E-Mail Address' })

```

# Test source

```ts
  1  | import { Locator, Page } from "@playwright/test";
  2  | import { BasePage } from "./BasePage.js";
  3  | import { RegisterPage } from "./RegisterPage.js";
  4  | 
  5  | export class LoginPage extends BasePage {
  6  | 
  7  |     //1. private Locators:
  8  |     private readonly emailId: Locator;
  9  |     private readonly password: Locator;
  10 |     private readonly loginBtn: Locator;
  11 |     private readonly forgottenPasswordLink: Locator;
  12 |     private readonly loginErrorMessage: Locator;
  13 |     private readonly registerLink: Locator;
  14 | 
  15 |     //2. constructor of the page class: init the locators:
  16 |     constructor(page: Page) {
  17 |         super(page);
  18 |         this.emailId = page.getByRole('textbox', { name: 'E-Mail Address' });
  19 |         this.password = page.getByRole('textbox', { name: 'Password' });
  20 |         this.loginBtn = page.getByRole('button', { name: 'Login' });
  21 |         this.forgottenPasswordLink = page.getByRole('link', { name: 'Forgotten Password' }).first();
  22 |         this.loginErrorMessage = page.locator('.alert.alert-danger.alert-dismissible');
  23 |         this.registerLink = page.getByRole('link', { name: 'Register' });
  24 |     }
  25 | 
  26 |     //3. public page actions(methods) / behaviour: Encapsulation
  27 |     async goToLoginPage(baseURL?: string): Promise<void> {
  28 |         await this.page.goto((baseURL ?? '') + 'opencart/index.php?route=account/login');
  29 |     }
  30 | 
  31 |     async navigateToRegisterPage(): Promise<RegisterPage> {
  32 |         await this.registerLink.click();
  33 |         return new RegisterPage(this.page);
  34 |     }
  35 | 
  36 |     async isForgottenPwdLinkExist(): Promise<boolean> {
  37 |         return await this.forgottenPasswordLink.isVisible();
  38 |     }
  39 | 
  40 |     async doLogin(username: string, password: string): Promise<void> {
  41 |         console.log(`app user creds: ${username} - ${password}`);
> 42 |         await this.emailId.fill(username);
     |                            ^ Error: locator.fill: Test timeout of 60000ms exceeded.
  43 |         await this.password.fill(password);
  44 |         await this.loginBtn.click();
  45 |     }
  46 | 
  47 |     async isInvalidLoginErrorDisplayed(): Promise<boolean> {
  48 |         await this.loginErrorMessage.waitFor({ state: 'visible' });
  49 |         return await this.loginErrorMessage.isVisible();
  50 | 
  51 |     }
  52 | 
  53 | }
```