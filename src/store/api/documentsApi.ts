import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PaginatedResponse } from './types';

/**
 * Replaces `src/lib/api/documents.ts`, which read and wrote a hardcoded Supabase
 * project. There was no table, no entity and no route behind it, so the
 * `Documents` pages could only ever have displayed rows that did not exist.
 *
 * Two things changed shape rather than being ported:
 *
 * - **`document_type` is ASCII, and the French labels moved to
 *   `DOCUMENT_TYPE_LABELS`.** The old client's `getDocumentTypeOptions` returned
 *   `{ label: 'Contrat de bail', value: 'Contrat de bail' }` — the display string
 *   as the stored value. Those are 400s against the enum, which is the same class
 *   of mistake the payment client made.
 * - **`related_id` + `related_type` became four optional foreign keys.** A
 *   polymorphic pair has no referential integrity, so the old shape could point at
 *   any row in the database. Each id is now checked against the caller's agency by
 *   the server before the row is written.
 */

/** Mirrors `DocumentType` (ikasow-backend/src/documents/entities/document.entity.ts). */
export type DocumentType =
  | 'lease-contract'
  | 'inventory'
  | 'invoice'
  | 'rent-receipt'
  | 'id-document'
  | 'insurance-certificate'
  | 'other';

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  'lease-contract': 'Contrat de bail',
  inventory: 'État des lieux',
  invoice: 'Facture',
  'rent-receipt': 'Quittance de loyer',
  'id-document': "Document d'identité",
  'insurance-certificate': "Attestation d'assurance",
  other: 'Autres',
};

export interface DocumentLinkedRef {
  id: string;
}

/** Only the fields the link needs; the API returns whole rows for these. */
export interface DocumentProperty extends DocumentLinkedRef {
  title: string;
  address?: string;
}

export interface DocumentTenant extends DocumentLinkedRef {
  firstName: string;
  lastName: string;
}

export interface DocumentClient extends DocumentLinkedRef {
  firstName: string;
  lastName: string;
}

export interface DocumentInvoice extends DocumentLinkedRef {
  invoiceNumber: string;
}

export interface Document {
  id: string;
  agencyId: string;
  title: string;
  description: string | null;
  documentType: DocumentType;
  /**
   * The name on disk. Not a public URL: `/files/:filename` is behind
   * `FileAccessGuard`, so a document is fetched with the bearer token, not by
   * pasting a link into an `<img>` or an `href`.
   */
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  propertyId: string | null;
  tenantId: string | null;
  clientId: string | null;
  invoiceId: string | null;
  createdAt: string;
  updatedAt: string;
  property?: DocumentProperty | null;
  tenant?: DocumentTenant | null;
  client?: DocumentClient | null;
  invoice?: DocumentInvoice | null;
}

/**
 * Mirrors `CreateDocumentDto`. The four link ids are each optional, and none of
 * them is `relatedId`/`relatedType`.
 *
 * `filename`, `size`, `mimeType` and `originalName` are **absent on purpose**: the
 * server measures them from the upload. A client that could set `filename` would
 * be able to point its own document at another document's bytes, because that name
 * is what `FileAccessGuard` resolves the request by.
 */
export interface CreateDocumentDto {
  title: string;
  description?: string;
  documentType?: DocumentType;
  propertyId?: string;
  tenantId?: string;
  clientId?: string;
  invoiceId?: string;
}

/** Metadata only — the bytes are not replaceable through a PATCH. */
export interface UpdateDocumentDto {
  title?: string;
  description?: string;
  documentType?: DocumentType;
  propertyId?: string;
  tenantId?: string;
  clientId?: string;
  invoiceId?: string;
}

export interface DocumentFilters {
  page?: number;
  limit?: number;
  documentType?: DocumentType;
  propertyId?: string;
  tenantId?: string;
  clientId?: string;
  invoiceId?: string;
  search?: string;
}

const toQueryString = (filters?: DocumentFilters | void): string => {
  const params = new URLSearchParams();
  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    }
  }
  return params.toString() ? `?${params.toString()}` : '';
};

export const documentsApi = createApi({
  reducerPath: 'documentsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Documents'],
  endpoints: (builder) => ({
    getDocuments: builder.query<PaginatedResponse<Document>, DocumentFilters | void>({
      query: (filters) => toQueryString(filters),
      providesTags: ['Documents'],
    }),

    getDocument: builder.query<Document, string>({
      query: (id) => `/documents/${id}`,
      providesTags: ['Documents'],
      extraOptions: { skip: (id) => !id },
    }),

    createDocument: builder.mutation<Document, FormData>({
      // `multipart/form-data`, so the browser sets the boundary. Hand-rolling the
      // content type here produces a request the server cannot parse.
      query: (body) => ({ url: '/documents', method: 'POST', body }),
      invalidatesTags: ['Documents'],
    }),

    updateDocument: builder.mutation<Document, { id: string; data: UpdateDocumentDto }>({
      query: ({ id, data }) => ({
        url: `/documents/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Documents'],
    }),

    // 204 with no body, so `void` rather than a declared payload: see leasesApi.
    deleteDocument: builder.mutation<void, string>({
      query: (id) => ({ url: `/documents/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Documents'],
    }),
  }),
});

export const {
  useGetDocumentsQuery,
  useGetDocumentQuery,
  useCreateDocumentMutation,
  useUpdateDocumentMutation,
  useDeleteDocumentMutation,
} = documentsApi;

/** "Contrat de bail.pdf — 2,0 Ko". A 0-byte file is a real state, not a crash. */
export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
};
