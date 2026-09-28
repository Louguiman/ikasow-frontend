import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { PaginatedResponse } from './types';

// Define types for API requests/responses
export interface Agency {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  logo?: string;
  website?: string;
  /**
   * Public-portal identity, generated on create and validated for uniqueness
   * on update. Resolved by AgencyContextMiddleware to scope every public row.
   */
  subdomain: string;
  primaryColor?: string;
  secondaryColor?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgencyDto {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  logo?: string;
  website?: string;
  /**
   * Optional: the backend generates a unique subdomain from `name` when this is
   * omitted. Every field below `name` is also present on the backend DTO; there
   * is no `description` column, so adding one here would 400.
   */
  subdomain?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export interface UpdateAgencyDto extends Partial<CreateAgencyDto> {
  isActive?: boolean;
}

export interface AgencyFilters {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

// Create base query with reauth wrapper for agencies endpoint
const agenciesBaseQuery = createEndpointBaseQuery('/agencies');

const agenciesBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await agenciesBaseQuery(args, api, extraOptions);

  // Handle 401 Unauthorized
  if (result.error && result.error.status === 401) {
    console.warn('Authentication failed (401) - clearing auth state');
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = '/auth';
  }

  // Handle 403 Forbidden - pass through for component handling
  if (result.error && result.error.status === 403) {
    console.warn('Access forbidden (403) - insufficient permissions');
  }

  return result;
};

// Create the agencies API slice
export const agenciesApi = createApi({
  reducerPath: 'agenciesApi',
  baseQuery: agenciesBaseQueryWithReauth,
  tagTypes: ['Agency', 'Agencies'],
  endpoints: (builder) => ({
    // Get all agencies with filters (PLATFORM_ADMIN only)
    getAgencies: builder.query<PaginatedResponse<Agency>, AgencyFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.search) params.append('search', filters.search);
        if (filters.isActive !== undefined) params.append('isActive', filters.isActive.toString());
        
        return `?${params.toString()}`;
      },
      providesTags: ['Agencies'],
    }),

    // Get agency by ID
    getAgencyById: builder.query<Agency, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Agency', id }],
    }),

    // Create agency (PLATFORM_ADMIN only)
    createAgency: builder.mutation<Agency, CreateAgencyDto>({
      query: (agency) => ({
        url: '',
        method: 'POST',
        body: agency,
      }),
      invalidatesTags: ['Agencies'],
    }),

    // Update agency
    updateAgency: builder.mutation<Agency, { id: string; data: UpdateAgencyDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Agency', id },
        'Agencies',
      ],
    }),

    // Delete agency (PLATFORM_ADMIN only)
    deleteAgency: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Agency', id },
        'Agencies',
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetAgenciesQuery,
  useGetAgencyByIdQuery,
  useCreateAgencyMutation,
  useUpdateAgencyMutation,
  useDeleteAgencyMutation,
} = agenciesApi;
