

import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class HomePage extends BasePage {
  

  //private Locators:
  private readonly logoutLink: Locator;
  private readonly headers:Locator;
  private readonly search: Locator;
  private readonly searchIcon: Locator;
 

  //2. const..of the class: init the locators
  constructor(page: Page) {
    super(page);
    this.logoutLink = page.getByRole('complementary').getByRole('link', { name: 'Logout', exact: true });
    this.headers = page.getByRole('heading',{level: 2});
    this.search = page.getByRole('textbox', { name: 'Search' });
    this.searchIcon = page.locator('div#search button');
  }

  //3. Methods to interact with the page elements

  async getHomePageTitle(): Promise<string> {
  return this.page.title();
  }

  async isLogoutLinkExist(): Promise<boolean> {
    await this.logoutLink.waitFor({ state: 'visible' });
    return await this.logoutLink.isVisible();
  }

  async getHomePageHeaders(): Promise<string[]> {
  return await this.headers.allInnerTexts();
  }

  async isSearchBoxVisible(): Promise<boolean> {
    await this.search.waitFor({ state: 'visible' });
    return await this.search.isVisible();
  }

  async doSearch(searchKey:string):Promise<void> {
    console.log(`Searching for: ${searchKey}`);
    // The search button relies on JavaScript initialized when the page loads.
    await this.page.waitForLoadState('load');
    await this.search.fill(searchKey);
    await Promise.all([
      this.page.waitForURL(url =>
        url.searchParams.get('route') === 'product/search' &&
        url.searchParams.get('search') === searchKey,
        { waitUntil: 'domcontentloaded' }
      ),
      this.searchIcon.click()
    ]);
  }


}