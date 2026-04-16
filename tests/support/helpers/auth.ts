export type TestCredentials = {
  email: string;
  password: string;
};

export function getTestCredentials(): TestCredentials {
  return {
    email: process.env.E2E_USER_EMAIL || 'test.user@example.com',
    password: process.env.E2E_USER_PASSWORD || 'change-me',
  };
}

export function isPlaceholderCredentials(credentials: TestCredentials): boolean {
  return credentials.password === 'change-me';
}
