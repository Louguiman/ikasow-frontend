import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { PaginatedResponse } from './types';

/**
 * `src/store/api/leadsApi.ts` used to be an empty file: the lead endpoints were
 * never wired up, so the contact form on the property page only fired a toast.
 */

/** Mirrors `Lead` (src/leads/entities/lead.entity.ts). */
export interface Lead {
  id: string;
  agencyId: string;
  propertyId: string;
  property?: { id: string; title: string };
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  source: string;
  isConverted: boolean;
  convertedToClientId?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Every field is required by `CreateLeadDto`; `message` is at least 10
 * characters and `phone` between 5 and 20, so both are validated client-side
 * to surface the problem before the round-trip.
 */
export interface CreateLeadDto {
  propertyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

export interface LeadFilters {
  page?: number;
  limit?: number;
}

// Create base query with reauth wrapper for leads endpoint
const leadsBaseQuery = createEndpointBaseQuery('/leads');

const leadsBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await leadsBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    console.warn('Authentication failed (401) - clearing auth state');
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = '/auth';
  }

  return result;
};

// Create the leads API slice
export const leadsApi = createApi({
  reducerPath: 'leadsApi',
  baseQuery: leadsBaseQueryWithReauth,
  tagTypes: ['Lead', 'Leads'],
  endpoints: (builder) => ({
    // Get all leads
    getLeads: builder.query<PaginatedResponse<Lead>, LeadFilters | void>({
      query: (filters) => {
        // Same shape as the public list endpoints: destructure so the `void`
        // arm narrows away, since `?.` does not apply to `void`.
        const { page, limit } = filters || {};
        const params = new URLSearchParams();
        if (page) params.append('page', page.toString());
        if (limit) params.append('limit', limit.toString());
        return params.toString() ? `?${params.toString()}` : '';
      },
      providesTags: ['Leads'],
    }),

    // Get lead by ID
    getLeadById: builder.query<Lead, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Lead', id }],
    }),

    // Create lead
    createLead: builder.mutation<Lead, CreateLeadDto>({
      query: (lead) => ({
        url: '',
        method: 'POST',
        body: lead,
      }),
      invalidatesTags: ['Leads'],
    }),

    // Convert lead into a client
    convertToClient: builder.mutation<
      { lead: Lead; clientId: string },
      string
    >({
      query: (id) => ({
        url: `/${id}/convert-to-client`,
        method: 'POST',
      }),
      invalidatesTags: ['Leads'],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useGetLeadByIdQuery,
  useCreateLeadMutation,
  useConvertToClientMutation,
} = leadsApi;
