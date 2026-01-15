import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

// Get API base URL from environment or use default
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor - Add JWT token to all requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('access_token');
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data,
      });
    }

    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response.data,
      });
    }

    return response;
  },
  (error: AxiosError) => {
    // Log error in development
    if (import.meta.env.DEV) {
      console.error('[API Response Error]', {
        url: error.config?.url,
        status: error.response?.status,
        data: error.response?.data,
      });
    }

    // Handle specific error cases
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as any;

      switch (status) {
        case 401:
          // Unauthorized - Clear token and redirect to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          
          // Only show toast if not already on login page
          if (!window.location.pathname.includes('/login')) {
            toast.error('Session expirée. Veuillez vous reconnecter.');
            window.location.href = '/login';
          }
          break;

        case 403:
          // Forbidden - Insufficient permissions
          toast.error(
            data?.message || 'Vous n\'avez pas les permissions nécessaires pour cette action.'
          );
          break;

        case 404:
          // Not found
          toast.error(data?.message || 'Ressource introuvable.');
          break;

        case 409:
          // Conflict (e.g., duplicate email)
          toast.error(data?.message || 'Cette ressource existe déjà.');
          break;

        case 422:
          // Validation error
          if (data?.message) {
            if (Array.isArray(data.message)) {
              data.message.forEach((msg: string) => toast.error(msg));
            } else {
              toast.error(data.message);
            }
          } else {
            toast.error('Données invalides. Veuillez vérifier votre saisie.');
          }
          break;

        case 500:
          // Server error
          toast.error('Erreur serveur. Veuillez réessayer plus tard.');
          break;

        default:
          // Generic error
          toast.error(data?.message || 'Une erreur est survenue.');
      }
    } else if (error.request) {
      // Request made but no response received
      toast.error('Impossible de contacter le serveur. Vérifiez votre connexion.');
    } else {
      // Something else happened
      toast.error('Une erreur inattendue est survenue.');
    }

    return Promise.reject(error);
  }
);

export default apiClient;

// Helper function to handle file uploads
export const uploadFile = async (
  endpoint: string,
  file: File,
  fieldName: string = 'file',
  additionalData?: Record<string, any>
) => {
  const formData = new FormData();
  formData.append(fieldName, file);

  // Add any additional data
  if (additionalData) {
    Object.keys(additionalData).forEach((key) => {
      formData.append(key, additionalData[key]);
    });
  }

  return apiClient.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Helper function to download files
export const downloadFile = async (endpoint: string, filename: string) => {
  const response = await apiClient.get(endpoint, {
    responseType: 'blob',
  });

  // Create a download link
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
