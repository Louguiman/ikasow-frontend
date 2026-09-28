import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { PaginatedResponse } from './types';

/** Mirrors `ClientStatus` in the backend's client.entity.ts. */
export type ClientStatus = 'active' | 'prospect' | 'former';

// Define types for API requests/responses
/**
 * Mirrors the `Client` entity (src/clients/entities/client.entity.ts).
 *
 * The budget is a range (`budgetMin`/`budgetMax`) and the preferences are
 * `simple-array` columns, so they come back as string arrays. This type
 * previously declared a single `budget` and a single `propertyType`, neither
 * of which is a column, so the form could not save what the API reads.
 */
export interface Client {
  id: string;
  agencyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  preferredPropertyType?: string[];
  preferredLocation?: string[];
  budgetMin?: number;
  budgetMax?: number;
  notes?: string;
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientDto {
  /** Set by the backend from the request context. */
  agencyId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  preferredPropertyType?: string[];
  preferredLocation?: string[];
  budgetMin?: number;
  budgetMax?: number;
  notes?: string;
  status?: ClientStatus;
}

export interface UpdateClientDto extends Partial<CreateClientDto> {}

export interface ClientFilters {
  page?: number;
  limit?: number;
  status?: ClientStatus;
  search?: string;
}

// Create base query with reauth wrapper for clients endpoint
const clientsBaseQuery = createEndpointBaseQuery('/clients');

const clientsBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await clientsBaseQuery(args, api, extraOptions);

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

// Create the clients API slice
export const clientsApi = createApi({
  reducerPath: 'clientsApi',
  baseQuery: clientsBaseQueryWithReauth,
  tagTypes: ['Client', 'Clients'],
  endpoints: (builder) => ({
    // Get all clients with filters
    getClients: builder.query<PaginatedResponse<Client>, ClientFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.status) params.append('status', filters.status);
        if (filters.search) params.append('search', filters.search);
        
        return `?${params.toString()}`;
      },
      providesTags: ['Clients'],
    }),

    // Get client by ID
    getClientById: builder.query<Client, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Client', id }],
    }),

    // Create client
    createClient: builder.mutation<Client, CreateClientDto>({
      query: (client) => ({
        url: '',
        method: 'POST',
        body: client,
      }),
      invalidatesTags: ['Clients'],
    }),

    // Update client
    updateClient: builder.mutation<Client, { id: string; data: UpdateClientDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Client', id },
        'Clients',
      ],
    }),

    // Delete client
    deleteClient: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Client', id },
        'Clients',
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetClientsQuery,
  useGetClientByIdQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
} = clientsApi;
