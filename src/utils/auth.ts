const TOKEN_STORAGE_KEY = "impacto_dev_jwt";

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function captureAuthFromUrl() {
  const url = new URL(window.location.href);
  const token = url.searchParams.get("token");
  const error = url.searchParams.get("error");

  if (!token && !error) {
    return { token: null, error: null };
  }

  if (token) {
    saveToken(token);
  }

  url.searchParams.delete("token");
  url.searchParams.delete("error");

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState({}, document.title, nextUrl || "/");

  return { token, error };
}

export { TOKEN_STORAGE_KEY };
