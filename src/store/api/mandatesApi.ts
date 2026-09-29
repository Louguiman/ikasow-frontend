import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Mandates are the Form 1 of the property: a signed contract that makes an
 * agency the sole or non-sole agent for a property. They sit next to leases —
 * a lease is the tenant/rent side of the agency, a mandate the owner/sale side.
 *
 * Mirrors `MandateStatus` / `MandateType` (ikasow-backend/src/mandates/entities/mandate.entity.ts).
 */

export type MandateStatus = 'active' | 'expired' | 'cancelled';

export type MandateType = 'sale' | 'rental' | 'both';

export const MANDATE_STATUS_LABELS: Record<MandateStatus, string> = {
  active: 'En cours',
  expired: 'Expiré',
  cancelled: 'Annulé',
};

export const MANDATE_TYPE_LABELS: Record<MandateType, string> = {
  sale: 'Vente',
  rental: 'Location',
  both: 'Vente et location',
};

export interface MandateProperty {
  id: string;
  title: string;
  city?: string;
}

export interface Mandate {
  id: string;
  agencyId: string;
  propertyId: string;
  type: MandateType;
  /** ISO date, `YYYY-MM-DD`. A `date` column, so no time and no zone. */
  startDate: string;
  endDate: string;
  commissionPercentage: number;
  status: MandateStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  property?: MandateProperty;
}

/**
 * Mirrors `CreateMandateDto`. There is no `status`: the server always creates a
 * mandate `active`, the only way out is `PATCH /mandates/:id/cancel` or the
 * expiry sweep, and `agencyId` comes from the request context.
 */
export interface CreateMandateDto {
  propertyId: string;
  type: MandateType;
  startDate: string;
  endDate: string;
  commissionPercentage: number;
  notes?: string;
}

export interface UpdateMandateDto {
  propertyId?: string;
  type?: MandateType;
  startDate?: string;
  endDate?: string;
  commissionPercentage?: number;
  notes?: string;
}

export interface MandateFilters {
  page?: number;
  limit?: number;
  status?: MandateStatus;
  type?: MandateType;
  propertyId?: string;
}

export const mandatesApi = createApi({
  reducerPath: 'mandatesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Mandates'],
  endpoints: (builder) => ({
    getMandates: builder.query<PaginatedResponse<Mandate>, MandateFilters | void>({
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
      providesTags: ['Mandates'],
    }),

    getMandate: builder.query<Mandate, string>({
      query: (id) => `/mandates/${id}`,
      providesTags: ['Mandates'],
      extraOptions: { skip: (id: string) => !id },
    }),

    createMandate: builder.mutation<Mandate, CreateMandateDto>({
      query: (body) => ({ url: '/mandates', method: 'POST', body }),
      invalidatesTags: ['Mandates'],
    }),

    updateMandate: builder.mutation<Mandate, { id: string; data: UpdateMandateDto }>({
      query: ({ id, data }) => ({ url: `/mandates/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Mandates'],
    }),

    /**
     * Ends a mandate early. The server refuses anything but an `active`
     * mandate, so a closed mandate is not rewritten.
     */
    cancelMandate: builder.mutation<Mandate, string>({
      query: (id) => ({ url: `/mandates/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['Mandates'],
    }),

    /**
     * Marks mandates whose term has run out as `expired`. The sweep is
     * idempotent and returns how many rows changed, so the caller can show the
     * count; the status reads `expired` whether or not it has been run.
     */
    expireMandates: builder.mutation<{ updated: number }, void>({
      query: () => ({ url: '/mandates/expire', method: 'GET' }),
      invalidatesTags: ['Mandates'],
    }),

    deleteMandate: builder.mutation<void, string>({
      query: (id) => ({ url: `/mandates/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Mandates'],
    }),
  }),
});

export const {
  useGetMandatesQuery,
  useGetMandateQuery,
  useCreateMandateMutation,
  useUpdateMandateMutation,
  useCancelMandateMutation,
  useExpireMandatesMutation,
  useDeleteMandateMutation,
} = mandatesApi;