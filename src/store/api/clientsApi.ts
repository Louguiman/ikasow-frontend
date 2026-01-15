import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

// Define types for API requests/responses
export interface Client {
  id: string;
  agencyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  budget?: number;
  propertyType?: string;
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientDto {
  agencyId?: string; // Set by backend from user context
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  budget?: number;
  propertyType?: string;
  notes?: string;
  status?: string;
}

export interface UpdateClientDto extends Partial<CreateClientDto> {}

export interface ClientFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface MatchPropertiesDto {
  type?: string;
  city?: string;
  price?: number;
}

export interface MatchedClient extends Client {
  matchScore: number;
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

    // Match clients to property criteria
    matchProperties: builder.query<MatchedClient[], MatchPropertiesDto>({
      query: (criteria) => {
        const params = new URLSearchParams();
        if (criteria.type) params.append('type', criteria.type);
        if (criteria.city) params.append('city', criteria.city);
        if (criteria.price !== undefined) params.append('price', criteria.price.toString());
        
        return `/match-properties?${params.toString()}`;
      },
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
  useMatchPropertiesQuery,
} = clientsApi;
