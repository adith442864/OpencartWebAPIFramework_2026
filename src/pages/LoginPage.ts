import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage.js";
import { RegisterPage } from "./RegisterPage.js";

export class LoginPage extends BasePage {

    //1. private Locators:
    private readonly emailId: Locator;
    private readonly password: Locator;
    private readonly loginBtn: Locator;
    private readonly forgottenPasswordLink: Locator;
    private readonly loginErrorMessage: Locator;
    private readonly registerLink: Locator;

    //2. constructor of the page class: init the locators:
    constructor(page: Page) {
        super(page);
        this.emailId = page.getByRole('textbox', { name: 'E-Mail Address' });
        this.password = page.getByRole('textbox', { name: 'Password' });
        this.loginBtn = page.getByRole('button', { name: 'Login' });
        this.forgottenPasswordLink = page.getByRole('link', { name: 'Forgotten Password' }).first();
        this.loginErrorMessage = page.locator('.alert.alert-danger.alert-dismissible');
        this.registerLink = page.getByRole('link', { name: 'Register' });
    }

    //3. public page actions(methods) / behaviour: Encapsulation
    async goToLoginPage(baseURL?: string): Promise<void> {
        const loginPath = '/opencart/index.php?route=account/login';
        // Without an explicit URL, Playwright resolves the path against its configured baseURL.
        await this.page.goto(baseURL ? new URL(loginPath, baseURL).toString() : loginPath);
    }

    async navigateToRegisterPage(): Promise<RegisterPage> {
        await this.registerLink.click();
        return new RegisterPage(this.page);
    }

    async isForgottenPwdLinkExist(): Promise<boolean> {
        return await this.forgottenPasswordLink.isVisible();
    }

    async doLogin(username: string, password: string): Promise<void> {
        if (typeof username !== 'string' || typeof password !== 'string') {
            throw new Error('Login credentials are missing. Check the environment configuration.');
        }
        const loginURL = this.page.url();
        const maxAttempts = 3;
        const deadlockMessage = this.page.getByText(/Deadlock found when trying to get lock/i);

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            if (attempt > 1) {
                await this.page.goto(loginURL);
                // The original login may have established the session before the deadlock.
                if (new URL(this.page.url()).searchParams.get('route') === 'account/account' &&
                    !(await deadlockMessage.count())) {
                    await this.page.getByRole('complementary')
                        .getByRole('link', { name: 'Logout', exact: true }).waitFor({ state: 'visible' });
                    return;
                }
            }

            if (!(await deadlockMessage.count())) {
                await this.emailId.fill(username);
                await this.password.fill(password);
                await this.loginBtn.click();
                await this.page.waitForLoadState('domcontentloaded');

                if (!(await deadlockMessage.count())) {
                    return;
                }
            }

            if (attempt === maxAttempts) {
                throw new Error('OpenCart database deadlock persisted after 3 login attempts.');
            }

            // Retry only the observed transient database failure, not normal login errors.
            console.warn(`OpenCart database deadlock during login (attempt ${attempt}); retrying.`);
        }
    }

    async isInvalidLoginErrorDisplayed(): Promise<boolean> {
        await this.loginErrorMessage.waitFor({ state: 'visible' });
        return await this.loginErrorMessage.isVisible();

    }

}