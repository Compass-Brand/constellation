import { test, expect } from '@playwright/test';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createApiClient } from '../support/helpers/api-client';

type LoginRequest = {
  email?: string;
  password?: string;
};

async function readJsonBody(req: IncomingMessage): Promise<LoginRequest> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as LoginRequest;
}

function writeJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(payload));
}

test.describe('Authentication command contract', () => {
  let baseUrl = '';
  let stopServer: (() => Promise<void>) | null = null;

  test.beforeAll(async () => {
    const server = createServer(async (req, res) => {
      if (req.method === 'POST' && req.url === '/api/auth/login') {
        const body = await readJsonBody(req);
        const isValid =
          body.email === 'trevor@example.com' &&
          body.password === 'correct-horse-battery-staple';

        if (isValid) {
          writeJson(res, 200, {
            token: 'ghp_test_token',
            username: 'trevor',
            scopes: ['repo'],
          });
          return;
        }

        writeJson(res, 401, { message: 'invalid credentials' });
        return;
      }

      writeJson(res, 404, { message: 'not found' });
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });

    const address = server.address();
    if (address === null || typeof address === 'string') {
      throw new Error('Expected TCP server address');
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

  test('[P0] Given valid credentials When login is requested Then auth token is returned', async ({ request }) => {
    // Given
    const client = createApiClient(request, baseUrl);

    // When
    const result = await client.post<{ token: string; username: string; scopes: string[] }>(
      '/api/auth/login',
      {
        email: 'trevor@example.com',
        password: 'correct-horse-battery-staple',
      },
    );

    // Then
    expect(result.token).toBe('ghp_test_token');
    expect(result.username).toBe('trevor');
    expect(result.scopes).toContain('repo');
  });

  test('[P1] Given invalid credentials When login is requested Then response is unauthorized', async ({ request }) => {
    // Given
    const client = createApiClient(request, baseUrl);

    // When / Then
    await expect(
      client.post('/api/auth/login', {
        email: 'trevor@example.com',
        password: 'incorrect-password',
      }),
    ).rejects.toThrow('status 401');
  });
});
