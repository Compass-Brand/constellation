import { test as base } from '@playwright/test';

type AuthSessionFixtures = {
  authToken: string;
  authHeader: { Authorization: string };
};

export const authSessionFixtures = base.extend<AuthSessionFixtures>({
  authToken: async ({}, use) => {
    const token = `ghp_test_${Date.now()}`;
    await use(token);
  },
  authHeader: async ({ authToken }, use) => {
    await use({ Authorization: `Bearer ${authToken}` });
  },
});
