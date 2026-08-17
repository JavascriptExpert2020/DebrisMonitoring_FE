import { apiClient } from '../../lib/apiClient';
import type { InvoiceReportRow, ProductionReport, ReimbursementExportPackage } from './types';

/** Doc §"Workflow 6": "loads and cubic yards by debris type, active trucks and monitors, and daily totals." Scoped server-side to the caller's accessible projects. */
export async function getProductionReport(): Promise<ProductionReport> {
  const { data } = await apiClient.get<{ productionReport: ProductionReport }>('/reports/production');
  return data.productionReport;
}

export async function getInvoiceReport(): Promise<InvoiceReportRow[]> {
  const { data } = await apiClient.get<{ invoiceReport: InvoiceReportRow[] }>('/reports/invoice');
  return data.invoiceReport;
}

/**
 * "One package containing the records, truck certifications, locations,
 * photographs, and full history — the complete evidence file for
 * reimbursement" (doc §"Workflow 6"). Photos are already data URIs, so the
 * exported JSON is a genuinely self-contained evidence file, not just a
 * manifest of counts.
 */
export async function generateReimbursementExport(
  projectId: string,
): Promise<ReimbursementExportPackage> {
  const { data } = await apiClient.get<{ reimbursementExport: ReimbursementExportPackage }>(
    `/reports/reimbursement/${projectId}`,
  );
  return data.reimbursementExport;
}
