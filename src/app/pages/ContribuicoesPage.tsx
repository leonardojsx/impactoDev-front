import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Input } from "../components/ui/input";
import { Search, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { getRepositoriesActivity, type ActivityItem } from "../../services/github.service";
import { useAuth } from "../../context/AuthContext";
import { usePeriod } from "../../context/PeriodContext";
import { usePageLoading } from "../../hooks/usePageLoading";
import { ImpactoDevLoader } from "../../components/ImpactoDevLoader";

function formatDate(value: string | null) {
  if (!value) {
    return "Sem data";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getBadgeVariant(type: ActivityItem["type"]) {
  if (type === "PR") {
    return "default";
  }

  return "secondary";
}

function getScore(type: ActivityItem["type"]) {
  return type === "PR" ? 95 : 88;
}

export function ContribuicoesPage() {
  const { user } = useAuth();
  const { isLoading, startLoading, stopLoading } = usePageLoading();
  const { days } = usePeriod();
  const [contributions, setContributions] = useState<ActivityItem[]>([]);
  const [repositories, setRepositories] = useState<string[]>([]);

  useEffect(() => {
    startLoading();
    getRepositoriesActivity(days)
      .then((response) => {
        setContributions(response.activity.slice(0, 40));
        setRepositories(response.repositories.map((repo) => repo.fullName));
        stopLoading();
      })
      .catch(() => {
        setContributions([]);
        setRepositories([]);
        stopLoading();
      });
  }, [days]);

  const totalLabel = useMemo(() => `${contributions.length} Contribuições Encontradas`, [contributions.length]);

  if (isLoading) {
    return <ImpactoDevLoader />;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Contribuições</h1>
        <p className="text-slate-400">Todas as suas atividades técnicas importadas do GitHub</p>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Buscar contribuição..."
                className="pl-10 bg-slate-800 border-slate-700"
              />
            </div>
            
            <Select defaultValue="all">
              <SelectTrigger className="bg-slate-800 border-slate-700">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="bug">Bug</SelectItem>
                <SelectItem value="feature">Funcionalidade</SelectItem>
                <SelectItem value="improvement">Melhoria</SelectItem>
                <SelectItem value="refactor">Refatoração</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="all">
              <SelectTrigger className="bg-slate-800 border-slate-700">
                <SelectValue placeholder="Repositório" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos repositórios</SelectItem>
                {repositories.map((repo) => (
                  <SelectItem key={repo} value={repo}>{repo}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select defaultValue="all">
              <SelectTrigger className="bg-slate-800 border-slate-700">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos status</SelectItem>
                <SelectItem value="merged">Mergeado</SelectItem>
                <SelectItem value="review">Em revisão</SelectItem>
                <SelectItem value="draft">Rascunho</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="all">
              <SelectTrigger className="bg-slate-800 border-slate-700">
                <SelectValue placeholder="Nível de Impacto" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos níveis</SelectItem>
                <SelectItem value="high">Alto (90+)</SelectItem>
                <SelectItem value="medium">Médio (70-89)</SelectItem>
                <SelectItem value="low">Baixo (&lt;70)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contributions Table */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{totalLabel}</CardTitle>
            <Button variant="outline" size="sm" className="border-slate-700">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Ordenar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {contributions.map((contrib) => (
              <div
                key={contrib.id}
                className="border border-slate-800 rounded-lg p-4 hover:border-slate-700 transition-all cursor-pointer"
                onClick={() => window.open(contrib.url, "_blank", "noopener,noreferrer")}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Badge variant={getBadgeVariant(contrib.type) as any} className="font-medium">
                      {contrib.type === "PR" ? "PULL REQUEST" : "COMMIT"}
                    </Badge>
                    <span className="text-xs text-slate-500">{contrib.repo}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-slate-500">{formatDate(contrib.date)}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Score:</span>
                      <span className={`text-sm font-bold ${
                        getScore(contrib.type) >= 95 ? 'text-teal-400' : 
                        getScore(contrib.type) >= 85 ? 'text-blue-400' : 
                        'text-slate-400'
                      }`}>
                        {getScore(contrib.type)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <h3 className="font-medium text-white mb-2">{contrib.title}</h3>
                
                <p className="text-sm text-slate-400 mb-3">
                  <span className="text-teal-400 font-medium">Autor:</span> {contrib.author || user?.login || "N/D"}
                </p>
                
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {contrib.status}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-teal-400 hover:text-teal-300"
                    onClick={(event) => {
                      event.stopPropagation();
                      window.open(contrib.url, "_blank", "noopener,noreferrer");
                    }}
                  >
                    Ver no GitHub →
                  </Button>
                </div>
              </div>
            ))}

            {!contributions.length ? (
              <p className="text-sm text-slate-500">Nenhuma contribuição encontrada para os repositórios consultados.</p>
            ) : null}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800">
            <p className="text-sm text-slate-400">
              Exibindo {contributions.length} contribuições
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-slate-700" disabled>
                Anterior
              </Button>
              <Button variant="outline" size="sm" className="border-slate-700 bg-teal-500/10 text-teal-400">
                1
              </Button>
              <Button variant="outline" size="sm" className="border-slate-700">
                2
              </Button>
              <Button variant="outline" size="sm" className="border-slate-700">
                3
              </Button>
              <Button variant="outline" size="sm" className="border-slate-700">
                Próximo
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
