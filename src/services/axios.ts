import axios from 'axios';
import { useAuthStore } from '@/store/auth-store';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000
});

axiosInstance.interceptors.request.use(
  config => {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`);
    }

    // Let the browser set the multipart boundary for FormData.
    if (config.data instanceof FormData) {
      config.headers.delete('Content-Type');
    }

    return config;
  },
  error => Promise.reject(error)
);

export default axiosInstance;
