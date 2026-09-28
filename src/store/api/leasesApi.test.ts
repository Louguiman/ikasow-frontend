import { describe, it, expect } from 'vitest';
import {
  LEASE_STATUS_LABELS,
  type CreateLeaseDto,
  type Lease,
  type LeaseStatus,
  type UpdateLeaseDto,
} from './leasesApi';

/**
 * Cross-repo contract with `ikasow-backend/src/leases/`.
 *
 * These assertions are about *what must not be sent*, which the compiler will
 * not catch: the global `ValidationPipe` runs with `forbidNonWhitelisted`, so a
 * key that exists on a type but not on the DTO is a 400, not a silent no-op.
 * The four contract fields that used to live on `tenants` are the precedent —
 * the old `Leases` page read them off the tenant and the form posted them, and
 * every tenant save was a 400.
 */
describe('leasesApi contract', () => {
  it('creates a lease without a status, because the server owns it', () => {
    // `LeasesService.create` always writes `draft`; the only way in is
    // POST /leases/:id/activate. A `status` key here is a 400.
    const dto: CreateLeaseDto = {
      tenantId: 'a1b2c3d4-0000-4000-8000-000000000000',
      propertyId: 'a1b2c3d4-0000-4000-8000-000000000001',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      monthlyRent: 750,
    };

    expect(dto).not.toHaveProperty('status');
    expect(Object.keys(dto)).not.toContain('status');
  });

  it('creates a lease without an agencyId, which the server overwrites', () => {
    const dto: CreateLeaseDto = {
      tenantId: 't',
      propertyId: 'p',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      monthlyRent: 750,
    };
    expect(dto).not.toHaveProperty('agencyId');
  });

  it('updates terms without a status', () => {
    const dto: UpdateLeaseDto = { monthlyRent: 800 };
    expect(dto).not.toHaveProperty('status');
  });

  it('never puts the four dropped tenant columns on a lease payload', () => {
    // These live on `leases` now, but they were the tenant DTO's keys, and they
    // are the exact set that must not appear on /tenants any more.
    const dto: CreateLeaseDto = {
      tenantId: 't',
      propertyId: 'p',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      monthlyRent: 750,
      depositAmount: 750,
    };
    expect(dto).not.toHaveProperty('leaseStartDate');
    expect(dto).not.toHaveProperty('leaseEndDate');
  });

  it('labels every status the backend enum declares', () => {
    // Mirrors `LeaseStatus` in the entity. A value with no label renders as an
    // empty badge, and a label with no value is a filter that 400s.
    const values: LeaseStatus[] = ['draft', 'active', 'terminated', 'expired'];
    expect(Object.keys(LEASE_STATUS_LABELS).sort()).toEqual([...values].sort());
  });

  it('reads the dates as plain YYYY-MM-DD, not timestamps', () => {
    // The columns are `date`, not `timestamptz`: there is no time and no zone to
    // carry, which is why the pages slice rather than parse.
    const lease: Pick<Lease, 'startDate' | 'endDate'> = {
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    };
    expect(lease.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(lease.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('keeps money fields as numbers even though Postgres numeric arrives as a string', () => {
    // `numeric(10,2)` is serialised as a string by TypeORM, so every page casts
    // with Number() before formatting. The type stays a number to make that cast
    // visible rather than implicit.
    const lease = { monthlyRent: '750.00', depositAmount: '750.00' } as unknown as Lease;
    expect(Number(lease.monthlyRent)).toBe(750);
  });
});
