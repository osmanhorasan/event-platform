/**
 * Shared API client with bearer auth + single-flight refresh.
 * Apps can adopt gradually; local lib/api.ts remains the default until migrated.
 */

export type SdkTokens = {
  getAccessToken: () => string | null;
  setAccessToken: (token: string) => void;
  clearSession: () => void;
  onUnauthorized?: () => void;
};

export type SdkConfig = {
  baseUrl: string;
  credentials?: RequestCredentials;
  tokens: SdkTokens;
  refreshPath?: string;
};

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  error?: { message?: string; statusCode?: number };
};

export class ApiSdk {
  private refreshPromise: Promise<string> | null = null;

  constructor(private readonly config: SdkConfig) {}

  async request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && init.body) {
      headers.set('Content-Type', 'application/json');
    }
    const token = this.config.tokens.getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${this.config.baseUrl}${path}`, {
      ...init,
      headers,
      credentials: this.config.credentials ?? 'include',
    });

    if (response.status === 401 && !retried) {
      try {
        await this.refresh();
        return this.request<T>(path, init, true);
      } catch {
        this.config.tokens.clearSession();
        this.config.tokens.onUnauthorized?.();
        throw new Error('Unauthorized');
      }
    }

    const body = (await response.json()) as ApiEnvelope<T>;
    if (!response.ok || !body.success) {
      throw new Error(body.error?.message ?? 'Request failed');
    }
    return body.data;
  }

  private async refresh(): Promise<string> {
    if (this.refreshPromise) return this.refreshPromise;
    const refreshPath = this.config.refreshPath ?? '/auth/refresh';
    this.refreshPromise = (async () => {
      try {
        const response = await fetch(`${this.config.baseUrl}${refreshPath}`, {
          method: 'POST',
          credentials: this.config.credentials ?? 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        const body = (await response.json()) as ApiEnvelope<{ accessToken: string }>;
        if (!response.ok || !body.success || !body.data?.accessToken) {
          throw new Error('Refresh failed');
        }
        this.config.tokens.setAccessToken(body.data.accessToken);
        return body.data.accessToken;
      } finally {
        this.refreshPromise = null;
      }
    })();
    return this.refreshPromise;
  }
}

export function createApiSdk(config: SdkConfig) {
  return new ApiSdk(config);
}
