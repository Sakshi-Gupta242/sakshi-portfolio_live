import type {
  AdminContactMessage,
  AdminLoginResponse,
  AdminResumeRequestItem,
  AdminStats,
  AdminUser,
  ContactPayload,
  ContactResponse,
  ResumeAccessDetails,
  ResumeRequestPayload,
  ResumeRequestResponse,
} from '../types';

function resolveApiBase(): { baseUrl: string; isRelativeProdFallback: boolean } {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/^['"]|['"]$/g, '');
  if (!raw) {
    return { baseUrl: '/api', isRelativeProdFallback: import.meta.env.PROD };
  }

  const withScheme =
    raw.startsWith('/') || /^https?:\/\//i.test(raw)
      ? raw
      : /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(raw)
        ? `http://${raw}`
        : `https://${raw}`;
  const clean = withScheme.replace(/\/+$/, '');
  return {
    baseUrl: clean.endsWith('/api') ? clean : `${clean}/api`,
    isRelativeProdFallback: false,
  };
}

const { baseUrl: RESOLVED_API_BASE, isRelativeProdFallback: IS_RELATIVE_PROD_FALLBACK } =
  resolveApiBase();

const ADMIN_TOKEN_KEY = 'sakshi_portfolio_admin_token';

export function getStoredAdminToken(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  requireAdminAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (requireAdminAuth) {
    const token = getStoredAdminToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const useCredentials =
    requireAdminAuth || path === '/admin/login' || path === '/admin/logout';

  const response = await fetch(`${RESOLVED_API_BASE}${path}`, {
    ...options,
    headers,
    credentials: useCredentials ? 'include' : 'omit',
  });

  if (!response.ok) {
    if (IS_RELATIVE_PROD_FALLBACK && (response.status === 404 || response.status === 405)) {
      throw new ApiError(
        'Backend API URL is not configured for this Vercel deployment. Set VITE_API_BASE_URL to your Render backend URL and redeploy.',
        response.status
      );
    }
    let detail = `Request failed (${response.status})`;
    try {
      const errData = await response.json();
      if (typeof errData?.detail === 'string') {
        detail = errData.detail;
      } else if (Array.isArray(errData?.detail) && errData.detail.length > 0) {
        detail = errData.detail[0]?.msg || detail;
      }
    } catch {
      // Fallback to generic error text
    }
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as T;
}

export const portfolioApi = {
  submitResumeRequest(payload: ResumeRequestPayload) {
    return requestJson<ResumeRequestResponse>('/resume-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verifyResumeAccess(token: string) {
    return requestJson<ResumeAccessDetails>(`/resume-access/${encodeURIComponent(token)}`);
  },

  submitContact(payload: ContactPayload) {
    return requestJson<ContactResponse>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminLogin(email: string, password: string) {
    return requestJson<AdminLoginResponse>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  adminLogout() {
    return requestJson<{ message: string }>('/admin/logout', { method: 'POST' }, true);
  },

  getAdminMe() {
    return requestJson<AdminUser>('/admin/me', {}, true);
  },

  getAdminStats() {
    return requestJson<AdminStats>('/admin/stats', {}, true);
  },

  getAdminRequests(status?: string, q?: string) {
    const params = new URLSearchParams();
    if (status && status !== 'ALL') params.set('status', status);
    if (q && q.trim()) params.set('q', q.trim());
    const qs = params.toString() ? `?${params.toString()}` : '';
    return requestJson<{ items: AdminResumeRequestItem[]; total: number }>(
      `/admin/requests${qs}`,
      {},
      true
    );
  },

  approveRequest(id: string, payload: { admin_note?: string; send_email?: boolean; ttl_hours?: number }) {
    return requestJson<{
      request: AdminResumeRequestItem;
      message: string;
      email_sent: boolean;
      email_status_detail?: string;
    }>(
      `/admin/requests/${encodeURIComponent(id)}/approve`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    );
  },

  rejectRequest(id: string, payload: { admin_note?: string; send_email?: boolean }) {
    return requestJson<{
      request: AdminResumeRequestItem;
      message: string;
      email_sent: boolean;
      email_status_detail?: string;
    }>(
      `/admin/requests/${encodeURIComponent(id)}/reject`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    );
  },

  revokeRequest(id: string, admin_note?: string) {
    return requestJson<{
      request: AdminResumeRequestItem;
      message: string;
    }>(
      `/admin/requests/${encodeURIComponent(id)}/revoke`,
      {
        method: 'POST',
        body: JSON.stringify({ admin_note }),
      },
      true
    );
  },

  retryRequestEmails(id: string) {
    return requestJson<{
      request: AdminResumeRequestItem;
      message: string;
      visitor_email_retried: boolean;
      owner_email_retried: boolean;
    }>(
      `/admin/requests/${encodeURIComponent(id)}/retry-emails`,
      { method: 'POST' },
      true
    );
  },

  getAdminContacts() {
    return requestJson<{ items: AdminContactMessage[]; total: number }>('/admin/contacts', {}, true);
  },

  markContactRead(id: string) {
    return requestJson<AdminContactMessage>(
      `/admin/contacts/${encodeURIComponent(id)}/read`,
      { method: 'POST' },
      true
    );
  },

  uploadPrivateResume(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson<{ message: string; storage_mode: string; bytes: number }>(
      '/admin/resume/upload',
      {
        method: 'POST',
        body: formData,
      },
      true
    );
  },
};
