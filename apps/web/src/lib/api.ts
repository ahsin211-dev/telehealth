import { ApiResponse } from '@telehealth/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone?: string;
  patientId?: string;
  providerId?: string;
}

const TOKEN_KEY = 'telehealth_access_token';
const REFRESH_KEY = 'telehealth_refresh_token';

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

function getStoredRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_KEY);
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`;
}

export function setTokens(tokens: AuthTokens, role?: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  setCookie('telehealth_access_token', tokens.accessToken, 60 * 60 * 24 * 7);
  if (role) {
    setCookie('telehealth_role', role, 60 * 60 * 24 * 7);
  }
}

export function clearTokens(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  deleteCookie('telehealth_access_token');
  deleteCookie('telehealth_role');
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      clearTokens();
      return null;
    }

    const result: ApiResponse<AuthTokens> = await response.json();
    if (result.success && result.data) {
      setTokens(result.data);
      return result.data.accessToken;
    }

    clearTokens();
    return null;
  } catch {
    clearTokens();
    return null;
  }
}

async function getValidToken(): Promise<string | null> {
  const token = getStoredToken();
  if (token) return token;

  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, skipAuth, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(customHeaders as Record<string, string>),
  };

  if (!skipAuth) {
    const token = await getValidToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...rest,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && !skipAuth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      const retryResponse = await fetch(`${API_URL}${endpoint}`, {
        ...rest,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!retryResponse.ok) {
        const errorData = await retryResponse.json().catch(() => ({}));
        throw new ApiError(
          (errorData as ApiResponse<unknown>).error || 'Request failed',
          retryResponse.status,
          errorData,
        );
      }

      const retryResult: ApiResponse<T> = await retryResponse.json();
      if (!retryResult.success) {
        throw new ApiError(retryResult.error || 'Request failed', retryResponse.status, retryResult);
      }
      return retryResult.data as T;
    }

    clearTokens();
    throw new ApiError('Session expired', 401);
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      (errorData as ApiResponse<unknown>).error || `Request failed (${response.status})`,
      response.status,
      errorData,
    );
  }

  const result: ApiResponse<T> = await response.json();
  if (!result.success) {
    throw new ApiError(result.error || 'Request failed', response.status, result);
  }

  return result.data as T;
}

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body }),

  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PUT', body }),

  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PATCH', body }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),

  // Auth
  login: (email: string, password: string) =>
    request<AuthTokens & { user: User }>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    }),

  register: (data: Record<string, unknown>) =>
    request<AuthTokens & { user: User }>('/auth/register', {
      method: 'POST',
      body: data,
      skipAuth: true,
    }),

  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  getMe: () => request<User>('/auth/me'),

  // Patient
  getPatientDashboard: () => request<Record<string, unknown>>('/patients/dashboard'),
  getPatientProfile: () => request<Record<string, unknown>>('/patients/profile'),
  updatePatientProfile: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>('/patients/profile', { method: 'PATCH', body: data }),
  getIntakeForm: () => request<Record<string, unknown>>('/patients/intake/form'),
  submitIntake: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>('/patients/intake', { method: 'POST', body: data }),
  getEligibilityForm: () => request<Record<string, unknown>>('/patients/eligibility/form'),
  submitEligibility: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>('/patients/eligibility', { method: 'POST', body: data }),
  getConsentForms: () => request<Record<string, unknown>[]>('/patients/consent/forms'),
  signConsent: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>('/patients/consent/sign', { method: 'POST', body: data }),
  getAppointments: () => request<Record<string, unknown>[]>('/patients/appointments'),
  createAppointment: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>('/patients/appointments', { method: 'POST', body: data }),
  getMessages: () => request<Record<string, unknown>[]>('/patients/messages'),
  sendMessage: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>('/patients/messages', { method: 'POST', body: data }),
  getOrders: () => request<Record<string, unknown>[]>('/patients/orders'),
  getSubscription: () => request<Record<string, unknown>>('/patients/subscription'),

  // Provider
  getProviderDashboard: () => request<Record<string, unknown>>('/providers/dashboard'),
  getProviderQueue: () => request<Record<string, unknown>[]>('/providers/queue'),
  getProviderPatient: (id: string) => request<Record<string, unknown>>(`/providers/patients/${id}`),
  getConsultation: (id: string) => request<Record<string, unknown>>(`/providers/consultations/${id}`),
  getProviderSchedule: () => request<Record<string, unknown>[]>('/providers/schedule'),
  getProviderMessages: () => request<Record<string, unknown>[]>('/providers/messages'),

  // Admin
  getAdminDashboard: () => request<Record<string, unknown>>('/admin/dashboard'),
  getAdminPatients: (params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return request<Record<string, unknown>>(`/admin/patients${query}`);
  },
  getAdminProviders: () => request<Record<string, unknown>[]>('/admin/providers'),
  getAdminPharmacies: () => request<Record<string, unknown>[]>('/admin/pharmacies'),
  getAdminPrescriptions: () => request<Record<string, unknown>[]>('/admin/prescriptions'),
  getAdminSubscriptions: () => request<Record<string, unknown>[]>('/admin/subscriptions'),
  getAdminSupport: () => request<Record<string, unknown>[]>('/admin/support'),
  getAdminReports: () => request<Record<string, unknown>>('/admin/reports'),
  getAdminCompliance: () => request<Record<string, unknown>>('/admin/compliance'),
  getAdminWebhooks: () => request<Record<string, unknown>[]>('/admin/webhooks'),
  getAdminSettings: () => request<Record<string, unknown>>('/admin/settings'),
};
