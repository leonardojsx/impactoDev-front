import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { getRepositoriesActivity, type ActivityItem } from "../../services/github.service";
import { usePeriod } from "../../context/PeriodContext";
import { usePageLoading } from "../../hooks/usePageLoading";
import { ImpactoDevLoader } from "../../components/ImpactoDevLoader";

function formatDateTime(value: string | null) {
  if (!value) {
    return { date: "Sem data", time: "--:--" };
  }

  const date = new Date(value);

  return {
    date: new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
}

function getTypeColor(type: ActivityItem["type"]) {
  return type === "PR"
    ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
    : "bg-teal-500/10 text-teal-400 border-teal-500/20";
}

export function LinhaDoTempoPage() {
  const { isLoading, startLoading, stopLoading } = usePageLoading();
  const { days } = usePeriod();
  const [timelineEvents, setTimelineEvents] = useState<ActivityItem[]>([]);

  useEffect(() => {
    startLoading();
    getRepositoriesActivity(days)
      .then((response) => {
        setTimelineEvents(response.activity.slice(0, 20));
        stopLoading();
      })
      .catch(() => {
        setTimelineEvents([]);
        stopLoading();
      });
  }, [days]);

  if (isLoading) {
    return <ImpactoDevLoader />;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Linha do Tempo de Impacto</h1>
        <p className="text-slate-400">Visualização cronológica de todas as suas contribuições e impactos gerados</p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-teal-500 via-blue-500 to-purple-500"></div>

        {/* Events */}
        <div className="space-y-8">
          {timelineEvents.map((event) => (
            <div key={event.id} className="relative pl-20">
              {/* Timeline Dot */}
              <div className="absolute left-6 top-6 w-5 h-5 bg-slate-950 border-4 border-teal-500 rounded-full shadow-lg shadow-teal-500/50"></div>

              {/* Date Badge */}
              <div className="absolute left-0 top-6 -translate-y-1/2">
                <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1">
                  <div className="text-xs font-medium text-slate-300">{formatDateTime(event.date).date}</div>
                  <div className="text-xs text-slate-500">{formatDateTime(event.date).time}</div>
                </div>
              </div>

              {/* Event Card */}
              <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={`${getTypeColor(event.type)} border font-medium`}>
                        {event.type === "PR" ? "PULL REQUEST" : "COMMIT"}
                      </Badge>
                      <span className="text-xs text-slate-500">{event.repo}</span>
                    </div>
                    <Clock className="w-4 h-4 text-slate-500" />
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-3">
                    {event.title}
                  </h3>

                  <p className="text-sm text-slate-400 mb-4 leading-relaxed">
                    {event.type === "PR" ? "Atualização de pull request no repositório." : "Novo commit importado do GitHub."}
                  </p>

                  <div className="bg-gradient-to-r from-teal-500/10 to-transparent border-l-2 border-teal-500 rounded pl-4 py-3">
                    <p className="text-sm text-slate-400 mb-1">
                      <span className="text-teal-400 font-semibold">Impacto gerado:</span>
                    </p>
                    <p className="text-sm text-white leading-relaxed">
                      {event.type === "PR" ? `Status atual: ${event.status}.` : `Autor: ${event.author || "N/D"}.`}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {!timelineEvents.length ? (
            <p className="text-sm text-slate-500 pl-20">Nenhuma atividade encontrada.</p>
          ) : null}
        </div>

        {/* End marker */}
        <div className="relative pl-20 pt-8">
          <div className="absolute left-6 top-0 w-5 h-5 bg-slate-950 border-4 border-slate-700 rounded-full"></div>
          <div className="text-center text-slate-500 text-sm">
            Início do período de análise
          </div>
        </div>
      </div>
    </div>
  );
}
