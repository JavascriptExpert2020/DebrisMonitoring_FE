import { delay } from '../../lib/fakeApi';
import { getHaulTickets, getReconciliationItems } from '../haulTickets/api';
import { getHtsTickets } from '../htsTickets/api';
import { getTrucks } from '../trucks/api';
import { getReviewQueue } from '../review/api';

export interface DashboardSummary {
  certifiedTrucks: number;
  haulTicketsInProgress: number;
  htsTicketsLogged: number;
  pendingReview: number;
  openReconciliation: number;
}

export async function getDashboardSummary(accessibleProjectIds?: string[]): Promise<DashboardSummary> {
  const [allTrucks, allHaulTickets, allHtsTickets, allReviewQueue, allReconciliationItems] = await Promise.all([
    getTrucks(),
    getHaulTickets(),
    getHtsTickets(),
    getReviewQueue(),
    getReconciliationItems(),
  ]);

  const inScope = (projectId: string) => !accessibleProjectIds || accessibleProjectIds.includes(projectId);

  const trucks = allTrucks.filter((t) => inScope(t.projectId));
  const haulTickets = allHaulTickets.filter((t) => inScope(t.projectId));
  const htsTickets = allHtsTickets.filter((t) => inScope(t.projectId));
  const reviewQueue = allReviewQueue.filter((r) => inScope(r.projectId));
  const haulTicketIds = new Set(haulTickets.map((t) => t.id));
  const reconciliationItems = allReconciliationItems.filter((r) =>
    r.haulTicketIds.some((id) => haulTicketIds.has(id)),
  );

  const summary: DashboardSummary = {
    certifiedTrucks: trucks.length,
    haulTicketsInProgress: haulTickets.filter((t) => t.status !== 'Complete').length,
    htsTicketsLogged: htsTickets.length,
    pendingReview: reviewQueue.length,
    openReconciliation: reconciliationItems.filter((r) => r.status === 'Open').length,
  };

  return delay(summary);
}
