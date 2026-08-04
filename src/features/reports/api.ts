import { delay } from '../../lib/fakeApi';
import { getHaulTickets } from '../haulTickets/api';
import { getHtsTickets } from '../htsTickets/api';
import { getTrucks } from '../trucks/api';
import { getReviewHistoryForRecords } from '../review/api';
import { debrisTypesFixture } from '../../mocks/fixtures/debrisTypes';
import type {
  InvoiceReportRow,
  ProductionReport,
  ReimbursementExportPackage,
} from './types';

/** Doc §"Workflow 6": "loads and cubic yards by debris type, active trucks and monitors, and daily totals." */
export async function getProductionReport(accessibleProjectIds?: string[]): Promise<ProductionReport> {
  const [allTickets, allTrucks] = await Promise.all([getHaulTickets(), getTrucks()]);
  const tickets = accessibleProjectIds
    ? allTickets.filter((t) => accessibleProjectIds.includes(t.projectId))
    : allTickets;
  const trucks = accessibleProjectIds
    ? allTrucks.filter((t) => accessibleProjectIds.includes(t.projectId))
    : allTrucks;

  const byDebrisType = new Map<string, { loadCount: number; totalQuantityCyd: number }>();
  const byDay = new Map<string, { loadCount: number; totalQuantityCyd: number }>();
  const activeTruckIds = new Set<string>();
  const activeMonitors = new Set<string>();

  for (const ticket of tickets) {
    if (ticket.loadSection) {
      activeTruckIds.add(ticket.loadSection.truckId);
      activeMonitors.add(ticket.loadSection.monitor);
    }
    if (ticket.measureSection) activeMonitors.add(ticket.measureSection.monitor);
    if (ticket.disposalSection) activeMonitors.add(ticket.disposalSection.monitor);

    if (!ticket.loadSection || ticket.computedQuantityCyd === undefined) continue;

    const debrisKey = ticket.loadSection.debrisTypeId;
    const debrisEntry = byDebrisType.get(debrisKey) ?? { loadCount: 0, totalQuantityCyd: 0 };
    debrisEntry.loadCount += 1;
    debrisEntry.totalQuantityCyd += ticket.computedQuantityCyd;
    byDebrisType.set(debrisKey, debrisEntry);

    const dayKey = ticket.loadSection.timestamp.slice(0, 10);
    const dayEntry = byDay.get(dayKey) ?? { loadCount: 0, totalQuantityCyd: 0 };
    dayEntry.loadCount += 1;
    dayEntry.totalQuantityCyd += ticket.computedQuantityCyd;
    byDay.set(dayKey, dayEntry);
  }

  const report: ProductionReport = {
    byDebrisType: Array.from(byDebrisType.entries()).map(([id, entry]) => ({
      debrisTypeName: debrisTypesFixture.find((d) => d.id === id)?.name ?? id,
      ...entry,
    })),
    byDay: Array.from(byDay.entries())
      .map(([date, entry]) => ({ date, ...entry }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    activeTrucks: trucks
      .filter((t) => activeTruckIds.has(t.id))
      .map((t) => ({ id: t.id, barcode: t.barcode })),
    activeMonitors: Array.from(activeMonitors).sort(),
  };

  return delay(report);
}

export async function getInvoiceReport(accessibleProjectIds?: string[]): Promise<InvoiceReportRow[]> {
  const [allTickets, trucks] = await Promise.all([getHaulTickets(), getTrucks()]);
  const tickets = accessibleProjectIds
    ? allTickets.filter((t) => accessibleProjectIds.includes(t.projectId))
    : allTickets;
  const byKey = new Map<string, InvoiceReportRow>();

  for (const ticket of tickets) {
    if (!ticket.loadSection || ticket.computedQuantityCyd === undefined) continue;
    const truck = trucks.find((t) => t.id === ticket.loadSection?.truckId);
    const debrisType = debrisTypesFixture.find((d) => d.id === ticket.loadSection?.debrisTypeId);
    if (!truck || !debrisType) continue;

    const key = `${truck.contractor}::${debrisType.id}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.quantity += ticket.computedQuantityCyd;
      existing.total = existing.quantity * existing.unitRate;
    } else {
      byKey.set(key, {
        contractor: truck.contractor,
        debrisTypeName: debrisType.name,
        quantity: ticket.computedQuantityCyd,
        unitRate: debrisType.unitRate,
        total: ticket.computedQuantityCyd * debrisType.unitRate,
      });
    }
  }

  return delay(Array.from(byKey.values()));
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
  const [allHaulTickets, allHtsTickets, allTrucks] = await Promise.all([
    getHaulTickets(),
    getHtsTickets(),
    getTrucks(),
  ]);

  const haulTickets = allHaulTickets.filter((t) => t.projectId === projectId);
  const htsTickets = allHtsTickets.filter((t) => t.projectId === projectId);
  const truckCertifications = allTrucks.filter((t) => t.projectId === projectId);

  const reviewHistory = await getReviewHistoryForRecords([
    ...haulTickets.map((t) => t.id),
    ...htsTickets.map((t) => t.id),
  ]);

  const pkg: ReimbursementExportPackage = {
    summary: {
      projectId,
      haulTicketCount: haulTickets.length,
      htsTicketCount: htsTickets.length,
      truckCertificationCount: truckCertifications.length,
      generatedAt: new Date().toISOString(),
    },
    haulTickets,
    htsTickets,
    truckCertifications,
    reviewHistory,
  };

  return delay(pkg, 600);
}
