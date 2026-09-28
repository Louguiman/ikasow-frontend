import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PERMISSION_MATRIX, UI_ONLY_RULES, UserRole, roleAllows } from './permissions';

/**
 * What each role actually sees in the sidebar, derived from `Sidebar.tsx` rather than
 * restated here, so this cannot drift from the navigation it describes.
 *
 * This is the user-visible consequence of the matrix, and it is where the old
 * hand-written role arrays were noticed: a tenant was offered "Maintenance", a list
 * the backend restricts to staff.
 */
const sidebarRoutes = (): string[] =>
  [...readFileSync(resolve(__dirname, '../components/layout/Sidebar.tsx'), 'utf8').matchAll(/route: "([^"]+)"/g)].map(
    (m) => m[1]
  );

const visibleTo = (role: string): string[] =>
  sidebarRoutes().filter((r) => roleAllows(role, r as Parameters<typeof roleAllows>[1]));

describe('sidebar visibility by role', () => {
  const all = [...Object.keys(PERMISSION_MATRIX), ...Object.keys(UI_ONLY_RULES)];

  it('never resolves a nav item the backend does not have', () => {
    const unbacked = sidebarRoutes().filter((r) => !all.includes(r));
    expect(unbacked).toEqual([]);
  });

  it('keeps a platform admin out of nothing', () => {
    expect(visibleTo(UserRole.PLATFORM_ADMIN)).toHaveLength(sidebarRoutes().length);
  });

  it('does not offer an agency admin the platform-only agency management', () => {
    const admin = visibleTo(UserRole.ADMIN);
    expect(admin).not.toContain('GET /agencies');
  });

  it('does not offer a tenant or a client any agency-scoped list', () => {
    for (const role of [UserRole.TENANT, UserRole.CLIENT]) {
      // The dashboard carries no route, so it is the only item left to them.
      expect(visibleTo(role)).toEqual([]);
    }
  });

  it('keeps the maintenance list away from tenants', () => {
    // `GET /service-requests` is staff-only: it has no per-user scoping, so a tenant
    // must not be offered it. A tenant may still file one via `POST`.
    expect(visibleTo(UserRole.TENANT)).not.toContain('GET /service-requests');
    expect(visibleTo(UserRole.AGENT)).toContain('GET /service-requests');
  });

  it('shows an accountant the money pages but not clients or leads', () => {
    const accountant = visibleTo(UserRole.ACCOUNTANT);
    expect(accountant).toContain('GET /invoices');
    expect(accountant).toContain('GET /payments');
    expect(accountant).toContain('GET /documents');
    expect(accountant).not.toContain('GET /clients');
    expect(accountant).not.toContain('GET /leads');
  });
});
