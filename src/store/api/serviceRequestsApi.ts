import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

// Define types for API requests/responses based on backend entity
export enum ServiceRequestStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ServiceRequestPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export interface ServiceRequest {
  id: string;
  agencyId: string;
  tenantId: string;
  propertyId: string;
  title: string;
  description: string;
  status: ServiceRequestStatus;
  priority: ServiceRequestPriority;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  // Relations (if included in response)
  tenant?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  property?: {
    id: string;
    title: string;
    address: string;
    city: string;
  };
}

export interface CreateServiceRequestDto {
  tenantId: string;
  propertyId: string;
  title: string;
  description: string;
  status?: ServiceRequestStatus;
  priority?: ServiceRequestPriority;
}

export interface UpdateServiceRequestDto extends Partial<CreateServiceRequestDto> { }

export interface ServiceRequestFilters {
  page?: number;
  limit?: number;
  status?: ServiceRequestStatus;
  priority?: ServiceRequestPriority;
  tenantId?: string;
  propertyId?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Create base query with reauth wrapper for service requests endpoint
const serviceRequestsBaseQuery = createEndpointBaseQuery('/service-requests');

const serviceRequestsBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await serviceRequestsBaseQuery(args, api, extraOptions);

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

// Create the service requests API slice
export const serviceRequestsApi = createApi({
  reducerPath: 'serviceRequestsApi',
  baseQuery: serviceRequestsBaseQueryWithReauth,
  tagTypes: ['ServiceRequest', 'ServiceRequests'],
  endpoints: (builder) => ({
    // Get all service requests with filters
    getServiceRequests: builder.query<PaginatedResponse<ServiceRequest>, ServiceRequestFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.status) params.append('status', filters.status);
        if (filters.priority) params.append('priority', filters.priority);
        if (filters.tenantId) params.append('tenantId', filters.tenantId);
        if (filters.propertyId) params.append('propertyId', filters.propertyId);

        return `?${params.toString()}`;
      },
      providesTags: ['ServiceRequests'],
    }),

    // Get service request by ID
    getServiceRequestById: builder.query<ServiceRequest, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'ServiceRequest', id }],
    }),

    // Get service requests by tenant ID
    getServiceRequestsByTenant: builder.query<ServiceRequest[], string>({
      query: (tenantId) => `/tenant/${tenantId}`,
      providesTags: (result, error, tenantId) => [
        { type: 'ServiceRequests', id: `tenant-${tenantId}` },
      ],
    }),

    // Create service request
    createServiceRequest: builder.mutation<ServiceRequest, CreateServiceRequestDto>({
      query: (serviceRequest) => ({
        url: '',
        method: 'POST',
        body: serviceRequest,
      }),
      invalidatesTags: ['ServiceRequests'],
    }),

    // Update service request
    updateServiceRequest: builder.mutation<ServiceRequest, { id: string; data: UpdateServiceRequestDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'ServiceRequest', id },
        'ServiceRequests',
      ],
    }),

    // Delete service request
    deleteServiceRequest: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ServiceRequests'],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetServiceRequestsQuery,
  useGetServiceRequestByIdQuery,
  useGetServiceRequestsByTenantQuery,
  useCreateServiceRequestMutation,
  useUpdateServiceRequestMutation,
  useDeleteServiceRequestMutation,
} = serviceRequestsApi;
