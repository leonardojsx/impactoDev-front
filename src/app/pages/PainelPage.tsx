import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { 
  TrendingUp, 
  GitPullRequest, 
  Zap,
  ArrowRight,
  GitCommit,
  Bug
} from "lucide-react";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { getRepositoriesActivity, type ActivityItem } from "../../services/github.service";
import { usePageLoading } from "../../hooks/usePageLoading";
import { usePeriod } from "../../context/PeriodContext";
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

function getImpactSeries(activity: ActivityItem[]) {
  const grouped = activity.reduce<Record<string, number>>((acc, item) => {
    if (!item.date) {
      return acc;
    }

    const month = new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(new Date(item.date));
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});

  const entries = Object.entries(grouped).map(([month, contribuicoes]) => ({
    month,
    contribuicoes,
    score: Math.min(100, 70 + contribuicoes),
  }));

  return entries.length ? entries : [{ month: "Atual", contribuicoes: 0, score: 0 }];
}

type ExecutiveSummaryData = {
  totalContributions: number;
  totalCommits: number;
  totalPRs: number;
  mergedPRs: number;
  repositoriesImpacted: number;
  topRepositories: string[];
  impactScore: number;
};

function buildExecutiveSummary(activity: ActivityItem[], reposCount: number): ExecutiveSummaryData {
  const commits = activity.filter((item) => item.type === "COMMIT");
  const prs = activity.filter((item) => item.type === "PR");
  const mergedPRs = prs.filter((item) => item.status === "Mergeado" || item.status.toLowerCase().includes("merged")).length;
  
  const repoMap = new Map<string, number>();
  activity.forEach((item) => {
    repoMap.set(item.repo, (repoMap.get(item.repo) || 0) + 1);
  });

  const topRepos = Array.from(repoMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([repo]) => repo);

  const impactScore = Math.min(100, 60 + activity.length);

  return {
    totalContributions: activity.length,
    totalCommits: commits.length,
    totalPRs: prs.length,
    mergedPRs,
    repositoriesImpacted: reposCount,
    topRepositories: topRepos,
    impactScore,
  };
}

