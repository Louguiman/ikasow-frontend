import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

// Define types for API requests/responses
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  agencyId?: string;
  role?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  agencyId?: string;
  isActive: boolean;
}

export enum UserRole {
  PLATFORM_ADMIN = 'platform-admin',
  ADMIN = 'admin',
  AGENT = 'agent',
  ACCOUNTANT = 'accountant',
  TENANT = 'tenant',
  CLIENT = 'client',
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
}

// Create the auth API slice
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User', 'Profile'],
  endpoints: (builder) => ({
    // Login
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Store token and user in localStorage
          localStorage.setItem('access_token', data.access_token);
          localStorage.setItem('user', JSON.stringify(data.user));
        } catch (error) {
          console.error('Login failed:', error);
        }
      },
    }),

    // Register
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Store token and user in localStorage
          localStorage.setItem('access_token', data.access_token);
          localStorage.setItem('user', JSON.stringify(data.user));
        } catch (error) {
          console.error('Registration failed:', error);
        }
      },
    }),

    // Get current user profile
    getProfile: builder.query<User, void>({
      query: () => '/users/profile',
      providesTags: ['Profile'],
    }),

    // Update profile
    updateProfile: builder.mutation<User, UpdateProfileRequest>({
      query: (updates) => ({
        url: '/users/profile',
        method: 'PATCH',
        body: updates,
      }),
      invalidatesTags: ['Profile'],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Update user in localStorage
          localStorage.setItem('user', JSON.stringify(data));
        } catch (error) {
          console.error('Profile update failed:', error);
        }
      },
    }),

    // Logout (client-side only, no backend endpoint needed)
    logout: builder.mutation<void, void>({
      queryFn: () => {
        // Clear localStorage
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        return { data: undefined };
      },
    }),
  }),
});

// Export hooks for usage in components
export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useLogoutMutation,
} = authApi;

// Helper function to get stored user
export const getStoredUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// Helper function to get stored token
export const getStoredToken = (): string | null => {
  return localStorage.getItem('access_token');
};

// Helper function to check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getStoredToken();
};
