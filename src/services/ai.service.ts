import { apiRequest } from "./api";

export type ImpactAnalysis = {
  tipo_entrega: "bug" | "feature" | "melhoria" | "refatoracao" | "infra" | "docs" | "investigacao" | "outro";
  impacto_tecnico: string;
  impacto_negocio: string;
  criticidade: "baixa" | "media" | "alta" | "critica";
  areas_afetadas: string[];
  ganho_operacional: string;
  risco_mitigado: string;
  resumo_executivo: string;
  confianca: number;
};

export type AnalyzeImpactPayload = {
  type: "commit" | "pull_request" | "merge";
  repository: string;
  title: string;
  description?: string;
  author?: string;
  createdAt?: string;
  baseBranch?: string;
  headBranch?: string;
  filesChanged?: string[];
  additions?: number;
  deletions?: number;
  status?: string;
  labels?: string[];
  commits?: string[];
  diffSummary?: string;
};

const impactCache = new Map<string, Promise<ImpactAnalysis>>();

function createCacheKey(payload: AnalyzeImpactPayload) {
  return JSON.stringify({
    type: payload.type,
    repository: payload.repository,
    title: payload.title,
    status: payload.status,
    createdAt: payload.createdAt,
  });
}

export async function analyzeContributionImpact(payload: AnalyzeImpactPayload) {
  return apiRequest<ImpactAnalysis>("/ai/analyze-impact", {
    method: "POST",
    requiresAuth: true,
    body: JSON.stringify(payload),
  });
}

export function analyzeContributionImpactCached(payload: AnalyzeImpactPayload) {
  const key = createCacheKey(payload);

  if (!impactCache.has(key)) {
    const request = analyzeContributionImpact(payload).catch((error) => {
      impactCache.delete(key);
      throw error;
    });

    impactCache.set(key, request);
  }

  return impactCache.get(key)!;
}
