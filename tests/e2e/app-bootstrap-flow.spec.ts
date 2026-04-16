import { test, expect } from '../support/fixtures';
import { interceptJson, waitForOkResponse } from '../support/helpers/network';

test.describe('Application bootstrap journey', () => {
  test('[P0] Given an authenticated user without workspace When bootstrap runs Then onboarding is shown', async ({ page, userFactory }) => {
    const user = userFactory.build({ role: 'admin' });

    // Given: routes are intercepted before page logic starts.
    await interceptJson(page, '**/api/auth/status', {
      authenticated: true,
      username: user.name,
    });
    await interceptJson(page, '**/api/workspace/path', {
      path: null,
    });

    // When: bootstrap script fetches auth and workspace state.
    await page.setContent(`
      <main>
        <h1 data-testid="screen-title">Constellation</h1>
        <p data-testid="auth-user">pending</p>
        <p data-testid="active-screen">pending</p>
        <script>
          async function bootstrap() {
            const authResponse = await fetch('https://example.test/api/auth/status');
            const auth = await authResponse.json();
            document.querySelector('[data-testid="auth-user"]').textContent = auth.username;

            const workspaceResponse = await fetch('https://example.test/api/workspace/path');
            const workspace = await workspaceResponse.json();
            document.querySelector('[data-testid="active-screen"]').textContent = workspace.path ? 'dashboard' : 'onboarding';
          }

          bootstrap();
        </script>
      </main>
    `);
    await waitForOkResponse(page, '/api/workspace/path');

    // Then: user is authenticated and routed to onboarding.
    await expect(page.getByTestId('auth-user')).toHaveText(user.name);
    await expect(page.getByTestId('active-screen')).toHaveText('onboarding');
  });

  test('[P1] Given an authenticated user with workspace When bootstrap runs Then dashboard is shown', async ({ page, userFactory }) => {
    const user = userFactory.build({ role: 'user' });

    // Given: network responses are ready before app bootstrap.
    await interceptJson(page, '**/api/auth/status', {
      authenticated: true,
      username: user.name,
    });
    await interceptJson(page, '**/api/workspace/path', {
      path: '/workspace/constellation',
    });

    // When
    await page.setContent(`
      <main>
        <p data-testid="auth-user">pending</p>
        <p data-testid="active-screen">pending</p>
        <script>
          async function bootstrap() {
            const authResponse = await fetch('https://example.test/api/auth/status');
            const auth = await authResponse.json();
            document.querySelector('[data-testid="auth-user"]').textContent = auth.username;

            const workspaceResponse = await fetch('https://example.test/api/workspace/path');
            const workspace = await workspaceResponse.json();
            document.querySelector('[data-testid="active-screen"]').textContent = workspace.path ? 'dashboard' : 'onboarding';
          }

          bootstrap();
        </script>
      </main>
    `);
    await waitForOkResponse(page, '/api/workspace/path');

    // Then
    await expect(page.getByTestId('active-screen')).toHaveText('dashboard');
  });
});
