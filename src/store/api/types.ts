/**
 * Shared pagination contract.
 *
 * The backend's `PaginatedResponse` (ikasow-backend/src/common/dto/paginated-response.dto.ts)
 * puts the metadata flat, on the same level as `data`:
 *
 *   { data: T[], total, page, limit, totalPages }
 *
 * It used to nest it under `meta`, which the client never read — so every list page
 * rendered "Page 1 sur undefined" with a permanently disabled next button. This type
 * was previously copy-pasted into all 7 RTK slices; keep it in one place so a change
 * to the envelope cannot land in some slices and not others.
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
