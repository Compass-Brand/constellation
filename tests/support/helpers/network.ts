import type { Page } from '@playwright/test';

export async function interceptJson(page: Page, urlPattern: string, payload: unknown, status: number = 200): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await route.fulfill({
      status,
      contentType: 'application/json',
      headers: {
        'access-control-allow-origin': '*',
      },
      body: JSON.stringify(payload),
    });
  });
}

export async function waitForOkResponse(page: Page, urlPattern: string): Promise<void> {
  await page.waitForResponse((response) => response.url().includes(urlPattern) && response.ok());
}
