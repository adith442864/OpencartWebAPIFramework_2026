# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: loginpagefix.spec.ts >> @regression forgot pwd link exist test
- Location: tests/loginpagefix.spec.ts:25:1

# Error details

```
Error: expect(received).toBeTruthy()

Received: false
```

# Test source

```ts
  1   | import { CsvHelper } from '../src/utils/CsvHelper';
  2   | import { ExcelHelper } from '../src/utils/ExcelHelper';
  3   | import { JsonHelper } from '../src/utils/JsonHelper';
  4   | 
  5   | 
  6   | import { test, expect } from '../src/fixtures/pagefixtures';
  7   | import * as allure from "allure-js-commons";
  8   | // import { meta, log, testData } from 'reporting-labs';
  9   | 
  10  | test.beforeEach(async ({ loginPage }) => {
  11  |     await loginPage.goToLoginPage();
  12  | });
  13  | 
  14  | //AAA
  15  | test('@smoke login page title test', async ({ loginPage }) => {
  16  |     // meta({ priority: 'P2', severity: 'minor', owner: 'Naveen', story: 'US101', epic: 'ep300', feature: 'F30', issue: 'bug34' });
  17  | 
  18  |     let pageTitle = await loginPage.getPageTitle();
  19  |     console.log('Login page title : ', pageTitle);
  20  | 
  21  |     // await log('Login page title : ', pageTitle);
  22  |     expect(pageTitle).toBe('Account Login');
  23  | });
  24  | 
  25  | test('@regression forgot pwd link exist test', async ({ loginPage }) => {
  26  |     // meta({ priority: 'P1', severity: 'critical', owner: 'Himanshu', story: 'US102', epic: 'ep300', feature: 'F31', issue: 'bug35' });
  27  | 
> 28  |     expect(await loginPage.isForgottenPwdLinkExist()).toBeTruthy();
      |                                                       ^ Error: expect(received).toBeTruthy()
  29  | });
  30  | 
  31  | test('@regression user is able to login to app with valid credentials', async ({ loginPage, homePage }) => {
  32  |     await allure.suite("Login Tests");
  33  |     await allure.severity("critical");
  34  |     await allure.feature("Authentication");
  35  |     await allure.story("Valid Login");
  36  |     await allure.description("Verify user can login with valid credentials");
  37  | 
  38  |     await allure.step("Login with valid creds", async () => {
  39  |         await loginPage.doLogin(process.env.USERNAME!, process.env.PASSWORD!);
  40  |     });
  41  | 
  42  |     await allure.step("Verify logout link is visible", async () => {
  43  |         expect.soft(await homePage.isLogoutLinkExist()).toBeTruthy();
  44  |     });
  45  | 
  46  |     await allure.step("Verify logout home page title is visible", async () => {
  47  |         expect.soft(await homePage.getHomePageTitle()).toBe('My Account');
  48  |     });
  49  | 
  50  | });
  51  | 
  52  | 
  53  | //DD_0: using test data from fixtures: sequence run
  54  | test(`login to app with invalid credentials with fixture data`, async ({ loginPage, testData }) => {
  55  |     for (let row of testData) {
  56  |         await loginPage.doLogin(row.username, row.password);
  57  |         expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
  58  | 
  59  |     }
  60  | });
  61  | 
  62  | 
  63  | 
  64  | let testCSVData = CsvHelper.readCsv('data/logindata.csv', '\t');
  65  | for (let row of testCSVData) {
  66  |     test(`@regression login to app with invalid credentials with CSV data - ${row.username} - ${row.password}`, async ({ loginPage, homePage }) => {
  67  |         await loginPage.doLogin(row.username, row.password);
  68  |         expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
  69  |     });
  70  | };
  71  | 
  72  | //cons:
  73  | //1. maintenance
  74  | //2. MS Licenses
  75  | //DD_2: read xlsx data directly fromn the excel file and loop the test method row wise...
  76  | let testExcelData = ExcelHelper.readExcel('data/opencarttestdata.xlsx', 'login');
  77  | for (let row of testExcelData) {
  78  |     test(`login to app with invalid credentials with Excel Data - ${row.username} - ${row.password} `, async ({ loginPage, homePage }) => {
  79  |         await loginPage.doLogin(row.username, row.password);
  80  |         expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
  81  |     });
  82  | };
  83  | 
  84  | //Pros:
  85  | //1. inbuilt method: parse, lightweight, smaller data source
  86  | //DD_3: read JSON data directly fromn the JSON file and loop the test method row wise...
  87  | let testJSONData = JsonHelper.readJson('data/logindata.json');
  88  | for (let row of testJSONData) {
  89  |     test(`login to app with invalid credentials with JSON Data - ${row.username} - ${row.password} `, async ({ loginPage, homePage }) => {
  90  |         await loginPage.doLogin(row.username, row.password);
  91  |         expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
  92  |     });
  93  | };
  94  | 
  95  | 
  96  | //common features test:
  97  | test('@smoke App logo exists on Login Page', async ({ basePage }) => {
  98  |     expect(await basePage.isLogoVisible()).toBeTruthy();
  99  | });
  100 | 
  101 | test('@smoke Search Box exists on Login Page', async ({ homePage }) => {
  102 |     expect(await homePage.isSearchBoxVisible()).toBeTruthy();
  103 | });
  104 | 
  105 | test('@smoke Cart exists on Login Page', async ({ basePage }) => {
  106 |     expect(await basePage.isCartButtonVisible()).toBeTruthy();
  107 | });
  108 | 
  109 | test('@smoke Footers exists on Login Page', async ({ basePage }) => {
  110 |     expect(await basePage.getPageFootersCount()).toBe(16);
  111 | });
```