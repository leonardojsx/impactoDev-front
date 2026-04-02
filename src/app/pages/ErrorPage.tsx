import { useRouteError, isRouteErrorResponse, useNavigate } from "react-router";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "../components/ui/button";

export function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = "Algo deu errado";
  let message = "Ocorreu um erro inesperado na aplicação.";

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = "Página não encontrada";
      message = "A página que você está procurando não existe ou foi movida.";
    } else {
      title = `Erro ${error.status}`;
      message = error.statusText || message;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="text-center space-y-6 max-w-md w-full">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-red-500/10 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-red-400" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-slate-400 text-sm leading-relaxed">{message}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant="outline"
            className="border-slate-700 hover:bg-slate-800"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Recarregar página
          </Button>
          <Button
            className="bg-teal-500 hover:bg-teal-600 text-white"
            onClick={() => navigate("/dashboard")}
          >
            <Home className="w-4 h-4 mr-2" />
            Ir para o Painel
          </Button>
        </div>
      </div>
    </div>
  );
}
