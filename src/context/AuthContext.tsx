import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ImpactoDevLoader } from "../components/ImpactoDevLoader";
import {
  captureAuthFromUrl,
  getToken,
  isAuthenticated as hasAuthToken,
  removeToken,
} from "../utils/auth";
import {
  getAuthenticatedUser,
  redirectToGithubLogin,
  type AuthenticatedUser,
} from "../services/auth.service";

type AuthContextType = {
  user: AuthenticatedUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  loginWithGithub: () => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [token, setToken] = useState<string | null>(getToken());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const logout = useCallback(() => {
    removeToken();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = getToken();

    if (!currentToken) {
      setUser(null);
      setToken(null);
      return;
    }

    try {
      const me = await getAuthenticatedUser();
      setUser(me);
      setToken(currentToken);
      setError(null);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Falha ao carregar usuário";
      setError(message);
      logout();
    }
  }, [logout]);

  useEffect(() => {
    const params = captureAuthFromUrl();

    if (params.error) {
      setError(params.error);
    }

    if (params.token) {
      setToken(params.token);
    }

    refreshUser().finally(() => {
      setLoading(false);
    });
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      isAuthenticated: hasAuthToken() && Boolean(user),
      loginWithGithub: redirectToGithubLogin,
      logout,
      refreshUser,
    }),
    [user, token, loading, error, logout, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {loading ? <ImpactoDevLoader /> : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }

  return context;
}
