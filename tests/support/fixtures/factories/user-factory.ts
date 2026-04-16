import { faker } from '@faker-js/faker';

export type TestUserRole = 'user' | 'admin';

export type TestUser = {
  id: string;
  email: string;
  name: string;
  role: TestUserRole;
  createdAt: string;
};

export class UserFactory {
  private readonly createdUsers: TestUser[] = [];

  build(overrides: Partial<TestUser> = {}): TestUser {
    const user: TestUser = {
      id: faker.string.uuid(),
      email: faker.internet.email().toLowerCase(),
      name: faker.person.fullName(),
      role: 'user',
      createdAt: new Date().toISOString(),
      ...overrides,
    };

    this.createdUsers.push(user);
    return user;
  }

  getCreatedUsers(): ReadonlyArray<TestUser> {
    return this.createdUsers;
  }

  async cleanup(cleaner?: (user: TestUser) => Promise<void>): Promise<void> {
    if (!cleaner) {
      this.createdUsers.length = 0;
      return;
    }

    while (this.createdUsers.length > 0) {
      const user = this.createdUsers.pop();
      if (user) {
        await cleaner(user);
      }
    }
  }
}
