import type { Page } from '@playwright/test';
import { interceptJson } from './network';

export async function mockCascadeSuccess(page: Page): Promise<void> {
  await interceptJson(page, '**/api/cascade/preview', {
    cascade_id: 'cascade-preview-1',
    trigger_repo: 'repo-a',
    total_prs: 2,
    paths: [
      {
        from_repo: 'repo-a',
        to_repo: 'repo-b',
        branch_name: 'cascade/repo-a-to-repo-b',
        pr_title: 'chore: bump repo-b dependency',
      },
      {
        from_repo: 'repo-b',
        to_repo: 'repo-c',
        branch_name: 'cascade/repo-b-to-repo-c',
        pr_title: 'chore: bump repo-c dependency',
      },
    ],
  });

  await interceptJson(page, '**/api/cascade/execute', {
    cascade_id: 'cascade-preview-1',
    status: 'success',
    created_prs: [
      { repo: 'repo-b', pr_number: 1001, pr_url: 'https://example.test/repo-b/pull/1001' },
      { repo: 'repo-c', pr_number: 1002, pr_url: 'https://example.test/repo-c/pull/1002' },
    ],
  });
}

export async function mockBatchPartialFailure(page: Page): Promise<void> {
  await interceptJson(page, '**/api/batch/preview', {
    batch_id: 'batch-preview-1',
    total_prs: 3,
    merge_order: ['repo-a', 'repo-b', 'repo-c'],
  });

  await interceptJson(page, '**/api/batch/execute', {
    batch_id: 'batch-preview-1',
    status: 'partial',
    error: 'repo-c merge blocked',
    created_prs: [{ repo: 'repo-b', pr_number: 901, pr_url: 'https://example.test/repo-b/pull/901' }],
  });
}
