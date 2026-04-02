import { apiRequest, getApiBaseUrl } from "./api";

export type AuthenticatedUser = {
  id: number;
  login: string;
  name: string;
  email: string | null;
  avatar: string | null;
  profileUrl: string | null;
};

export function getGithubLoginUrl() {
  return `${getApiBaseUrl()}/auth/github`;
}

export function redirectToGithubLogin() {
  window.location.href = getGithubLoginUrl();
}

export function getAuthenticatedUser() {
  return apiRequest<AuthenticatedUser>("/me", { requiresAuth: true });
}
