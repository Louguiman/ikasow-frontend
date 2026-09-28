import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Notifications were socket-only: `NotificationBell` kept an empty array in
 * component state, so history vanished on every page load and "mark as read"
 * only ever changed local React state. These endpoints persist the state.
 */

/** Mirrors `NotificationType` (ikasow-backend/src/notifications/entities/notification.entity.ts). */
export type NotificationType =
  | 'service-request'
  | 'payment-overdue'
  | 'mandate-expiring'
  | 'general';

/** Mirrors `Notification`. The entity has no `agencyId` — the table is keyed by `user_id`. */
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  /** null until the notification is first marked read. */
  readAt: string | null;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Notifications'],
  endpoints: (builder) => ({
    getNotifications: builder.query<
      PaginatedResponse<Notification>,
      NotificationFilters | void
    >({
      query: (filters) => {
        const { page, limit, unreadOnly } = filters || {};
        const params = new URLSearchParams();
        if (page) params.append('page', page.toString());
        if (limit) params.append('limit', limit.toString());
        if (unreadOnly) params.append('unreadOnly', 'true');
        return params.toString() ? `?${params.toString()}` : '';
      },
      // The bell's list and its badge are the same server state viewed two ways,
      // so both tags are dropped together and refetched from one payload.
      providesTags: ['Notifications'],
    }),

    getUnreadCount: builder.query<{ count: number }, void>({
      query: () => '/notifications/unread-count',
      providesTags: ['Notifications'],
    }),

    markAsRead: builder.mutation<Notification, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),

    markAllAsRead: builder.mutation<{ updated: number }, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} = notificationsApi;
