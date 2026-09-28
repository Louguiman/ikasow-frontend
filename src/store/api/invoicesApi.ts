import { createApi } from '@reduxjs/toolkit/query/react';
import { createEndpointBaseQuery } from './baseQuery';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { PaginatedResponse } from './types';

// Define types for API requests/responses

/** An invoice line as stored and returned. `total` is derived on read. */
export interface InvoiceItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

/**
 * An invoice line as *sent*.
 *
 * `InvoiceItemDto` declares only description/quantity/unitPrice, and
 * `InvoicesService.calculateTotals` recomputes each line as
 * `quantity * unitPrice`. The form used to post `total` per line (and
 * `subtotal`/`total` on the invoice), which `forbidNonWhitelisted` rejects,
 * so every invoice save was a 400.
 */
export interface InvoiceItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  agencyId: string;
  invoiceNumber: string;
  tenantId?: string;
  clientId?: string;
  issueDate: string;
  dueDate: string;
  status: string;
  subtotal: number;
  tax: number;
  total: number;
  paidDate?: string;
  notes?: string;
  items: InvoiceItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceDto {
  tenantId?: string;
  clientId?: string;
  issueDate: string;
  dueDate: string;
  status?: string;
  // subtotal/total are computed server-side and are not accepted on input.
  tax?: number;
  notes?: string;
  items: InvoiceItemInput[];
}

export interface UpdateInvoiceDto {
  issueDate?: string;
  dueDate?: string;
  status?: string;
  tax?: number;
  notes?: string;
  items?: InvoiceItemInput[];
}

export interface InvoiceFilters {
  page?: number;
  limit?: number;
  status?: string;
  tenantId?: string;
  clientId?: string;
  fromDate?: string;
  toDate?: string;
}

// Create base query with reauth wrapper for invoices endpoint
const invoicesBaseQuery = createEndpointBaseQuery('/invoices');

const invoicesBaseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await invoicesBaseQuery(args, api, extraOptions);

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

// Create the invoices API slice
export const invoicesApi = createApi({
  reducerPath: 'invoicesApi',
  baseQuery: invoicesBaseQueryWithReauth,
  tagTypes: ['Invoice', 'Invoices'],
  endpoints: (builder) => ({
    // Get all invoices with filters
    getInvoices: builder.query<PaginatedResponse<Invoice>, InvoiceFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());
        if (filters.status) params.append('status', filters.status);
        if (filters.tenantId) params.append('tenantId', filters.tenantId);
        if (filters.clientId) params.append('clientId', filters.clientId);
        if (filters.fromDate) params.append('fromDate', filters.fromDate);
        if (filters.toDate) params.append('toDate', filters.toDate);
        
        return `?${params.toString()}`;
      },
      providesTags: ['Invoices'],
    }),

    // Get invoice by ID
    getInvoiceById: builder.query<Invoice, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Invoice', id }],
    }),

    // Create invoice
    createInvoice: builder.mutation<Invoice, CreateInvoiceDto>({
      query: (invoice) => ({
        url: '',
        method: 'POST',
        body: invoice,
      }),
      invalidatesTags: ['Invoices'],
    }),

    // Update invoice
    updateInvoice: builder.mutation<Invoice, { id: string; data: UpdateInvoiceDto }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Invoice', id },
        'Invoices',
      ],
    }),

    // Delete invoice
    deleteInvoice: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Invoice', id },
        'Invoices',
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useCreateInvoiceMutation,
  useUpdateInvoiceMutation,
  useDeleteInvoiceMutation,
} = invoicesApi;
