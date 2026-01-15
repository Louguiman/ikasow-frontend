import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

// Define types for API requests/responses
export interface Tenant {
  id: string;
  agencyId: string;
  propertyId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  leaseStartDate?: string;
  leaseEndDate?: string;
  rentAmount?: number;
  depositAmount?: number;
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  property?: {
    id: string;
    title: string;
  };
}

export interface CreateTenantDto {
  agencyId?: string; // Set by backend from user context
  propertyId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  leaseStartDate?: string;
  leaseEndDate?: string;
  rentAmount?: number;
  depositAmount?: number;
  status?: string;
  notes?: string;
}

export interface UpdateTenantDto extends Partial<CreateTenantDto> { }

export interface TenantFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  propertyId?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Payment {
  id: string;
  tenantId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  status: string;
  notes?: string;
  createdAt: string;
}

// Create base query with reauth wrapper for tenants endpoint
const tenantsBaseQuery = createEndpointBaseQuery('/tenants');

const tenantsBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await tenantsBaseQuery(args, api, extraOptions);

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

// Create the tenants API slice
export const tenantsApi = createApi({
  reducerPath: 'tenantsApi',
  baseQuery: tenantsBaseQueryWithReauth,
  tagTypes: ['Tenant', 'Tenants', 'TenantPayments'],
  endpoints: (builder) => ({
    // Get all tenants with filters
    getTenants: builder.query<PaginatedResponse<Tenant>, TenantFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.status) params.append('status', filters.status);
        if (filters.search) params.append('search', filters.search);
        if (filters.propertyId) params.append('propertyId', filters.propertyId);

        return `?${params.toString()}`;
      },
      providesTags: ['Tenants'],
    }),

    // Get tenant by ID
    getTenantById: builder.query<Tenant, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Tenant', id }],
    }),

    // Create tenant
    createTenant: builder.mutation<Tenant, CreateTenantDto>({
      query: (tenant) => ({
        url: '',
        method: 'POST',
        body: tenant,
      }),
      invalidatesTags: ['Tenants'],
    }),

    // Update tenant
    updateTenant: builder.mutation<Tenant, { id: string; data: UpdateTenantDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Tenant', id },
        'Tenants',
      ],
    }),

    // Delete tenant
    deleteTenant: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Tenant', id },
        'Tenants',
      ],
    }),

    // Get tenant payment history
    getTenantPayments: builder.query<Payment[], string>({
      query: (id) => `/${id}/payments`,
      providesTags: (result, error, id) => [{ type: 'TenantPayments', id }],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetTenantsQuery,
  useGetTenantByIdQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useDeleteTenantMutation,
  useGetTenantPaymentsQuery,
} = tenantsApi;
