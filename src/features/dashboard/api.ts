import { apiClient } from '../../lib/apiClient';

export interface DashboardSummary {
  certifiedTrucks: number;
  haulTicketsInProgress: number;
  htsTicketsLogged: number;
  pendingReview: number;
  openReconciliation: number;
}

/** Scoped server-side to the caller's accessible projects. */
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await apiClient.get<{ dashboardSummary: DashboardSummary }>('/dashboard/summary');
  return data.dashboardSummary;
}
