import { useState, useCallback } from "react";

type LoadingState = {
  isLoading: boolean;
  error: string | null;
};

export function usePageLoading(initialLoading = true) {
  const [state, setState] = useState<LoadingState>({
    isLoading: initialLoading,
    error: null,
  });

  const startLoading = useCallback(() => {
    setState({ isLoading: true, error: null });
  }, []);

  const stopLoading = useCallback(() => {
    setState((prev) => ({ ...prev, isLoading: false }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState({ isLoading: false, error });
  }, []);

  return {
    ...state,
    startLoading,
    stopLoading,
    setError,
  };
}
