import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Calendar events used to be a placeholder page ("en cours de développement").
 * The calendar is a range view over `calendar_events`, which ties together
 * viewings, meetings, calls, tasks and everything else on the agency's agenda.
 *
 * Mirrors `CalendarEventType` (ikasow-backend/src/calendar/entities/calendar-event.entity.ts).
 */

export type CalendarEventType = 'viewing' | 'meeting' | 'call' | 'task' | 'other';

export const CALENDAR_EVENT_TYPE_LABELS: Record<CalendarEventType, string> = {
  viewing: 'Visite',
  meeting: 'Rendez-vous',
  call: 'Appel',
  task: 'Tâche',
  other: 'Autre',
};

export interface CalendarEventProperty {
  id: string;
  title: string;
}

export interface CalendarEventTenant {
  id: string;
  firstName: string;
  lastName: string;
}

export interface CalendarEventUser {
  id: string;
  firstName?: string;
  lastName?: string;
}

export interface CalendarEvent {
  id: string;
  agencyId: string;
  title: string;
  eventType: CalendarEventType;
  /** ISO instant (timestamptz). */
  startsAt: string;
  /** ISO instant, nullable — tasks have no end. */
  endsAt: string | null;
  allDay: boolean;
  propertyId: string | null;
  tenantId: string | null;
  notes: string | null;
  /** The creator, from the request context. */
  userId: string;
  createdAt: string;
  updatedAt: string;
  property?: CalendarEventProperty;
  tenant?: CalendarEventTenant;
  user?: CalendarEventUser;
}

/**
 * Mirrors `CreateCalendarEventDto`. `userId` is deliberately absent — the event
 * is attributed to the caller — and `ends_at > starts_at` is enforced by the
 * database's `CHK_calendar_events_date_order` constraint as well as the entity.
 */
export interface CreateCalendarEventDto {
  title: string;
  eventType: CalendarEventType;
  startsAt: string;
  endsAt?: string;
  allDay?: boolean;
  propertyId?: string;
  tenantId?: string;
  notes?: string;
}

export interface UpdateCalendarEventDto {
  title?: string;
  eventType?: CalendarEventType;
  startsAt?: string;
  endsAt?: string;
  allDay?: boolean;
  propertyId?: string;
  tenantId?: string;
  notes?: string;
}

export interface CalendarFilters {
  page?: number;
  limit?: number;
  /** Only events starting on or after this instant (ISO). */
  from?: string;
  /** Only events starting on or before this instant (ISO). */
  to?: string;
  eventType?: CalendarEventType;
  propertyId?: string;
  tenantId?: string;
}

export const calendarApi = createApi({
  reducerPath: 'calendarApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Calendar'],
  endpoints: (builder) => ({
    getCalendarEvents: builder.query<PaginatedResponse<CalendarEvent>, CalendarFilters | void>({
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
      providesTags: ['Calendar'],
    }),

    getCalendarEvent: builder.query<CalendarEvent, string>({
      query: (id) => `/calendar/${id}`,
      providesTags: ['Calendar'],
      extraOptions: { skip: (id: string) => !id },
    }),

    createCalendarEvent: builder.mutation<CalendarEvent, CreateCalendarEventDto>({
      query: (body) => ({ url: '/calendar', method: 'POST', body }),
      invalidatesTags: ['Calendar'],
    }),

    updateCalendarEvent: builder.mutation<
      CalendarEvent,
      { id: string; data: UpdateCalendarEventDto }
    >({
      query: ({ id, data }) => ({
        url: `/calendar/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Calendar'],
    }),

    deleteCalendarEvent: builder.mutation<void, string>({
      query: (id) => ({ url: `/calendar/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Calendar'],
    }),
  }),
});

export const {
  useGetCalendarEventsQuery,
  useGetCalendarEventQuery,
  useCreateCalendarEventMutation,
  useUpdateCalendarEventMutation,
  useDeleteCalendarEventMutation,
} = calendarApi;