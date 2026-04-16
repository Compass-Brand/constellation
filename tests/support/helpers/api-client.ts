import type { APIRequestContext, APIResponse } from '@playwright/test';

export type ApiClient = {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: unknown): Promise<T>;
  delete(path: string): Promise<void>;
};

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

async function parseJsonResponse<T>(response: APIResponse, method: string, url: string): Promise<T> {
  if (!response.ok()) {
    throw new Error(`${method} ${url} failed with status ${response.status()}`);
  }

  if (response.status() === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function createApiClient(request: APIRequestContext, apiBaseUrl: string = process.env.API_URL || 'http://localhost:3000'): ApiClient {
  const buildUrl = (path: string): string => {
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }

    return `${apiBaseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  };

  return {
    async get<T>(path: string): Promise<T> {
      const url = buildUrl(path);
      const response = await request.fetch(url, { method: 'GET' });
      return parseJsonResponse<T>(response, 'GET', url);
    },

    async post<T>(path: string, body: JsonValue): Promise<T> {
      const url = buildUrl(path);
      const response = await request.fetch(url, {
        method: 'POST',
        data: body,
      });
      return parseJsonResponse<T>(response, 'POST', url);
    },

    async delete(path: string): Promise<void> {
      const url = buildUrl(path);
      const response = await request.fetch(url, { method: 'DELETE' });
      await parseJsonResponse<void>(response, 'DELETE', url);
    },
  };
}
