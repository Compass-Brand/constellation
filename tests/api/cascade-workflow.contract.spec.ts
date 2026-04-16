import { test, expect } from '@playwright/test';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createApiClient } from '../support/helpers/api-client';

type PreviewRequest = {
  repo_name?: string;
};

type ExecuteRequest = {
  cascade_id?: string;
};

async function readBody(req: IncomingMessage): Promise<PreviewRequest & ExecuteRequest> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as PreviewRequest & ExecuteRequest;
}

function reply(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(payload));
}

test.describe('Cascade workflow command contract', () => {
  let baseUrl = '';
  let stopServer: (() => Promise<void>) | null = null;

  test.beforeAll(async () => {
    const server = createServer(async (req, res) => {
      if (req.method === 'POST' && req.url === '/api/cascade/preview') {
        const body = await readBody(req);
        if (!body.repo_name) {
          reply(res, 400, { message: 'repo_name is required' });
          return;
        }

        reply(res, 200, {
          cascade_id: 'cascade-001',
          trigger_repo: body.repo_name,
          total_prs: 2,
          paths: [
            {
              from_repo: body.repo_name,
              to_repo: 'repo-b',
              branch_name: 'cascade/repo-a-to-repo-b',
              pr_title: 'chore: bump dependency',
            },
            {
              from_repo: 'repo-b',
              to_repo: 'repo-c',
              branch_name: 'cascade/repo-b-to-repo-c',
              pr_title: 'chore: propagate dependency',
            },
          ],
        });
        return;
      }

      if (req.method === 'POST' && req.url === '/api/cascade/execute') {
        const body = await readBody(req);
        if (body.cascade_id === 'cascade-001') {
          reply(res, 200, {
            cascade_id: body.cascade_id,
            status: 'success',
            created_prs: [
              {
                repo: 'repo-b',
                pr_number: 101,
                pr_url: 'https://example.test/repo-b/pull/101',
              },
              {
                repo: 'repo-c',
                pr_number: 102,
                pr_url: 'https://example.test/repo-c/pull/102',
              },
            ],
          });
          return;
        }

        reply(res, 404, { message: 'cascade not found' });
        return;
      }

      reply(res, 404, { message: 'not found' });
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });

    const address = server.address();
    if (address === null || typeof address === 'string') {
      throw new Error('Expected server address object');
    }

    baseUrl = `http://127.0.0.1:${address.port}`;
    stopServer = () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
  });

  test.afterAll(async () => {
    if (stopServer) {
      await stopServer();
    }
  });

  test('[P0] Given a trigger repo When cascade preview is requested Then path and merge order metadata are returned', async ({ request }) => {
    // Given
    const client = createApiClient(request, baseUrl);

    // When
    const preview = await client.post<{
      cascade_id: string;
      trigger_repo: string;
      total_prs: number;
      paths: Array<{ from_repo: string; to_repo: string; branch_name: string; pr_title: string }>;
    }>('/api/cascade/preview', { repo_name: 'repo-a' });

    // Then
    expect(preview.cascade_id).toBe('cascade-001');
    expect(preview.trigger_repo).toBe('repo-a');
    expect(preview.total_prs).toBe(2);
    expect(preview.paths).toHaveLength(2);
  });

  test('[P1] Given a valid cascade id When execute is requested Then execution returns success with created pull requests', async ({ request }) => {
    // Given
    const client = createApiClient(request, baseUrl);

    // When
    const result = await client.post<{
      cascade_id: string;
      status: 'success' | 'partial' | 'failed';
      created_prs: Array<{ repo: string; pr_number: number; pr_url: string }>;
    }>('/api/cascade/execute', { cascade_id: 'cascade-001' });

    // Then
    expect(result.status).toBe('success');
    expect(result.created_prs).toHaveLength(2);
  });

  test('[P2] Given an unknown cascade id When execute is requested Then the endpoint reports a not found error', async ({ request }) => {
    // Given
    const client = createApiClient(request, baseUrl);

    // When / Then
    await expect(
      client.post('/api/cascade/execute', { cascade_id: 'cascade-missing' }),
    ).rejects.toThrow('status 404');
  });
});
