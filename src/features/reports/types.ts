import type { HaulTicket } from '../haulTickets/types';
import type { HtsTicket } from '../htsTickets/types';
import type { Truck } from '../trucks/types';
import type { ReviewHistoryEntry } from '../../types/domain';

export interface ProductionReportRow {
  /** Debris types are priced per project, so the same name can appear once per project — key rows by this, not the name. */
  debrisTypeId: string;
  debrisTypeName: string;
  loadCount: number;
  totalQuantityCyd: number;
}

export interface DailyProductionRow {
  date: string;
  loadCount: number;
  totalQuantityCyd: number;
}

export interface ProductionReport {
  byDebrisType: ProductionReportRow[];
  byDay: DailyProductionRow[];
  activeTrucks: { id: string; barcode: string }[];
  activeMonitors: string[];
}

export interface InvoiceReportRow {
  contractor: string;
  debrisTypeName: string;
  quantity: number;
  unitRate: number;
  total: number;
}

export interface ReimbursementExportSummary {
  projectId: string;
  haulTicketCount: number;
  htsTicketCount: number;
  truckCertificationCount: number;
  generatedAt: string;
}

/**
 * The full evidence package (doc §"Workflow 6"): "records, truck
 * certifications, locations, photographs, and full history." Everything
 * needed to defend the reimbursement claim, self-contained in one file —
 * photos are already data URIs, so they travel with the export.
 */
export interface ReimbursementExportPackage {
  summary: ReimbursementExportSummary;
  haulTickets: HaulTicket[];
  htsTickets: HtsTicket[];
  truckCertifications: Truck[];
  reviewHistory: ReviewHistoryEntry[];
}
