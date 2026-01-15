import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

// Define types for API responses
export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  property: {
    id: string;
    title: string;
    address?: string;
    city?: string;
    price?: number;
  };
  createdAt: string;
  isConverted: boolean;
  convertedToClientId?: string;
}

export interface LeadsResponse {
  data: Lead[];
  total: number;
  page: number;
  limit: number;
}

export interface ConvertLeadResponse {
  lead: Lead;
  clientId: string;
}

// Create the admin API slice
export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Leads', 'Lead'],
  endpoints: (builder) => ({
    // Get paginated list of leads
    getLeads: builder.query<LeadsResponse, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());
        return `/leads?${params.toString()}`;
      },
      providesTags: ['Leads'],
    }),

    // Get lead by ID
    getLeadById: builder.query<Lead, string>({
      query: (id) => `/leads/${id}`,
      providesTags: (result, error, id) => [{ type: 'Lead', id }],
    }),

    // Convert lead to client
    convertLeadToClient: builder.mutation<ConvertLeadResponse, string>({
      query: (id) => ({
        url: `/leads/${id}/convert-to-client`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Lead', id },
        'Leads',
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetLeadsQuery,
  useGetLeadByIdQuery,
  useConvertLeadToClientMutation,
} = adminApi;
