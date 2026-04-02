import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  FileDown, 
  TrendingUp, 
  Bug, 
  Wrench, 
  Zap, 
  GitPullRequest,
  Calendar,
  CheckCircle2
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePeriod } from "../../context/PeriodContext";
import { useEffect, useMemo, useState } from "react";
import { getRepositoriesActivity, type ActivityItem } from "../../services/github.service";
import { usePageLoading } from "../../hooks/usePageLoading";
import { ImpactoDevLoader } from "../../components/ImpactoDevLoader";
import { analyzeContributionImpactCached, type ImpactAnalysis } from "../../services/ai.service";
import { exportReportPDF, downloadFile } from "../../services/export.service";

type KeyDelivery = {
  id: string;
  title: string;
  impact: string;
  type: "PULL REQUEST" | "COMMIT";
  source: ActivityItem;
};

type DeliveryImpactState = {
  status: "loading" | "done" | "error";
  data?: ImpactAnalysis;
};

function getCriticidadeClass(criticidade?: string) {
  switch (criticidade) {
    case "critica":
      return "bg-red-100 text-red-700";
    case "alta":
      return "bg-orange-100 text-orange-700";
    case "media":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getContributionType(item: ActivityItem): "pull_request" | "commit" {
  return item.type === "PR" ? "pull_request" : "commit";
}

function buildReportData(activity: ActivityItem[], reposCount: number, userName: string) {
  const commits = activity.filter((item) => item.type === "COMMIT");
  const prs = activity.filter((item) => item.type === "PR");
  const mergedPRs = prs.filter((item) => item.status === "Mergeado" || item.status.toLowerCase().includes("merged"));

  return {
    period: new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(new Date()),
    totalContributions: activity.length,
    commits: commits.length,
    pullRequests: prs.length,
    mergedPRs: mergedPRs.length,
    impactScore: Math.min(100, 60 + activity.length),
    repositoriesImpacted: reposCount,
    keyDeliveries: activity.slice(0, 3).map((item): KeyDelivery => ({
      id: item.id,
      title: item.title,
      impact: `${item.type === "PR" ? "Pull request " : "Commit "} realizado com sucesso`,
      type: item.type === "PR" ? "PULL REQUEST" : "COMMIT",
      source: item,
    })),
    recentActivity: activity.slice(0, 5),
  };
}

export function RelatoriosPage() {
  const { user } = useAuth();
  const loading = usePageLoading();
  const { days } = usePeriod();
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [reposCount, setReposCount] = useState(0);
  const [deliveryImpact, setDeliveryImpact] = useState<Record<string, DeliveryImpactState>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExportPDF = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const blob = await exportReportPDF(days);
      const filename = `relatorio-impacto-${new Date().toISOString().split('T')[0]}.pdf`;
      downloadFile(blob, filename);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Erro ao exportar PDF");
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    loading.startLoading();
    getRepositoriesActivity(days)
      .then((response) => {
        setActivity(response.activity);
        setReposCount(response.repositories.length);
        loading.stopLoading();
      })
      .catch(() => {
        setActivity([]);
        setReposCount(0);
        loading.stopLoading();
      });
  }, [days]);

  const reportData = useMemo(() => buildReportData(activity, reposCount, user?.name || user?.login || "Desenvolvedor"), [activity, reposCount, user]);

  useEffect(() => {
    let cancelled = false;

    reportData.keyDeliveries.forEach((delivery) => {
      setDeliveryImpact((prev) => {
        if (prev[delivery.id]) {
          return prev;
        }

        return {
          ...prev,
          [delivery.id]: { status: "loading" },
        };
      });

      analyzeContributionImpactCached({
        type: getContributionType(delivery.source),
        repository: delivery.source.repo,
        title: delivery.source.title,
        author: delivery.source.author || undefined,
        createdAt: delivery.source.date || undefined,
        status: delivery.source.status,
        commits: delivery.source.type === "COMMIT" ? [delivery.source.title] : undefined,
      })
        .then((analysis) => {
          if (cancelled) {
            return;
          }

          setDeliveryImpact((prev) => ({
            ...prev,
            [delivery.id]: {
              status: "done",
              data: analysis,
            },
          }));
        })
        .catch(() => {
          if (cancelled) {
            return;
          }

          setDeliveryImpact((prev) => ({
            ...prev,
            [delivery.id]: {
              status: "error",
            },
          }));
        });
    });

    return () => {
      cancelled = true;
    };
  }, [reportData.keyDeliveries]);

  if (loading.isLoading) {
    return <ImpactoDevLoader />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-2">Relatório de Impacto Mensal</h1>
          <p className="text-slate-400">Documento executivo pronto para apresentação à liderança</p>
        </div>
        <div className="flex flex-col gap-2">
          <Button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className="bg-teal-500 hover:bg-teal-600 text-white"
          >
            <FileDown className="w-4 h-4 mr-2" />
            {isExporting ? "Exportando..." : "Exportar PDF"}
          </Button>
          {exportError && (
            <p className="text-xs text-red-500">{exportError}</p>
          )}
        </div>
      </div>

      {/* Report Container */}
      <div className="bg-white text-slate-900 rounded-xl shadow-2xl">
        {/* Report Header */}
        <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white p-8 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Relatório de Impacto</h2>
              <p className="text-teal-100">Sistema de Impacto Dev</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5" />
                <span className="text-lg">{reportData.period}</span>
              </div>
              <div className="text-sm text-teal-100">{user?.name || user?.login || "Usuário"} - Desenvolvedor</div>
            </div>
          </div>
        </div>

        {/* Report Body */}
        <div className="p-8 space-y-8">
          {/* Visão Geral */}
          <section>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-teal-600" />
              </div>
              Visão Geral
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="text-3xl font-bold text-teal-600 mb-1">{reportData.totalContributions}</div>
                <div className="text-sm text-slate-600">Total de Contribuições</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="text-3xl font-bold text-blue-600 mb-1">{reportData.commits}</div>
                <div className="text-sm text-slate-600">Commits Realizados</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="text-3xl font-bold text-purple-600 mb-1">{reportData.mergedPRs}</div>
                <div className="text-sm text-slate-600">PRs Mergeadas</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="text-3xl font-bold text-teal-600 mb-1">{reportData.impactScore}</div>
                <div className="text-sm text-slate-600">Score de Impacto</div>
              </div>
            </div>

            <div className="bg-teal-50 border border-teal-200 rounded-lg p-6">
              <p className="text-slate-700 leading-relaxed">
                Durante {reportData.period}, foram realizadas <strong>{reportData.totalContributions} contribuições técnicas</strong> com sucesso. 
                O desenvolvedor demonstrou engajamento consistente, entregando <strong>{reportData.mergedPRs} pull requests mergeadas</strong> e 
                realizando <strong>{reportData.commits} commits</strong>, impactando <strong>{reportData.repositoriesImpacted} repositórios</strong> 
                com um score de impacto de <strong>{reportData.impactScore} pontos</strong>.
              </p>
            </div>
          </section>

          {/* Principais Entregas */}
          <section>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              Principais Entregas
            </h3>
            
            <div className="space-y-4">
              {reportData.keyDeliveries.length > 0 ? (
                reportData.keyDeliveries.map((delivery, index) => (
                  <div key={index} className="bg-slate-50 border border-slate-200 rounded-lg p-5">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-lg">{delivery.title}</h4>
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1 rounded-full">
                          {delivery.type}
                        </span>
                        {deliveryImpact[delivery.id]?.data?.criticidade ? (
                          <span
                            className={`text-xs font-medium px-3 py-1 rounded-full ${getCriticidadeClass(deliveryImpact[delivery.id]?.data?.criticidade)}`}
                          >
                            {deliveryImpact[delivery.id]?.data?.criticidade}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <p className="text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>
                        <strong>Impacto:</strong>{" "}
                        {deliveryImpact[delivery.id]?.status === "loading"
                          ? "Analisando por IA..."
                          : deliveryImpact[delivery.id]?.data?.resumo_executivo ||
                            deliveryImpact[delivery.id]?.data?.impacto_tecnico ||
                            delivery.impact}
                      </span>
                    </p>
                    {deliveryImpact[delivery.id]?.data ? (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs text-slate-500">
                          Confiança da análise: <strong>{deliveryImpact[delivery.id]?.data?.confianca}%</strong>
                        </p>
                        <details className="text-sm text-slate-600">
                          <summary className="cursor-pointer select-none">Ver detalhes da análise</summary>
                          <div className="mt-2 space-y-1 pl-1">
                            <p><strong>Impacto de negócio:</strong> {deliveryImpact[delivery.id]?.data?.impacto_negocio}</p>
                            <p><strong>Ganho operacional:</strong> {deliveryImpact[delivery.id]?.data?.ganho_operacional}</p>
                            <p><strong>Risco mitigado:</strong> {deliveryImpact[delivery.id]?.data?.risco_mitigado}</p>
                            <p>
                              <strong>Áreas afetadas:</strong>{" "}
                              {deliveryImpact[delivery.id]?.data?.areas_afetadas?.join(", ") || "Não informado"}
                            </p>
                          </div>
                        </details>
                      </div>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-slate-600">Nenhuma entrega registrada neste período.</p>
              )}
            </div>
          </section>

          {/* Atividade Recente */}
          <section>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <GitPullRequest className="w-5 h-5 text-purple-600" />
              </div>
              Atividade Recente
            </h3>
            
            <div className="space-y-3">
              {reportData.recentActivity.length > 0 ? (
                reportData.recentActivity.map((activity, index) => (
                  <div key={index} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-slate-700">{activity.title}</h4>
                      <span className={`text-xs font-medium px-2 py-1 rounded ${
                        activity.type === "PR" ? "bg-blue-100 text-blue-700" : "bg-teal-100 text-teal-700"
                      }`}>
                        {activity.type === "PR" ? "Pull Request" : "Commit"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {activity.repo} • {activity.status} • {activity.author || "N/D"}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-600">Nenhuma atividade registrada.</p>
              )}
            </div>
          </section>

          {/* Melhorias Implementadas */}
          <section>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Wrench className="w-5 h-5 text-purple-600" />
              </div>
              Melhorias Implementadas
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
                <h4 className="font-semibold mb-2">Performance e Otimização</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Otimização de queries reduzindo tempo em 60%</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Implementação de cache distribuído</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Redução de latência em 70% nas APIs</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
                <h4 className="font-semibold mb-2">Qualidade e Segurança</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Atualização de dependências críticas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Implementação de testes automatizados E2E</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Modernização do sistema de autenticação</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Sistemas Impactados */}
          <section>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
                <GitPullRequest className="w-5 h-5 text-teal-600" />
              </div>
              Repositórios Monitorados
            </h3>
            
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
              <p className="text-slate-700 mb-4">Total de <strong>{reportData.repositoriesImpacted} repositórios</strong> monitorados e com atividade registrada.</p>
              <p className="text-slate-600 text-sm">
                O desenvolvedor mantém presença consistente em múltiplos projetos, refletindo uma contribuição ampla e diversificada 
                ao ecossistema técnico da organização.
              </p>
            </div>
          </section>

          {/* Resumo Executivo Final */}
          <section>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-blue-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              Resumo Executivo Final
            </h3>
            
            <div className="bg-gradient-to-br from-teal-50 to-blue-50 border-2 border-teal-200 rounded-lg p-6">
              <p className="text-slate-700 leading-relaxed mb-4">
                O desenvolvedor demonstrou <strong className="text-teal-600">excelência técnica e alto impacto no negócio</strong> durante 
                o período analisado. As contribuições realizadas resultaram em:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-teal-600 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">Ganhos de Performance:</strong>
                    <p className="text-sm text-slate-600">Redução média de 60% nos tempos de resposta dos sistemas críticos</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-teal-600 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">Estabilidade:</strong>
                    <p className="text-sm text-slate-600">Aumento de 99.9% na disponibilidade dos serviços principais</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-teal-600 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">Valor Financeiro:</strong>
                    <p className="text-sm text-slate-600">Economia estimada de R$ 125.000 em custos operacionais</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-teal-600 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">Experiência do Usuário:</strong>
                    <p className="text-sm text-slate-600">Melhoria de 40% na satisfação medida por métricas de produto</p>
                  </div>
                </div>
              </div>
              
              <p className="text-slate-700 leading-relaxed font-medium">
                Recomenda-se continuar investindo no desenvolvimento de funcionalidades estratégicas e manutenção da excelência técnica 
                demonstrada neste período.
              </p>
            </div>
          </section>
        </div>

        {/* Report Footer */}
        <div className="bg-slate-100 p-6 rounded-b-xl border-t border-slate-200">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <div>
              <strong>Sistema de Impacto Dev</strong> - Relatório gerado automaticamente
            </div>
            <div>
              Gerado em 01 Abr 2026
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
