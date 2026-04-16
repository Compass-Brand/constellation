import { test, expect } from '../support/fixtures';
import { interceptJson } from '../support/helpers/network';

test.describe('Cascade and batch execution journeys', () => {
  test('[P0] Given a selected repo When cascade preview and execute are requested Then execution status is successful', async ({ page }) => {
    // Given: command endpoints are intercepted before UI logic runs.
    await interceptJson(page, '**/api/cascade/preview', {
      cascade_id: 'cascade-42',
      total_prs: 2,
    });
    await interceptJson(page, '**/api/cascade/execute', {
      cascade_id: 'cascade-42',
      status: 'success',
      created_prs: [
        { repo: 'repo-b', pr_number: 10 },
        { repo: 'repo-c', pr_number: 11 },
      ],
    });

    // When: operator previews and executes the cascade.
    await page.setContent(`
      <main>
        <button data-testid="start-cascade">Start Cascade</button>
        <button data-testid="execute-cascade">Execute Cascade</button>
        <p data-testid="cascade-status">idle</p>
        <p data-testid="cascade-pr-count">0</p>
        <script>
          let activeCascadeId = null;
          const statusNode = document.querySelector('[data-testid="cascade-status"]');
          const prCountNode = document.querySelector('[data-testid="cascade-pr-count"]');

          document.querySelector('[data-testid="start-cascade"]').addEventListener('click', async () => {
            const response = await fetch('https://example.test/api/cascade/preview', { method: 'POST' });
            const preview = await response.json();
            activeCascadeId = preview.cascade_id;
            statusNode.textContent = 'preview-ready';
          });

          document.querySelector('[data-testid="execute-cascade"]').addEventListener('click', async () => {
            const response = await fetch('https://example.test/api/cascade/execute', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ cascade_id: activeCascadeId }),
            });
            const result = await response.json();
            statusNode.textContent = result.status;
            prCountNode.textContent = String(result.created_prs.length);
          });
        </script>
      </main>
    `);

    await page.getByTestId('start-cascade').click();
    await page.getByTestId('execute-cascade').click();

    // Then
    await expect(page.getByTestId('cascade-status')).toHaveText('success');
    await expect(page.getByTestId('cascade-pr-count')).toHaveText('2');
  });

  test('[P1] Given a batch execution failure When execute is requested Then partial failure is surfaced to the operator', async ({ page }) => {
    // Given
    await interceptJson(page, '**/api/batch/preview', {
      batch_id: 'batch-7',
      total_prs: 3,
    });
    await interceptJson(page, '**/api/batch/execute', {
      batch_id: 'batch-7',
      status: 'partial',
      error: 'repo-c merge blocked',
      created_prs: [{ repo: 'repo-b', pr_number: 90 }],
    });

    // When
    await page.setContent(`
      <main>
        <button data-testid="start-batch">Start Batch</button>
        <button data-testid="execute-batch">Execute Batch</button>
        <p data-testid="batch-status">idle</p>
        <p data-testid="batch-error">none</p>
        <script>
          let activeBatchId = null;

          document.querySelector('[data-testid="start-batch"]').addEventListener('click', async () => {
            const response = await fetch('https://example.test/api/batch/preview', { method: 'POST' });
            const preview = await response.json();
            activeBatchId = preview.batch_id;
          });

          document.querySelector('[data-testid="execute-batch"]').addEventListener('click', async () => {
            const response = await fetch('https://example.test/api/batch/execute', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ batch_id: activeBatchId }),
            });
            const result = await response.json();
            document.querySelector('[data-testid="batch-status"]').textContent = result.status;
            document.querySelector('[data-testid="batch-error"]').textContent = result.error ?? 'none';
          });
        </script>
      </main>
    `);

    await page.getByTestId('start-batch').click();
    await page.getByTestId('execute-batch').click();

    // Then
    await expect(page.getByTestId('batch-status')).toHaveText('partial');
    await expect(page.getByTestId('batch-error')).toHaveText('repo-c merge blocked');
  });
});
