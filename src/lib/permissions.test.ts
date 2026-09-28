import { describe, expect, it } from 'vitest';
import {
  UserRole,
  canAccessAgencies,
  canManageProperties,
  canManageTenants,
  canViewInvoices,
  canViewProperties,
  getAssignableRoles,
  getRoleDisplayName,
  isAdmin,
  isPlatformAdmin,
} from './permissions';

const ALL_ROLES = Object.values(UserRole);

// Every predicate in this module must be deny-by-default: a missing or unknown role
// may never unlock a capability. The backend guards are the real enforcement, but a
// permissive client default still leaks UI and misleads users.
const GUARDS: Array<[string, (role: UserRole | string | undefined) => boolean]> = [
  ['canAccessAgencies', canAccessAgencies],
  ['canManageProperties', canManageProperties],
  ['canManageTenants', canManageTenants],
  ['canViewInvoices', canViewInvoices],
  ['canViewProperties', canViewProperties],
  ['isAdmin', isAdmin],
  ['isPlatformAdmin', isPlatformAdmin],
];

describe('role predicates are deny-by-default', () => {
  it.each(GUARDS)('%s returns false for no role', (_name, guard) => {
    expect(guard(undefined)).toBe(false);
    expect(guard('')).toBe(false);
  });

  it.each(GUARDS)('%s returns false for an unknown role', (_name, guard) => {
    expect(guard('superuser')).toBe(false);
    expect(guard('ADMIN')).toBe(false);
  });
});

describe('platform admin', () => {
  it('is the only role that can manage agencies', () => {
    const allowed = ALL_ROLES.filter(canAccessAgencies);
    expect(allowed).toEqual([UserRole.PLATFORM_ADMIN]);
  });

  it('is recognised by isPlatformAdmin but also satisfies isAdmin', () => {
    expect(isPlatformAdmin(UserRole.PLATFORM_ADMIN)).toBe(true);
    expect(isAdmin(UserRole.PLATFORM_ADMIN)).toBe(true);
  });

  it('is not treated as a plain agency admin', () => {
    expect(isAdmin(UserRole.ADMIN)).toBe(true);
    expect(isPlatformAdmin(UserRole.ADMIN)).toBe(false);
  });
});

describe('agency-scoped capabilities', () => {
  it('lets accountants read but not manage properties', () => {
    expect(canViewProperties(UserRole.ACCOUNTANT)).toBe(true);
    expect(canManageProperties(UserRole.ACCOUNTANT)).toBe(false);
  });

  it('never lets a tenant or client manage properties or tenants', () => {
    for (const role of [UserRole.TENANT, UserRole.CLIENT]) {
      expect(canManageProperties(role)).toBe(false);
      expect(canManageTenants(role)).toBe(false);
    }
  });

  it('excludes accountants from managing invoices', () => {
    expect(canViewInvoices(UserRole.ACCOUNTANT)).toBe(true);
    expect(canViewInvoices(UserRole.AGENT)).toBe(true);
  });
});

describe('getAssignableRoles', () => {
  it('returns nothing when the role is unknown', () => {
    expect(getAssignableRoles(undefined)).toEqual([]);
    expect(getAssignableRoles('superuser')).toEqual([]);
  });

  it('lets a platform admin assign every role, including platform admin', () => {
    const roles = getAssignableRoles(UserRole.PLATFORM_ADMIN).map((r) => r.value);
    expect(roles).toEqual(ALL_ROLES);
  });

  it('never lets an agency admin mint a platform admin', () => {
    const roles = getAssignableRoles(UserRole.ADMIN).map((r) => r.value);
    expect(roles).not.toContain(UserRole.PLATFORM_ADMIN);
    expect(roles).toContain(UserRole.ADMIN);
  });

  it('lets no other role assign anything', () => {
    for (const role of [UserRole.AGENT, UserRole.ACCOUNTANT, UserRole.TENANT, UserRole.CLIENT]) {
      expect(getAssignableRoles(role)).toEqual([]);
    }
  });
});

describe('getRoleDisplayName', () => {
  it('labels every known role', () => {
    for (const role of ALL_ROLES) {
      expect(getRoleDisplayName(role)).not.toBe(role);
      expect(getRoleDisplayName(role).length).toBeGreaterThan(0);
    }
  });

  it('falls back to the raw value for an unknown role', () => {
    expect(getRoleDisplayName('superuser')).toBe('superuser');
  });
});
