import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { ApiError, ApiErrorCategory } from '../types';

export class AppApiError extends Error {
  category: ApiErrorCategory;
  statusCode?: number;
  originalError?: unknown;

  constructor(category: ApiErrorCategory, message: string, statusCode?: number, originalError?: unknown) {
    super(message);
    this.name = 'AppApiError';
    this.category = category;
    this.statusCode = statusCode;
    this.originalError = originalError;
  }
}

function categorizeError(error: AxiosError): ApiErrorCategory {
  if (!error.response) {
    return 'NETWORK_ERROR';
  }
  const status = error.response.status;
  if (status === 429) return 'RATE_LIMITED';
  if (status === 404) return 'NOT_FOUND';
  if (status >= 400 && status < 500) return 'INVALID_DATA';
  return 'NETWORK_ERROR';
}

function isRetryable(category: ApiErrorCategory): boolean {
  return category === 'NETWORK_ERROR' || category === 'RATE_LIMITED';
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const httpClient = axios.create({
  timeout: 10000,
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const category = categorizeError(error);
    if (!isRetryable(category)) {
      throw new AppApiError(
        category,
        error.message || 'Request failed',
        error.response?.status,
        error,
      );
    }

    const config = error.config as InternalAxiosRequestConfig & { _retryCount?: number };
    const retryCount = config._retryCount ?? 0;
    const delays = [1000, 2000, 4000];

    if (retryCount < delays.length) {
      config._retryCount = retryCount + 1;
      await sleep(delays[retryCount]);
      return httpClient(config);
    }

    throw new AppApiError(
      category,
      error.message || 'Request failed after retries',
      error.response?.status,
      error,
    );
  },
);

export type { ApiError as ApiErrorType };
