import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Activities are the agency's CRM interaction log with a client: a phone call,
 * an email, a property viewing, a meeting. They are the back end of a calendar-
 * adjacent view, keyed to the client they were had with.
 *
 * Mirrors `ActivityType` (ikasow-backend/src/activities/entities/activity.entity.ts).
 */

export type ActivityType =
  | 'phone-call'
  | 'email'
  | 'property-viewing'
  | 'meeting'
  | 'other';

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  'phone-call': 'Appel',
  email: 'Email',
  'property-viewing': 'Visite',
  meeting: 'Rendez-vous',
  other: 'Autre',
};

export interface ActivityClient {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
}

export interface ActivityProperty {
  id: string;
  title: string;
}

export interface ActivityUser {
  id: string;
  firstName?: string;
  lastName?: string;
}

export interface Activity {
  id: string;
  agencyId: string;
  clientId: string;
  propertyId: string | null;
  /** The staff member who recorded the interaction, from the request context. */
  userId: string;
  type: ActivityType;
  /** ISO instant. `timestamp`, so it carries a time. */
  date: string;
  notes: string;
  createdAt: string;
  client?: ActivityClient;
  property?: ActivityProperty;
  user?: ActivityUser;
}

/**
 * Mirrors `CreateActivityDto`. `userId` is deliberately absent: the activity is
 * attributed to the caller from the request context, so nobody can log an
 * interaction as themselves while naming a colleague.
 */
export interface CreateActivityDto {
  clientId: string;
  propertyId?: string;
  type: ActivityType;
  date?: string;
  notes: string;
}

export interface UpdateActivityDto {
  clientId?: string;
  propertyId?: string;
  type?: ActivityType;
  date?: string;
  notes?: string;
}

export interface ActivityFilters {
  page?: number;
  limit?: number;
  clientId?: string;
  type?: ActivityType;
  fromDate?: string;
  toDate?: string;
  search?: string;
}

export const activitiesApi = createApi({
  reducerPath: 'activitiesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Activities'],
  endpoints: (builder) => ({
    getActivities: builder.query<PaginatedResponse<Activity>, ActivityFilters | void>({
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
      providesTags: ['Activities'],
    }),

    getActivity: builder.query<Activity, string>({
      query: (id) => `/activities/${id}`,
      providesTags: ['Activities'],
      extraOptions: { skip: (id: string) => !id },
    }),

    createActivity: builder.mutation<Activity, CreateActivityDto>({
      query: (body) => ({ url: '/activities', method: 'POST', body }),
      invalidatesTags: ['Activities'],
    }),

    updateActivity: builder.mutation<Activity, { id: string; data: UpdateActivityDto }>({
      query: ({ id, data }) => ({ url: `/activities/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Activities'],
    }),

    deleteActivity: builder.mutation<void, string>({
      query: (id) => ({ url: `/activities/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Activities'],
    }),
  }),
});

export const {
  useGetActivitiesQuery,
  useGetActivityQuery,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useDeleteActivityMutation,
} = activitiesApi;