import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Replaces `src/lib/api/payments.ts`, which queried Supabase for a `lease_id`
 * and a `status` that the real schema has never had. A payment belongs to a
 * **tenant** (`tenant_id`), and there is no `leases` table at all.
 *
 * The same file also exported French display labels as the stored values
 * (`"Virement bancaire"`, `"Payé"`), which the backend's `PaymentMethod` and
 * `PaymentStatus` enums would have rejected as 400s.
 */

/** Mirrors `PaymentMethod` (ikasow-backend/src/payments/entities/payment.entity.ts). */
export type PaymentMethod = 'cash' | 'check' | 'bank-transfer' | 'card';

/** Mirrors `PaymentStatus`. */
export type PaymentStatus = 'pending' | 'paid' | 'cancelled';

/** The enum values, with the French labels the UI shows. Kept in one place. */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Espèces',
  check: 'Chèque',
  'bank-transfer': 'Virement bancaire',
  card: 'Carte bancaire',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'En attente',
  paid: 'Payé',
  cancelled: 'Annulé',
};

export interface Payment {
  id: string;
  agencyId: string;
  tenantId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  reference: string | null;
  notes: string | null;
  /** Optional: rent can be paid without an invoice. */
  invoiceId: string | null;
  createdAt: string;
  tenant?: { id: string; firstName: string; lastName: string };
  invoice?: { id: string; total: number };
}

/**
 * Mirrors `CreatePaymentDto`. Note there is no `status`: the server always
 * creates a payment as `pending` and settles it through `mark-paid`, so
 * `forbidNonWhitelisted` would reject a `status` here with a 400.
 *
 * `agencyId` is also absent. The server overwrites it from the request context,
 * and sending it is accepted but meaningless.
 */
export interface CreatePaymentDto {
  tenantId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  invoiceId?: string;
  reference?: string;
  notes?: string;
}

export interface UpdatePaymentDto {
  tenantId?: string;
  amount?: number;
  paymentDate?: string;
  paymentMethod?: PaymentMethod;
  invoiceId?: string;
  reference?: string;
  notes?: string;
}

export interface PaymentFilters {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
  tenantId?: string;
  invoiceId?: string;
  paymentMethod?: PaymentMethod;
  fromDate?: string;
  toDate?: string;
  search?: string;
}

export interface PaymentSummary {
  pending: string;
  paid: string;
  cancelled: string;
}

export const paymentsApi = createApi({
  reducerPath: 'paymentsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Payments'],
  endpoints: (builder) => ({
    getPayments: builder.query<PaginatedResponse<Payment>, PaymentFilters | void>({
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
      providesTags: ['Payments'],
    }),

    getPayment: builder.query<Payment, string>({
      query: (id) => `/payments/${id}`,
      providesTags: ['Payments'],
    }),

    /** A tenant's payment history, for the tenant detail page. */
    getTenantPayments: builder.query<
      PaginatedResponse<Payment>,
      { tenantId: string; page?: number; limit?: number }
    >({
      query: ({ tenantId, ...rest }) => {
        const params = new URLSearchParams();
        if (rest.page) params.append('page', String(rest.page));
        if (rest.limit) params.append('limit', String(rest.limit));
        const qs = params.toString() ? `?${params.toString()}` : '';
        return `/tenants/${tenantId}/payments${qs}`;
      },
      providesTags: ['Payments'],
    }),

    /**
     * Separate from the list because the list is paginated: summing a page of
     * rows into a total would under-report it.
     */
    getPaymentSummary: builder.query<PaymentSummary, PaymentFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== null && value !== '') {
              params.append(key, String(value));
            }
          }
        }
        return params.toString() ? `/summary?${params.toString()}` : '/summary';
      },
      providesTags: ['Payments'],
    }),

    createPayment: builder.mutation<Payment, CreatePaymentDto>({
      query: (body) => ({ url: '/payments', method: 'POST', body }),
      invalidatesTags: ['Payments'],
    }),

    updatePayment: builder.mutation<
      Payment,
      { id: string; data: UpdatePaymentDto }
    >({
      query: ({ id, data }) => ({
        url: `/payments/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Payments'],
    }),

    markPaymentAsPaid: builder.mutation<Payment, string>({
      query: (id) => ({ url: `/payments/${id}/mark-paid`, method: 'PATCH' }),
      invalidatesTags: ['Payments'],
    }),

    // `void` because the route answers 204 with no body; `fetchBaseQuery`
    // resolves an empty body to `null`, so a declared payload would be a type
    // the response never actually has.
    deletePayment: builder.mutation<void, string>({
      query: (id) => ({ url: `/payments/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Payments'],
    }),
  }),
});

export const {
  useGetPaymentsQuery,
  useGetPaymentQuery,
  useGetTenantPaymentsQuery,
  useGetPaymentSummaryQuery,
  useCreatePaymentMutation,
  useUpdatePaymentMutation,
  useMarkPaymentAsPaidMutation,
  useDeletePaymentMutation,
} = paymentsApi;
