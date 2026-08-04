import { delay } from '../../lib/fakeApi';
import { trucksFixture } from '../../mocks/fixtures/trucks';
import type { Truck } from './types';

const trucks: Truck[] = [...trucksFixture];

let barcodeCounter = 90000;
function nextTruckBarcode() {
  barcodeCounter += 1;
  return `TRK-${barcodeCounter}`;
}

export async function getTrucks(): Promise<Truck[]> {
  return delay([...trucks]);
}

export async function getTruck(id: string): Promise<Truck | undefined> {
  return delay(trucks.find((t) => t.id === id));
}

export async function certifyTruck(
  input: Omit<Truck, 'id' | 'barcode' | 'certifiedAt'>,
): Promise<Truck> {
  const truck: Truck = {
    ...input,
    id: `truck-${Date.now()}`,
    barcode: nextTruckBarcode(),
    certifiedAt: new Date().toISOString(),
  };
  trucks.push(truck);
  return delay(truck);
}
