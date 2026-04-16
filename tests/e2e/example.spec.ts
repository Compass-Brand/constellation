import { test, expect } from '../support/fixtures';
import { interceptJson } from '../support/helpers/network';

test('Given a mocked profile API When the page bootstraps Then the user name is rendered via data-testid', async ({ page, userFactory }) => {
  const user = userFactory.build({ role: 'admin' });

  // Given: network interception is configured before the app logic runs.
  await interceptJson(page, '**/api/profile', {
    id: user.id,
    name: user.name,
    role: user.role,
  });

  // When: the page fetches profile data.
  await page.setContent(`
    <main>
      <h1 data-testid="screen-title">Dashboard</h1>
      <div data-testid="profile-name">loading...</div>
      <script>
        async function loadProfile() {
          const response = await fetch('https://example.test/api/profile');
          const profile = await response.json();
          const el = document.querySelector('[data-testid="profile-name"]');
          if (el) el.textContent = profile.name;
        }
        loadProfile();
      </script>
    </main>
  `);

  // Then: assert on stable data-testid selectors.
  await expect(page.getByTestId('screen-title')).toHaveText('Dashboard');
  await expect(page.getByTestId('profile-name')).toHaveText(user.name);
});
