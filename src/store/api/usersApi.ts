import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { UserRole } from '@/lib/permissions';

// Define types for API requests/responses
export interface User {
  id: string;
  agencyId?: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  agencyId?: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface UpdateUserDto {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  role?: UserRole;
  search?: string;
  agencyId?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Create base query with reauth wrapper for users endpoint
const usersBaseQuery = createEndpointBaseQuery('/users');

const usersBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await usersBaseQuery(args, api, extraOptions);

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

// Create the users API slice
export const usersApi = createApi({
  reducerPath: 'usersApi',
  baseQuery: usersBaseQueryWithReauth,
  tagTypes: ['User', 'Users'],
  endpoints: (builder) => ({
    // Get all users with filters
    getUsers: builder.query<PaginatedResponse<User>, UserFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.role) params.append('role', filters.role);
        if (filters.search) params.append('search', filters.search);
        if (filters.agencyId) params.append('agencyId', filters.agencyId);
        
        return `?${params.toString()}`;
      },
      providesTags: ['Users'],
    }),

    // Get user by ID
    getUserById: builder.query<User, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),

    // Create user
    createUser: builder.mutation<User, CreateUserDto>({
      query: (user) => ({
        url: '',
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['Users'],
    }),

    // Update user
    updateUser: builder.mutation<User, { id: string; data: UpdateUserDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        'Users',
      ],
    }),

    // Delete user
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'User', id },
        'Users',
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = usersApi;
