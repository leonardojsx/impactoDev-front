import { RouterProvider } from "react-router";
import { router } from "./routes";
import { useEffect } from "react";
import { AuthProvider } from "../context/AuthContext";
import { PeriodProvider } from "../context/PeriodContext";

export default function App() {
  useEffect(() => {
    // Apply dark mode by default
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <AuthProvider>
      <PeriodProvider>
        <RouterProvider router={router} />
      </PeriodProvider>
    </AuthProvider>
  );
}