import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

/**
 * The subscription module (ikasow-backend/src/subscription/) is the billing
 * side of an agency: a `subscription_plans` catalogue the UI renders, and an
 * `agency_subscriptions` history table where a plan change is recorded as a new
 * row so the agency keeps a trace of what it was on. Exactly one active row per
 * agency is enforced by the partial unique index `UQ_agency_subscriptions_active`.
 *
 * All three routes are admin-only: the plan the agency is on is not information
 * an agent or accountant needs.
 */

export type SubscriptionStatus = 'trialing' | 'active' | 'cancelled';

/** Mirrors `SubscriptionPlan` (ikasow-backend/src/subscription/entities/subscription-plan.entity.ts). */
export interface SubscriptionPlan {
  /** Stable key: `basic` / `premium` / `enterprise`. */
  id: string;
  name: string;
  description: string | null;
  /** `numeric(10,2)`, serialized as a numeric string by the driver. */
  price: number | string;
  currency: string;
  /** JSON arrays of labels. */
  features: string[];
  limitations: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface AgencySubscription {
  id: string;
  agencyId: string;
  planId: string;
  status: SubscriptionStatus;
  /** ISO instant (timestamptz). */
  startedAt: string;
  /** ISO date, `YYYY-MM-DD`, or null when no renewal is scheduled. */
  renewsAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  plan?: SubscriptionPlan;
}

/** Mirrors `ChangeSubscriptionDto`. */
export interface ChangeSubscriptionDto {
  planId: string;
}

export const subscriptionApi = createApi({
  reducerPath: 'subscriptionApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Subscription'],
  endpoints: (builder) => ({
    /**
     * The agency's current plan, or `null` when it has never chosen one. The
     * service treats that state as "default basic", so the page shows `basic`
     * before any row exists.
     */
    getSubscription: builder.query<AgencySubscription | null, void>({
      query: () => '/subscription',
      providesTags: ['Subscription'],
    }),

    /** The catalogue of offers, cheapest first. */
    getSubscriptionPlans: builder.query<SubscriptionPlan[], void>({
      query: () => '/subscription/plans',
      providesTags: ['Subscription'],
    }),

    changeSubscription: builder.mutation<AgencySubscription, ChangeSubscriptionDto>({
      query: (body) => ({ url: '/subscription', method: 'PATCH', body }),
      invalidatesTags: ['Subscription'],
    }),
  }),
});

export const {
  useGetSubscriptionQuery,
  useGetSubscriptionPlansQuery,
  useChangeSubscriptionMutation,
} = subscriptionApi;