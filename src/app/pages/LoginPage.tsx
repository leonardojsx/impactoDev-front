import { Button } from "../components/ui/button";
import { Github } from "lucide-react";
import { useNavigate } from "react-router";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { loginWithGithub, isAuthenticated, loading, error } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  const handleLogin = () => {
    loginWithGithub();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px]"></div>
      
      {/* Gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-2xl p-8">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl mb-4 shadow-lg shadow-teal-500/20">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Sistema de Impacto Dev</h1>
            <p className="text-slate-400 text-lg">
              Transforme sua atividade técnica em impacto visível para a empresa
            </p>
          </div>

          {/* GitHub Login Button */}
          <Button 
            onClick={handleLogin}
            className="w-full h-12 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 hover:border-slate-600 transition-all duration-200"
          >
            <Github className="mr-2 h-5 w-5" />
            Entrar com GitHub
          </Button>

          {/* Helper Text */}
          {error ? (
            <p className="text-sm text-red-400 text-center mt-4 leading-relaxed">{error}</p>
          ) : null}

          <p className="text-sm text-slate-500 text-center mt-6 leading-relaxed">
            Conecte sua conta do GitHub para importar commits, pull requests, merges e gerar relatórios executivos
          </p>

          {/* Secondary Link */}
          <div className="text-center mt-6">
            <a href="#" className="text-sm text-teal-400 hover:text-teal-300 transition-colors">
              Saiba mais
            </a>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center mt-6">
          <p className="text-xs text-slate-600">
            Produto confiável • Tecnologia profissional • Plataforma corporativa
          </p>
        </div>
      </div>
    </div>
  );
}
