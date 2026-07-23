import axios from 'axios';
import type { ApiError } from '../types/ticket';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.data) {
      return Promise.reject(error.response.data as ApiError);
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (typeof err === 'object' && err !== null && 'error' in err) {
    const apiErr = err as ApiError;
    return apiErr.error.message || fallback;
  }
  return fallback;
}
