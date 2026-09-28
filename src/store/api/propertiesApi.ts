import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { PaginatedResponse } from './types';

// Define types for API requests/responses
export interface PropertyImage {
  id: string;
  propertyId: string;
  url: string;
  altText?: string;
  isPrimary: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface Property {
  id: string;
  agencyId: string;
  title: string;
  description: string;
  type: string;
  /** `PropertyOperation` on the entity: sale | rent | lease. */
  operationType: 'sale' | 'rent' | 'lease';
  address: string;
  city: string;
  postalCode?: string;
  price: number;
  size: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  status: string;
  publishedAt?: string;
  viewCount: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  slug?: string;
  images?: PropertyImage[]; // Added images relation
  createdAt: string;
  updatedAt: string;
}

export interface CreatePropertyDto {
  agencyId?: string; // Set by backend from user context
  title: string;
  description: string;
  type: string;
  address: string;
  city: string;
  postalCode: string;
  price: number;
  size: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  operationType: 'sale' | 'rent' | 'lease';
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
}

export interface UpdatePropertyDto extends Partial<CreatePropertyDto> { }

export interface PropertyFilters {
  page?: number;
  limit?: number;
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: string;
}

// Create base query with reauth wrapper for properties endpoint
const propertiesBaseQuery = createEndpointBaseQuery('/properties');

const propertiesBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await propertiesBaseQuery(args, api, extraOptions);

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

// Create the properties API slice
export const propertiesApi = createApi({
  reducerPath: 'propertiesApi',
  baseQuery: propertiesBaseQueryWithReauth,
  tagTypes: ['Property', 'Properties', 'PropertyImages'],
  endpoints: (builder) => ({
    // Get all properties with filters
    getProperties: builder.query<PaginatedResponse<Property>, PropertyFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.city) params.append('city', filters.city);
        if (filters.type) params.append('type', filters.type);
        if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
        if (filters.status) params.append('status', filters.status);

        return `?${params.toString()}`;
      },
      providesTags: ['Properties'],
    }),

    // Get property by ID
    getPropertyById: builder.query<Property, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Property', id }],
    }),

    // Create property
    createProperty: builder.mutation<Property, CreatePropertyDto>({
      query: (property) => ({
        url: '',
        method: 'POST',
        body: property,
      }),
      invalidatesTags: ['Properties'],
    }),

    // Update property
    updateProperty: builder.mutation<Property, { id: string; data: UpdatePropertyDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Property', id },
        'Properties',
      ],
    }),

    // Delete property
    deleteProperty: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Property', id },
        'Properties',
      ],
    }),

    // Upload property image
    uploadPropertyImage: builder.mutation<PropertyImage, { id: string; file: File }>({
      query: ({ id, file }) => {
        const formData = new FormData();
        formData.append('image', file);

        return {
          url: `/${id}/images`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Property', id },
        { type: 'PropertyImages', id },
      ],
    }),

    // Get property images
    getPropertyImages: builder.query<PropertyImage[], string>({
      query: (id) => `/${id}/images`,
      providesTags: (result, error, id) => [{ type: 'PropertyImages', id }],
    }),

    // Delete property image
    deletePropertyImage: builder.mutation<void, { propertyId: string; imageId: string }>({
      query: ({ propertyId, imageId }) => ({
        url: `/${propertyId}/images/${imageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { propertyId }) => [
        { type: 'Property', id: propertyId },
        { type: 'PropertyImages', id: propertyId },
      ],
    }),

    // Publish property
    publishProperty: builder.mutation<Property, string>({
      query: (id) => ({
        url: `/${id}/publish`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Property', id },
        'Properties',
      ],
    }),

    // Unpublish property
    unpublishProperty: builder.mutation<Property, string>({
      query: (id) => ({
        url: `/${id}/unpublish`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Property', id },
        'Properties',
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetPropertiesQuery,
  useGetPropertyByIdQuery,
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
  useDeletePropertyMutation,
  useUploadPropertyImageMutation,
  useGetPropertyImagesQuery,
  useDeletePropertyImageMutation,
  usePublishPropertyMutation,
  useUnpublishPropertyMutation,
} = propertiesApi;
