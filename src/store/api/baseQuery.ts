import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { show401Toast, showNetworkErrorToast } from '@/lib/errorHandling';

// Get API base URL from environment or use default
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Validates if a JWT token is present and not obviously expired
 * Note: This is a basic check. Full validation happens on the backend.
 */
const isTokenValid = (token: string | null): boolean => {
  if (!token) return false;
  
  try {
    // JWT tokens have 3 parts separated by dots
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Decode the payload (second part)
    const payload = JSON.parse(atob(parts[1]));
    
    // Check if token has an expiration and if it's expired
    if (payload.exp) {
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      const currentTime = Date.now();
      
      // Token is expired
      if (currentTime >= expirationTime) {
        console.warn('Token has expired');
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error validating token:', error);
    return false;
  }
};

/**
 * Base query configuration with automatic token injection and validation
 */
export const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers) => {
    // Get auth token from localStorage
    const token = localStorage.getItem('access_token');
    
    // Validate token before adding to headers
    if (token && isTokenValid(token)) {
      headers.set('Authorization', `Bearer ${token}`);
    } else if (token && !isTokenValid(token)) {
      // Token exists but is invalid/expired - clear it
      console.warn('Invalid or expired token detected - clearing auth state');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
    }
    
    return headers;
  },
});

/**
 * Enhanced base query with automatic reauth handling
 * 
 * Handles:
 * - 401 errors: Clears auth state and redirects to login
 * - 403 errors: Passes through for component-level handling
 * - Network errors: Provides retry capability
 */
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Handle 401 Unauthorized - token expired or invalid
  if (result.error && result.error.status === 401) {
    console.warn('Authentication failed (401) - clearing auth state and redirecting to login');
    
    // Show toast notification
    show401Toast();
    
    // Clear authentication state
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    
    // Redirect to login page after a short delay to show the toast
    setTimeout(() => {
      window.location.href = '/auth';
    }, 1000);
    
    // Return the error for the component to handle if needed
    return result;
  }

  // Handle 403 Forbidden - insufficient permissions
  // Pass through to component level for specific error handling
  if (result.error && result.error.status === 403) {
    console.warn('Access forbidden (403) - insufficient permissions');
    // Don't show toast here - let components handle this with context-specific messages
    // Don't redirect, let components handle this gracefully
    return result;
  }

  // Handle network errors
  if (result.error && 'originalStatus' in result.error && result.error.originalStatus === undefined) {
    console.error('Network error detected - unable to connect to server');
    
    // Show network error toast
    showNetworkErrorToast();
    
    // Pass through to component level for retry logic
    return result;
  }

  return result;
};

/**
 * Helper to create a base query for a specific endpoint path with token validation
 */
export const createEndpointBaseQuery = (endpointPath: string) => {
  return fetchBaseQuery({
    baseUrl: `${API_BASE_URL}${endpointPath}`,
    prepareHeaders: (headers) => {
      // Get auth token from localStorage
      const token = localStorage.getItem('access_token');
      
      // Validate token before adding to headers
      if (token && isTokenValid(token)) {
        headers.set('Authorization', `Bearer ${token}`);
      } else if (token && !isTokenValid(token)) {
        // Token exists but is invalid/expired - clear it
        console.warn('Invalid or expired token detected - clearing auth state');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      }
      
      return headers;
    },
  });
};
