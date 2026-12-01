# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: loginpagefix.spec.ts >> @smoke App logo exists on Login Page
- Location: tests/loginpagefix.spec.ts:97:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.waitFor: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('img', { name: 'naveenopencart' }) to be visible

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - heading "504 Gateway Time-out" [level=1] [ref=e3]
  - separator [ref=e4]
  - generic [ref=e5]: nginx
```

# Test source

```ts
  1  | import { Page, Locator } from "@playwright/test";
  2  | 
  3  | 
  4  | export class BasePage {
  5  | 
  6  |     protected readonly page: Page;
  7  | 
  8  |     //common locators across all pages:
  9  |     protected readonly logo: Locator;
  10 |     protected readonly footerLinks: Locator;
  11 |     protected readonly currency: Locator;
  12 |     protected readonly cartButton: Locator;
  13 | 
  14 |     constructor(page: Page) {
  15 |         this.page = page;
  16 |         this.logo = page.getByRole('img', { name: 'naveenopencart' });
  17 |         this.currency = page.locator('#form-currency');
  18 |         this.cartButton = page.locator('div#cart button');
  19 |         this.footerLinks = page.locator('footer a');
  20 |     }
  21 | 
  22 |     //App common features/actions: footer, logo, search
  23 | 
  24 |     async isLogoVisible(): Promise<boolean> {
> 25 |         await this.logo.waitFor({ state: 'visible' });
     |                         ^ Error: locator.waitFor: Test timeout of 60000ms exceeded.
  26 |         return await this.logo.isVisible();
  27 |     }
  28 | 
  29 |     async isCurrencyVisible(): Promise<boolean> {
  30 |         await this.currency.waitFor({ state: 'visible' });
  31 |         return await this.currency.isVisible();
  32 |     }
  33 | 
  34 |     async isCartButtonVisible(): Promise<boolean> {
  35 |         await this.cartButton.first().waitFor({ state: 'visible' });
  36 |         return await this.cartButton.first().isVisible();
  37 |     }
  38 | 
  39 |     async getPageFootersCount(): Promise<number> {
  40 |         await this.footerLinks.first().waitFor({ state: 'visible' });
  41 |         return await this.footerLinks.count();
  42 |     }
  43 | 
  44 |     async getPageFooters(): Promise<string[]> {
  45 |         await this.footerLinks.waitFor({ state: 'visible' });
  46 |         return await this.footerLinks.allInnerTexts();
  47 |     }
  48 | 
  49 | 
  50 |     //page level generic methods:
  51 |     async getPageTitle(): Promise<string> {
  52 |         return await this.page.title();
  53 |     }
  54 | 
  55 | 
  56 |     getPageCurrenURL(): string {
  57 |         return this.page.url();
  58 |     }
  59 | 
  60 | 
  61 |     async waitForPageLoad() {
  62 |         await this.page.waitForLoadState('load');
  63 |     }
  64 | 
  65 |     async takeScreenshot(name: string) {
  66 |         return await this.page.screenshot({
  67 |             fullPage: true,
  68 |             path: `reports/screenshot/${name}.png`
  69 |         })
  70 |     }
  71 | 
  72 | 
  73 | }
```