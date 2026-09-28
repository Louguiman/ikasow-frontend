import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { resolvePublicAgencyIdentifier } from '../../lib/publicAgency';

// Get API base URL from environment or use default
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Resolved once at module load: it cannot change without a reload anyway.
const AGENCY_IDENTIFIER = resolvePublicAgencyIdentifier();

// Define types for API responses
export interface PublicProperty {
  id: string;
  slug: string;
  title: string;
  description: string;
  type: string;
  operationType: 'sale' | 'rent' | 'lease';
  city: string;
  price: number;
  size: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  images: PropertyImage[];
  publishedAt: string;
}

/**
 * Mirrors the backend `PropertyImageDto`. `altText` has no column yet, so it is
 * optional and the public UI falls back to the property title — declaring it required
 * would have hidden that.
 */
export interface PropertyImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  largeUrl?: string;
  filename?: string;
  order?: number;
  altText?: string;
  isPrimary: boolean;
}

export interface PublicPropertyDetail extends PublicProperty {
  address: string;
  postalCode: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  agency: PublicAgency;
  structuredData: Record<string, unknown>;
}

export interface PublicAgency {
  id: string;
  name: string;
  logo?: string;
  email?: string;
  phone?: string;
  address?: string;
  description?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export interface PublicAgent {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  email: string;
}

export interface PublicCity {
  name: string;
  count: number;
  imageUrl: string;
}

export interface PropertyFilters {
  type?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minSize?: number;
  minRooms?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateLeadDto {
  propertyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

export interface LeadResponse {
  id: string;
  message: string;
}

// Create the public API slice
export const publicApi = createApi({
  reducerPath: 'publicApi',
  baseQuery: fetchBaseQuery({
    // The tenant is part of the path, not a header: the API resolves the agency from
    // `public/:agencyIdentifier` and 404s an identifier it cannot resolve. Setting the
    // baseUrl here means every endpoint below inherits it, so no individual query can
    // forget it the way the old `host` header did.
    baseUrl: `${API_BASE_URL}/public/${AGENCY_IDENTIFIER}`,
  }),
  tagTypes: ['Properties', 'Property', 'Agency', 'Agents'],
  endpoints: (builder) => ({
    // Get trending properties
    getTrendingProperties: builder.query<PaginatedResponse<PublicProperty>, number | void>({
      query: (limit = 6) => `/properties/trending?limit=${limit}`,
      providesTags: ['Properties'],
    }),

    // Get properties for rent
    getRentals: builder.query<PaginatedResponse<PublicProperty>, { page?: number; limit?: number } | void>({
      query: (params) => {
        const { page, limit } = params || {};
        const queryParams = new URLSearchParams();
        if (page) queryParams.append('page', page.toString());
        if (limit) queryParams.append('limit', limit.toString());
        return `/properties/rentals?${queryParams.toString()}`;
      },
      providesTags: ['Properties'],
    }),

    // Get properties for sale
    getSales: builder.query<PaginatedResponse<PublicProperty>, { page?: number; limit?: number } | void>({
      query: (params) => {
        const { page, limit } = params || {};
        const queryParams = new URLSearchParams();
        if (page) queryParams.append('page', page.toString());
        if (limit) queryParams.append('limit', limit.toString());
        return `/properties/sales?${queryParams.toString()}`;
      },
      providesTags: ['Properties'],
    }),

    // Get paginated list of published properties with filters
    getPublicProperties: builder.query<PaginatedResponse<PublicProperty>, PropertyFilters>({
      query: (filters) => {
        const params = new URLSearchParams();

        if (filters.type) params.append('type', filters.type);
        if (filters.city) params.append('city', filters.city);
        if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
        // Updated backend handles generic 'properties' search too
        if (filters.search) params.append('search', filters.search);
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());

        return `/properties?${params.toString()}`;
      },
      providesTags: ['Properties'],
    }),

    // Get property detail by slug
    getPublicPropertyBySlug: builder.query<PublicPropertyDetail, string>({
      query: (slug) => `/properties/slug/${slug}`,
      providesTags: (result, error, slug) => [{ type: 'Property', id: slug }],
    }),

    // Get agency information
    getAgencyInfo: builder.query<PublicAgency, void>({
      query: () => '/agency',
      providesTags: ['Agency'],
    }),

    // Get top cities
    getTopCities: builder.query<PublicCity[], number | void>({
      query: (limit = 4) => `/cities/top?limit=${limit}`,
      providesTags: ['Properties'],
    }),

    // Get public agent profiles
    getPublicAgents: builder.query<PublicAgent[], void>({
      query: () => '/agents',
      providesTags: ['Agents'],
    }),

    // Submit a lead (contact form)
    createLead: builder.mutation<LeadResponse, CreateLeadDto>({
      query: (lead) => ({
        url: '/leads',
        method: 'POST',
        body: lead,
      }),
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetTrendingPropertiesQuery,
  useGetRentalsQuery,
  useGetSalesQuery,
  useGetPublicPropertiesQuery,
  useGetPublicPropertyBySlugQuery,
  useGetAgencyInfoQuery,
  useGetTopCitiesQuery,
  useGetPublicAgentsQuery,
  useCreateLeadMutation,
} = publicApi;
