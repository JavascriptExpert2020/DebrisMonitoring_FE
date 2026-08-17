import { apiClient } from './apiClient';

/** Uploads a file to S3 via the backend proxy and returns its public URL. */
export async function uploadPhotoFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await apiClient.post<{ url: string }>('/uploads/photo', formData);
  return data.url;
}
