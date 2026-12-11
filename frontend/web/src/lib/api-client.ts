"use client";

export interface StoredAuthUser {
  id: string;
  email: string;
  fullName: string;
  isPlatformUser: boolean;
  activeTenantId: string | null;
  roles: string[];
  permissions: string[];
  tenants?: Array<{
    tenantId: string;
    name: string;
    slug: string;
    status: string;
    roleCode: string;
    branchId: string | null;
    branchName: string | null;
  }>;
}

export interface StoredAuthSession {
  accessToken: string;
  refreshToken: string;
  activeTenantId: string | null;
  activeBranchId: string | null;
  user: StoredAuthUser;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string = "API_ERROR",
    public readonly details: unknown[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ApiNetworkError extends Error {
  constructor(message = "Backend API is unreachable") {
    super(message);
    this.name = "ApiNetworkError";
  }
}

const SESSION_KEY = "fitflow_auth_session";
const sessionListeners = new Set<() => void>();

export function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
    "http://localhost:4000/api/v1"
  );
}

export function isDemoSession(session: StoredAuthSession | null): boolean {
  return Boolean(session?.accessToken?.startsWith("demo-"));
}

export function getAuthSession(): StoredAuthSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAuthSession;
  } catch {
    return null;
  }
}

export function setAuthSession(session: StoredAuthSession | null): void {
  if (typeof window === "undefined") return;
  if (session) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    window.localStorage.removeItem(SESSION_KEY);
  }
  sessionListeners.forEach((fn) => fn());
}

export function subscribeAuthSession(callback: () => void): () => void {
  sessionListeners.add(callback);
  return () => sessionListeners.delete(callback);
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown> | null;
  error?: {
    code?: string;
    details?: unknown[];
  };
}

let refreshInFlight: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  const session = getAuthSession();
  if (!session?.refreshToken || isDemoSession(session)) return false;

  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      });
      if (!res.ok) {
        setAuthSession(null);
        return false;
      }
      const body = (await res.json()) as ApiEnvelope<{
        accessToken: string;
        refreshToken: string;
      }>;
      if (!body.success || !body.data?.accessToken) {
        setAuthSession(null);
        return false;
      }
      setAuthSession({
        ...session,
        accessToken: body.data.accessToken,
        refreshToken: body.data.refreshToken,
      });
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  tenantId?: string | null;
  branchId?: string | null;
  idempotencyKey?: string;
  skipAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; meta: Record<string, unknown> | null; message: string }> {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  const initialSession = getAuthSession();
  if (!options.skipAuth && isDemoSession(initialSession)) {
    throw new ApiNetworkError("Demo Mode session active");
  }

  const execute = async (): Promise<Response> => {
    const session = getAuthSession();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (!options.skipAuth && session?.accessToken) {
      headers["Authorization"] = `Bearer ${session.accessToken}`;
    }

    const effectiveTenantId =
      options.tenantId !== undefined
        ? options.tenantId
        : session?.activeTenantId ?? null;
    if (!options.skipAuth && effectiveTenantId) {
      headers["X-Tenant-Id"] = effectiveTenantId;
    }

    const effectiveBranchId =
      options.branchId !== undefined
        ? options.branchId
        : session?.activeBranchId ?? null;
    if (!options.skipAuth && effectiveBranchId) {
      headers["X-Branch-Id"] = effectiveBranchId;
    }

    if (options.idempotencyKey) {
      headers["Idempotency-Key"] = options.idempotencyKey;
    }

    try {
      return await fetch(url, {
        method: options.method ?? "GET",
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch (err) {
      throw new ApiNetworkError(
        err instanceof Error ? err.message : "Network connection failed",
      );
    }
  };

  let res = await execute();

  if (res.status === 401 && !options.skipAuth) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      res = await execute();
    }
  }

  let parsed: ApiEnvelope<T> | null = null;
  try {
    parsed = (await res.json()) as ApiEnvelope<T>;
  } catch {
    if (!res.ok) {
      throw new ApiError(`Request failed with status ${res.status}`, res.status);
    }
  }

  if (!res.ok || !parsed || !parsed.success) {
    throw new ApiError(
      parsed?.message || `Request failed (${res.status})`,
      res.status,
      parsed?.error?.code || "API_ERROR",
      parsed?.error?.details || [],
    );
  }

  return {
    data: parsed.data,
    meta: parsed.meta ?? null,
    message: parsed.message,
  };
}
