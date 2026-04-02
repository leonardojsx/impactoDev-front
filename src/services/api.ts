import { getToken } from "../utils/auth";

type RequestOptions = RequestInit & {
  requiresAuth?: boolean;
};

const API_URL = import.meta.env.VITE_API_URL || "https://impactodev-back.onrender.com";

export function getApiBaseUrl() {
  return API_URL;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { requiresAuth = false, headers, ...rest } = options;

  const requestHeaders = new Headers(headers || {});

  if (!requestHeaders.has("Content-Type") && rest.body) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (requiresAuth) {
    const token = getToken();

    if (!token) {
      throw new Error("Usuário não autenticado");
    }

    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || "Falha na requisição";
    throw new Error(message);
  }

  if (payload?.success && payload?.data !== undefined) {
    return payload.data as T;
  }

  return payload as T;
}
