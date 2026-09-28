import { describe, it, expect } from "vitest";
import type { PaginatedResponse } from "./types";

/**
 * The pagination envelope is a cross-repo contract with the backend's
 * `PaginatedResponse` (ikasow-backend/src/common/dto/paginated-response.dto.ts).
 * It used to nest the metadata under `meta`, which this client never read, so
 * every list page rendered "Page 1 sur undefined" with a disabled next button.
 *
 * This file was previously copy-pasted into all 7 RTK slices; it now lives in one
 * place so the envelope cannot change in some slices and not others.
 */
describe("PaginatedResponse", () => {
  it("carries the metadata flat, alongside data", () => {
    const page: PaginatedResponse<{ id: string }> = {
      data: [{ id: "1" }, { id: "2" }],
      total: 20,
      page: 2,
      limit: 5,
      totalPages: 4,
    };

    expect(page.data).toHaveLength(2);
    expect(page.total).toBe(20);
    expect(page.page).toBe(2);
    expect(page.limit).toBe(5);
    expect(page.totalPages).toBe(4);
    expect(page).not.toHaveProperty("meta");
  });

  it("describes an empty result as zero pages rather than undefined", () => {
    // A missing/NaN totalPages is what made the pager read "sur undefined".
    const page: PaginatedResponse<never> = {
      data: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 0,
    };

    const shownPage = page.page || 1;
    const totalPages = page.totalPages || 1;

    expect(`${shownPage} / ${totalPages}`).toBe("1 / 1");
    expect(totalPages > 0 && page.page < totalPages).toBe(false);
  });
});
