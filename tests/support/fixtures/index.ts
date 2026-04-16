import { expect, mergeTests, test as base } from '@playwright/test';

import { createApiClient, type ApiClient } from '../helpers/api-client';
import { authSessionFixtures } from './auth-session';
import { UserFactory } from './factories/user-factory';

type FrameworkFixtures = {
  apiClient: ApiClient;
  userFactory: UserFactory;
};

const frameworkFixtures = base.extend<FrameworkFixtures>({
  apiClient: async ({ request }, use) => {
    await use(createApiClient(request));
  },
  userFactory: async ({}, use) => {
    const userFactory = new UserFactory();
    await use(userFactory);
    await userFactory.cleanup();
  },
});

// Compose custom fixtures through mergeTests. Add playwright-utils fixtures here if enabled.
export const test = mergeTests(frameworkFixtures, authSessionFixtures);
export { expect };
