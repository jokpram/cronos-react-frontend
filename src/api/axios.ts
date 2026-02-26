import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import toast from 'react-hot-toast';

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:9000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

instance.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

instance.interceptors.response.use(
    (response) => {
        // Handle standardized ApiResponse
        const res = response.data;
        if (res && res.success && res.message && response.config.method !== 'get') {
            toast.success(res.message);
        }
        return response;
    },
    (error) => {
        if (error.response) {
            const { status, data } = error.response;

            if (status === 401) {
                useAuthStore.getState().logout();
                toast.error("Session expired. Please login again.");
            } else if (data && data.message) {
                // Show business error from backend
                toast.error(data.message);
            } else {
                toast.error("An unexpected error occurred.");
            }
        } else {
            toast.error("Network error. Please check your connection.");
        }
        return Promise.reject(error);
    }
);

export default instance;
