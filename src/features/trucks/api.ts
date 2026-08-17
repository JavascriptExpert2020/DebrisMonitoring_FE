import { apiClient } from '../../lib/apiClient';
import { isNotFoundError } from '../../lib/errorMessage';
import type { Truck } from './types';

export async function getTrucks(): Promise<Truck[]> {
  const { data } = await apiClient.get<{ trucks: Truck[] }>('/trucks');
  return data.trucks;
}

export async function getTruck(id: string): Promise<Truck | undefined> {
  try {
    const { data } = await apiClient.get<{ truck: Truck }>(`/trucks/${id}`);
    return data.truck;
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function certifyTruck(
  input: Omit<Truck, 'id' | 'barcode' | 'certifiedAt'>,
): Promise<Truck> {
  const { data } = await apiClient.post<{ truck: Truck }>('/trucks', input);
  return data.truck;
}
