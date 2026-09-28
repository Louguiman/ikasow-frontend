import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Replaces `src/lib/api/leases.ts` and the tenant list the `Leases` page used to
 * render.
 *
 * That page called `useGetTenantsQuery` and read `leaseStartDate` / `leaseEndDate`
 * / `monthlyRent` / `depositAmount` off the tenant. Those columns are gone
 * (`1764366900000-AddLeasesAndDropTenantLeaseColumns`): a tenant has one row, so
 * a renewal overwrote the contract it replaced and there was no history to show.
 * The terms now live in `leases`, one row per signed contract.
 */

/** Mirrors `LeaseStatus` (ikasow-backend/src/leases/entities/lease.entity.ts). */
export type LeaseStatus = 'draft' | 'active' | 'terminated' | 'expired';

export const LEASE_STATUS_LABELS: Record<LeaseStatus, string> = {
  draft: 'Brouillon',
  active: 'En cours',
  terminated: 'Résilié',
  expired: 'Expiré',
};

export interface LeaseTenant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface LeaseProperty {
  id: string;
  title: string;
  address?: string;
}

export interface Lease {
  id: string;
  agencyId: string;
  tenantId: string;
  propertyId: string;
  /** ISO date, `YYYY-MM-DD`. A `date` column, so no time and no zone. */
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  status: LeaseStatus;
  notes: string | null;
  createdAt: string;
  tenant?: LeaseTenant;
  property?: LeaseProperty;
}

/**
 * Mirrors `CreateLeaseDto`. There is no `status`: the server always creates a
 * lease as `draft` and it enters force through `POST /leases/:id/activate`, so
 * `forbidNonWhitelisted` rejects a `status` here with a 400.
 *
 * `agencyId` is absent for the same reason as on payments — the server overwrites
 * it from the request context.
 */
export interface CreateLeaseDto {
  tenantId: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount?: number;
  notes?: string;
}

export interface UpdateLeaseDto {
  tenantId?: string;
  propertyId?: string;
  startDate?: string;
  endDate?: string;
  monthlyRent?: number;
  depositAmount?: number;
  notes?: string;
}

export interface LeaseFilters {
  page?: number;
  limit?: number;
  status?: LeaseStatus;
  tenantId?: string;
  propertyId?: string;
  search?: string;
}

export const leasesApi = createApi({
  reducerPath: 'leasesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Leases'],
  endpoints: (builder) => ({
    getLeases: builder.query<PaginatedResponse<Lease>, LeaseFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== null && value !== '') {
              params.append(key, String(value));
            }
          }
        }
        return params.toString() ? `?${params.toString()}` : '';
      },
      providesTags: ['Leases'],
    }),

    // `skip` so `useGetLeaseQuery(id ?? '')` on a route that has not resolved its
    // param yet does not fire a request for the empty string.
    getLease: builder.query<Lease, string>({
      query: (id) => `/leases/${id}`,
      providesTags: ['Leases'],
      extraOptions: { skip: (id) => !id },
    }),

    /**
     * A tenant's whole contract history, newest term first. Not paginated: the
     * endpoint returns a bare array because the list is bounded by how many
     * contracts one person has signed, and a pager over three rows is noise.
     */
    getTenantLeases: builder.query<Lease[], string>({
      query: (tenantId) => `/tenants/${tenantId}/leases`,
      providesTags: ['Leases'],
      extraOptions: { skip: (tenantId) => !tenantId },
    }),

    /**
     * The lease in force, or `null`. Separate from the history because the
     * tenant form needs "the running one" and an empty array does not say
     * "no contract at all".
     */
    getTenantCurrentLease: builder.query<Lease | null, string>({
      query: (tenantId) => `/tenants/${tenantId}/leases/current`,
      providesTags: ['Leases'],
      extraOptions: { skip: (tenantId) => !tenantId },
    }),

    createLease: builder.mutation<Lease, CreateLeaseDto>({
      query: (body) => ({ url: '/leases', method: 'POST', body }),
      invalidatesTags: ['Leases'],
    }),

    updateLease: builder.mutation<Lease, { id: string; data: UpdateLeaseDto }>({
      query: ({ id, data }) => ({
        url: `/leases/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Leases'],
    }),

    activateLease: builder.mutation<Lease, string>({
      query: (id) => ({ url: `/leases/${id}/activate`, method: 'PATCH' }),
      invalidatesTags: ['Leases'],
    }),

    terminateLease: builder.mutation<Lease, string>({
      query: (id) => ({ url: `/leases/${id}/terminate`, method: 'PATCH' }),
      invalidatesTags: ['Leases'],
    }),

    // `void`, not `{ success: boolean }`: the route is 204 with no body, and
    // `fetchBaseQuery` resolves an empty body to `null`. Nothing reads the result
    // — the caller only unwraps to surface a failure — so the honest type is the
    // one that says there is no payload to read.
    deleteLease: builder.mutation<void, string>({
      query: (id) => ({ url: `/leases/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Leases'],
    }),
  }),
});

export const {
  useGetLeasesQuery,
  useGetLeaseQuery,
  useGetTenantLeasesQuery,
  useGetTenantCurrentLeaseQuery,
  useCreateLeaseMutation,
  useUpdateLeaseMutation,
  useActivateLeaseMutation,
  useTerminateLeaseMutation,
  useDeleteLeaseMutation,
} = leasesApi;
