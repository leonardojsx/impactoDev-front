import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";

export type PeriodValue = "7" | "30" | "month" | "custom";

type PeriodContextType = {
  period: PeriodValue;
  setPeriod: (period: PeriodValue) => void;
  days: number;
};

const PeriodContext = createContext<PeriodContextType | null>(null);

export function PeriodProvider({ children }: { children: ReactNode }) {
  const [period, setPeriodState] = useState<PeriodValue>("30");

  const setPeriod = useCallback((newPeriod: PeriodValue) => {
    setPeriodState(newPeriod);
  }, []);

  const days = useMemo(() => {
    switch (period) {
      case "7":
        return 7;
      case "30":
        return 30;
      case "month":
        return 30;
      case "custom":
        return 30;
      default:
        return 30;
    }
  }, [period]);

  return (
    <PeriodContext.Provider value={{ period, setPeriod, days }}>
      {children}
    </PeriodContext.Provider>
  );
}

export function usePeriod() {
  const context = useContext(PeriodContext);
  if (!context) {
    throw new Error("usePeriod deve ser usado dentro de um PeriodProvider");
  }
  return context;
}
