import { getApiBaseUrl } from "./api";
import { getToken } from "../utils/auth";

export async function exportReportPDF(days: number): Promise<Blob> {
  const token = getToken();

  if (!token) {
    throw new Error("Usuário não autenticado");
  }

  const response = await fetch(`${getApiBaseUrl()}/reports/export-pdf`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ days }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ao exportar PDF: ${response.statusText} - ${errorText}`);
  }

  return response.blob();
}

export function downloadFile(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
