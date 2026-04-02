import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, GitBranch, Calendar, User, FileCode, TrendingUp, ExternalLink } from "lucide-react";

export function DetalheContribuicaoPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock data - in real app would fetch based on id
  const contribution = {
    id: id,
    type: "BUG",
    title: "Corrigido erro no totalizador do módulo de compras",
    repo: "ecommerce-platform",
    date: "28 Mar 2026",
    author: "João Silva",
    status: "Mergeado",
    score: 95,
    description: "Identificado e corrigido um bug crítico no cálculo de totais do carrinho de compras que causava inconsistências quando aplicados múltiplos cupons de desconto simultaneamente.",
    technicalImpact: "Correção na lógica de cálculo de descontos acumulativos, implementação de testes unitários para validação de cenários complexos de desconto, e otimização do algoritmo de recálculo do carrinho.",
    businessImpact: "Evitou inconsistências na visualização de dados financeiros, garantiu precisão nos valores apresentados aos clientes e eliminou potenciais perdas de receita por erros de cálculo.",
    filesChanged: [
      "src/modules/cart/services/CartCalculator.ts",
      "src/modules/cart/services/DiscountEngine.ts",
      "src/modules/cart/__tests__/CartCalculator.test.ts",
      "src/modules/cart/models/CartTotal.ts"
    ],
    metrics: {
      linesAdded: 156,
      linesRemoved: 89,
      filesChanged: 4,
      commits: 3
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => navigate("/dashboard/contribuicoes")}
        className="text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Voltar para Contribuições
      </Button>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <Badge variant="destructive" className="font-medium">
              {contribution.type}
            </Badge>
            <Badge variant="outline">
              {contribution.status}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-2">{contribution.title}</h1>
          <p className="text-slate-400">{contribution.repo}</p>
        </div>
        
        <div className="text-right">
          <div className="text-3xl font-bold text-teal-400 mb-1">{contribution.score}</div>
          <p className="text-sm text-slate-400">Score de Impacto</p>
        </div>
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Data</p>
              <p className="font-medium">{contribution.date}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Autor</p>
              <p className="font-medium">{contribution.author}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500/10 rounded-lg flex items-center justify-center">
              <GitBranch className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Commits</p>
              <p className="font-medium">{contribution.metrics.commits}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
              <FileCode className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Arquivos</p>
              <p className="font-medium">{contribution.metrics.filesChanged}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Descrição Técnica</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 leading-relaxed">{contribution.description}</p>
            </CardContent>
          </Card>

          {/* Executive Translation */}
          <Card className="bg-gradient-to-br from-teal-500/10 to-blue-500/10 border-teal-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-teal-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-teal-400" />
                </div>
                Tradução Executiva
              </CardTitle>
              <p className="text-sm text-slate-400">
                Linguagem de negócio para apresentação à liderança
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-2">Atividade Técnica</h4>
                <p className="text-white">{contribution.title}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-2">Impacto no Negócio</h4>
                <p className="text-white leading-relaxed">{contribution.businessImpact}</p>
              </div>
            </CardContent>
          </Card>

          {/* Technical Impact */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Impacto Técnico</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 leading-relaxed">{contribution.technicalImpact}</p>
            </CardContent>
          </Card>

          {/* Files Changed */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Arquivos Alterados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {contribution.filesChanged.map((file, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                  >
                    <FileCode className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-mono text-slate-300">{file}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Metrics */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Métricas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Linhas adicionadas</span>
                <span className="text-green-400 font-semibold">+{contribution.metrics.linesAdded}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Linhas removidas</span>
                <span className="text-red-400 font-semibold">-{contribution.metrics.linesRemoved}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Arquivos modificados</span>
                <span className="text-white font-semibold">{contribution.metrics.filesChanged}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Commits</span>
                <span className="text-white font-semibold">{contribution.metrics.commits}</span>
              </div>
            </CardContent>
          </Card>

          {/* Score Breakdown */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Score de Relevância</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Criticidade</span>
                  <span className="text-sm font-medium">98</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: '98%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Complexidade</span>
                  <span className="text-sm font-medium">92</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Impacto no usuário</span>
                  <span className="text-sm font-medium">95</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div className="bg-teal-500 h-2 rounded-full" style={{ width: '95%' }}></div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Score Total</span>
                  <span className="text-2xl font-bold text-teal-400">{contribution.score}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Ações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" variant="outline">
                <ExternalLink className="w-4 h-4 mr-2" />
                Ver no GitHub
              </Button>
              <Button className="w-full bg-teal-500 hover:bg-teal-600">
                Adicionar ao Relatório
              </Button>
            </CardContent>
          </Card>

          {/* Observations */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-400 leading-relaxed">
                Esta contribuição demonstra alto nível de atenção a detalhes financeiros e preocupação com a experiência do cliente, sendo fundamental para a confiabilidade da plataforma.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
