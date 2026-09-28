import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { PaginatedResponse } from './types';

// Define types for API requests/responses
/** Mirrors `TenantStatus` in the backend's tenant.entity.ts. */
export type TenantStatus = 'active' | 'pending' | 'inactive' | 'terminated';

/** Mirrors `PaymentFrequency` in the backend's tenant.entity.ts. */
export type PaymentFrequency = 'monthly' | 'quarterly' | 'yearly';

/**
 * Mirrors the `Tenant` entity (src/tenants/entities/tenant.entity.ts).
 *
 * There is no `rentAmount` and no `notes` column: the frequency is
 * `paymentFrequency`. The old type declared both `rentAmount` and `notes`, so the
 * list rendered an empty rent and the detail page showed a field the API never
 * returns.
 *
 * **No lease fields.** `leaseStartDate`, `leaseEndDate`, `monthlyRent` and
 * `depositAmount` were removed by `1764366900000-AddLeasesAndDropTenantLeaseColumns`
 * and now live in `leases` — a tenant has one row, so a renewal used to overwrite
 * the contract it replaced. Read them through `useGetTenantCurrentLeaseQuery` /
 * `useGetTenantLeasesQuery` in `leasesApi`, and send them through `leasesApi`'s
 * mutations: the tenant DTOs reject them with a 400 now.
 *
 * `paymentFrequency` stayed on the tenant: it describes how the tenant is billed,
 * which the invoice flow reads without a lease lookup.
 */
export interface Tenant {
  id: string;
  agencyId: string;
  propertyId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  /** How the tenant is billed. Contract terms are on `leases`, not here. */
  paymentFrequency?: PaymentFrequency;
  status: TenantStatus;
  createdAt: string;
  updatedAt: string;
  property?: {
    id: string;
    title: string;
  };
}

/**
 * Mirrors `CreateTenantDto` (src/tenants/dto/create-tenant.dto.ts).
 *
 * `agencyId` is set by the backend from the request context, so it is not sent.
 * `monthlyRent` was `rentAmount` here and `paymentFrequency` was missing
 * entirely; both meant the form could not satisfy the DTO, and the unknown key
 * was rejected outright by forbidNonWhitelisted.
 *
 * The four contract fields are gone from this DTO along with their columns. A
 * tenant is created first and its lease after, which is why this type has no
 * lease keys at all: `forbidNonWhitelisted` answers 400 for one.
 */
export interface CreateTenantDto {
  propertyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  paymentFrequency: PaymentFrequency;
  status?: TenantStatus;
}

export interface UpdateTenantDto extends Partial<CreateTenantDto> { }

export interface TenantFilters {
  page?: number;
  limit?: number;
  status?: TenantStatus;
  search?: string;
  propertyId?: string;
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
