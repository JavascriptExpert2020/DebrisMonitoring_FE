import { describe, expect, it } from 'vitest';
import { deriveHaulTicketStatus } from './statusLogic';

describe('deriveHaulTicketStatus', () => {
  const photo = { id: 'p1', url: 'data:image/svg+xml;utf8,x', takenAt: '2026-07-20T00:00:00Z' };
  const section = { monitor: 'M', photos: [photo], signature: 'sig', timestamp: '2026-07-20T00:00:00Z' };

  it('is Complete when all three sections are present', () => {
    const status = deriveHaulTicketStatus({
      loadSection: { ...section, truckId: 't1', debrisTypeId: 'd1', location: { lat: 0, lng: 0 } },
      measureSection: { ...section, fullPercent: 75 },
      disposalSection: section,
    });
    expect(status).toBe('Complete');
  });

  it('is TowerPending when only the load section has arrived', () => {
    const status = deriveHaulTicketStatus({
      loadSection: { ...section, truckId: 't1', debrisTypeId: 'd1', location: { lat: 0, lng: 0 } },
    });
    expect(status).toBe('TowerPending');
  });

  it('is TowerPending when only the measure section has arrived', () => {
    const status = deriveHaulTicketStatus({
      measureSection: { ...section, fullPercent: 50 },
    });
    expect(status).toBe('TowerPending');
  });

  it('is TowerPending when no sections have arrived yet', () => {
    expect(deriveHaulTicketStatus({})).toBe('TowerPending');
  });
});
