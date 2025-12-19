import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { tokenManager } from './tokenManager';

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

type RefreshResponse = {
  accessToken: string;
  tokenType?: string;
};

type RetriableConfig = AxiosRequestConfig & { _retry?: boolean };

const refreshHttp = axios.create({
  baseURL,
  withCredentials: true,
});

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
});

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = refreshHttp
      .post<RefreshResponse>('/auth/refresh')
      .then((response) => {
        const nextToken = response.data?.accessToken ?? null;
        tokenManager.set(nextToken);
        return nextToken;
      })
      .catch((error) => {
        tokenManager.clear();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

apiClient.interceptors.request.use((config) => {
  const token = tokenManager.get();
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const originalRequest = error.config as RetriableConfig | undefined;

    if (
      originalRequest &&
      (status === 401 || status === 403) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${newToken}`,
          };
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export { apiClient, refreshAccessToken };

