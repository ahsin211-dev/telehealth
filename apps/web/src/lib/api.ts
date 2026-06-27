import type { ApiError, JwtPayload } from '@telehealth/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  patientId?: string;
  providerId?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  auth?: boolean;
};

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private refreshPromise: Promise<AuthTokens | null> | null = null;

  setTokens(tokens: AuthTokens | null) {
    if (tokens) {
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
      }
    } else {
      this.accessToken = null;
      this.refreshToken = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    }
  }

  loadTokensFromStorage() {
    if (typeof window === 'undefined') return;
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  decodeToken(token: string): JwtPayload | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      return JSON.parse(atob(payload)) as JwtPayload;
    } catch {
      return null;
    }
  }

  private async refreshAccessToken(): Promise<AuthTokens | null> {
    if (!this.refreshToken) return null;

    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: this.refreshToken }),
        });

        if (!res.ok) {
          this.setTokens(null);
          return null;
        }

        const data: AuthResponse = await res.json();
        this.setTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        return { accessToken: data.accessToken, refreshToken: data.refreshToken };
      } catch {
        this.setTokens(null);
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, auth = true, headers: customHeaders, ...rest } = options;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(customHeaders as Record<string, string>),
    };

    if (auth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    let res = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (res.status === 401 && auth && this.refreshToken) {
      const tokens = await this.refreshAccessToken();
      if (tokens) {
        headers['Authorization'] = `Bearer ${tokens.accessToken}`;
        res = await fetch(`${API_URL}${path}`, {
          ...rest,
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
      }
    }

    if (!res.ok) {
      let error: ApiError;
      try {
        error = await res.json();
      } catch {
        error = { statusCode: res.status, message: res.statusText };
      }
      throw error;
    }

    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
  }

  get<T>(path: string, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }

  put<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'PUT', body });
  }

  patch<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'PATCH', body });
  }

  delete<T>(path: string, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'DELETE' });
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await this.post<AuthResponse>(
      '/auth/login',
      { email, password },
      { auth: false },
    );
    this.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return data;
  }

  async register(payload: Record<string, unknown>): Promise<AuthResponse> {
    const data = await this.post<AuthResponse>('/auth/register', payload, { auth: false });
    this.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return data;
  }

  async logout(): Promise<void> {
    try {
      await this.post('/auth/logout', {});
    } catch {
      // ignore logout errors
    } finally {
      this.setTokens(null);
    }
  }
}

export const api = new ApiClient();
