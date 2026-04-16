import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

export async function waitForStatusText(page: Page, testId: string, expectedText: string): Promise<void> {
  await expect(page.getByTestId(testId)).toHaveText(expectedText);
}

export async function waitForVisible(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
}
