import { createBrowserRouter } from "react-router";
import { LoginPage } from "./pages/LoginPage";
import { DashboardLayout } from "./components/DashboardLayout";
import { PainelPage } from "./pages/PainelPage";
import { ContribuicoesPage } from "./pages/ContribuicoesPage";
import { LinhaDoTempoPage } from "./pages/LinhaDoTempoPage";
import { RelatoriosPage } from "./pages/RelatoriosPage";
import { DetalheContribuicaoPage } from "./pages/DetalheContribuicaoPage";
import { ConfiguracoesPage } from "./pages/ConfiguracoesPage";
import { ErrorPage } from "./pages/ErrorPage";
import { ProtectedRoute } from "./routes/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LoginPage,
    ErrorBoundary: ErrorPage,
  },
  {
    Component: ProtectedRoute,
    ErrorBoundary: ErrorPage,
    children: [
      {
        path: "/dashboard",
        Component: DashboardLayout,
        children: [
          { index: true, Component: PainelPage },
          { path: "contribuicoes", Component: ContribuicoesPage },
          { path: "contribuicoes/:id", Component: DetalheContribuicaoPage },
          { path: "linha-do-tempo", Component: LinhaDoTempoPage },
          { path: "relatorios", Component: RelatoriosPage },
          { path: "configuracoes", Component: ConfiguracoesPage },
        ],
      },
    ],
  },
]);
