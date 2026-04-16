import type { Page } from '@playwright/test';

export class AppPage {
  constructor(private readonly page: Page) {}

  async openHome(): Promise<void> {
    await this.page.goto('/');
  }

  appShell() {
    return this.page.getByTestId('app-shell');
  }
}