export function PainelPage() {
  const navigate = useNavigate();
  const loading = usePageLoading();
  const { days } = usePeriod();
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [pullsCount, setPullsCount] = useState(0);
  const [reposCount, setReposCount] = useState(0);

  useEffect(() => {
    loading.startLoading();
    getRepositoriesActivity(days)
      .then((response) => {
        setActivity(response.activity);
        setPullsCount(response.pullRequests.filter((pr) => pr.isMerged).length);
        setReposCount(response.repositories.length);
        loading.stopLoading();
      })
      .catch(() => {
        setActivity([]);
        setPullsCount(0);
        setReposCount(0);
        loading.stopLoading();
      });
  }, [days]);

  const impactData = useMemo(() => getImpactSeries(activity), [activity]);
  const distributionData = useMemo(
    () => [
      { name: "Commits", value: activity.filter((item) => item.type === "COMMIT").length, color: "#14b8a6" },
      { name: "Pull Requests", value: activity.filter((item) => item.type === "PR").length, color: "#3b82f6" },
    ],
    [activity]
  );

  const recentContributions = useMemo(() => activity.slice(0, 6), [activity]);
  const impactScore = Math.min(100, 60 + activity.length);
  const executiveSummary = useMemo(() => buildExecutiveSummary(activity, reposCount), [activity, reposCount]);

  if (loading.isLoading) {
    return <ImpactoDevLoader />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Total de Contribuições</p>
                <h3 className="text-3xl font-bold mt-2">{activity.length}</h3>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  <span>Dados reais</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-teal-500/10 rounded-lg flex items-center justify-center">
                <GitCommit className="w-6 h-6 text-teal-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Pull Requests Mergeados</p>
                <h3 className="text-3xl font-bold mt-2">{pullsCount}</h3>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  <span>Importado do GitHub</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <GitPullRequest className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Repositórios Monitorados</p>
                <h3 className="text-3xl font-bold mt-2">{reposCount}</h3>
                <div className="flex items-center gap-1 mt-2 text-sm text-red-400">
                  <span>Conectados via API</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
                <Bug className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 border-2 border-teal-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Score de Impacto</p>
                <h3 className="text-3xl font-bold mt-2 text-teal-400">{impactScore}</h3>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  <span>Baseado na atividade real</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-teal-500/20 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-teal-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Impacto ao Longo do Tempo</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={impactData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="contribuicoes" 
                  stroke="#14b8a6" 
                  strokeWidth={2}
                  name="Contribuições"
                  dot={{ fill: '#14b8a6', r: 4 }}
                  isAnimationActive={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Score de Impacto"
                  dot={{ fill: '#3b82f6', r: 4 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribution Chart */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Distribuição das Entregas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  isAnimationActive={false}
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Contributions and Executive Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Contributions */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Contribuições Recentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentContributions.map((contrib) => (
              <div key={contrib.id} className="border border-slate-800 rounded-lg p-4 hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    contrib.type === "PR"
                      ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      : "bg-teal-500/10 text-teal-400 border-teal-500/20"
                  }`}>
                    {contrib.type === "PR" ? "PULL REQUEST" : "COMMIT"}
                  </span>
                  <span className="text-xs text-slate-500">{formatDate(contrib.date)}</span>
                </div>
                <h4 className="font-medium mb-2">{contrib.title}</h4>
                <p className="text-sm text-slate-400 mb-3">
                  <span className="text-teal-400 font-medium">Status:</span> {contrib.status}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{contrib.repo}</span>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => window.open(contrib.url, "_blank", "noopener,noreferrer")}
                    className="text-teal-400 hover:text-teal-300"
                  >
                    Ver no GitHub
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            ))}

            {!recentContributions.length ? (
              <p className="text-sm text-slate-500">Nenhuma contribuição recente encontrada.</p>
            ) : null}
          </CardContent>
        </Card>

        {/* Executive Summary */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-8 h-8 bg-teal-500/20 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-teal-400" />
              </div>
              Resumo Executivo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-300 leading-relaxed">
              No período de análise, foram realizadas <strong>{executiveSummary.totalContributions} contribuições técnicas</strong> com alto impacto, 
              incluindo <strong>{executiveSummary.totalCommits} commits</strong> e <strong>{executiveSummary.mergedPRs} pull requests mergeadas</strong>.
              {executiveSummary.impactScore >= 90 && " Excelente desempenho técnico."}
              {executiveSummary.impactScore >= 70 && executiveSummary.impactScore < 90 && " Bom desempenho consistente."}
            </p>
            
            <div className="space-y-3 pt-4">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-2"></div>
                <div>
                  <span className="text-white font-medium">{executiveSummary.totalCommits} commits realizados</span>
                  <p className="text-sm text-slate-400">Contribuições diretas ao código-fonte</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-2"></div>
                <div>
                  <span className="text-white font-medium">{executiveSummary.mergedPRs} pull requests mergeadas</span>
                  <p className="text-sm text-slate-400">Código revisado e integrado com sucesso</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-2"></div>
                <div>
                  <span className="text-white font-medium">{executiveSummary.repositoriesImpacted} repositórios monitorados</span>
                  <p className="text-sm text-slate-400">Atividade distribuída em múltiplos projetos</p>
                </div>
              </div>
              
              {executiveSummary.topRepositories.length > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-2"></div>
                  <div>
                    <span className="text-white font-medium">Repositórios principais</span>
                    <p className="text-sm text-slate-400">{executiveSummary.topRepositories.join(", ")}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-2"></div>
                <div>
                  <span className="text-white font-medium">Score de Impacto: {executiveSummary.impactScore}/100</span>
                  <p className="text-sm text-slate-400">Baseado na qualidade e volume de contribuições</p>
                </div>
              </div>
            </div>

            <Button className="w-full mt-6 bg-teal-500 hover:bg-teal-600 text-white" onClick={() => navigate("/dashboard/relatorios")}>
              Ver Relatório Completo
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
