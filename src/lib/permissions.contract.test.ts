import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PERMISSION_MATRIX,
  UI_ONLY_RULES,
  UserRole,
  roleAllows,
  rolesFor,
  type AnyRule,
  type PermissionRoute,
} from './permissions';

/**
 * `PERMISSION_MATRIX` is a hand transcription of the Nest `@Roles(...)` decorators, and
 * a hand transcription is exactly the kind of thing that goes stale. This reads the
 * controllers and fails when the two disagree, so the drift is caught here rather than
 * as a 403 in front of a user.
 *
 * The backend is a separate repo, so the check is skipped when it is not on disk (a
 * frontend-only CI checkout, a Docker build with one repo copied in). It is never
 * skipped in the development checkout, where both repos are siblings.
 */
const BACKEND_SRC = resolve(__dirname, '../../../ikasow-backend/src');

const backendPresent = existsSync(BACKEND_SRC);

/**
 * `UserRole.ADMIN` -> `admin`, so it can be compared with the enum's string values.
 * The backend's member names are SCREAMING_SNAKE and its values are kebab-case
 * (`PLATFORM_ADMIN` === `'platform-admin'`), so the underscore has to become a hyphen.
 */
const roleValue = (member: string): string =>
  member
    .replace(/^UserRole\./, '')
    .toLowerCase()
    .replace(/_/g, '-');

type BackendRoute = {
  /** e.g. `GET /clients/:id` */
  key: string;
  /** Role values from `@Roles(...)`, or `null` when the route has no `@Roles`. */
  roles: string[] | null;
  isPublic: boolean;
};

const readControllers = (): BackendRoute[] => {
  const files = readdirSync(BACKEND_SRC)
    .map((entry) => join(BACKEND_SRC, entry))
    .flatMap((path) => {
      if (!statSync(path).isDirectory()) return [];
      // Controllers live either at `<module>/x.controller.ts` or under
      // `<module>/controllers/`, plus the two in `common/`.
      const direct = join(path, `${path.split('/').pop()}.controller.ts`);
      if (existsSync(direct)) return [direct];
      const nested = join(path, 'controllers');
      if (existsSync(nested)) {
        return readdirSync(nested)
          .filter((f) => f.endsWith('.controller.ts'))
          .map((f) => join(nested, f));
      }
      return [];
    })
    .filter((f) => !f.endsWith('.spec.ts'));

  const routes: BackendRoute[] = [];

  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    const prefix = src.match(/@Controller\((?:'([^']*)'|"([^"]*)")?\)/)?.[1]
      ?? src.match(/@Controller\((?:'([^']*)'|"([^"]*)")?\)/)?.[2]
      ?? '';

    // Slice between consecutive route decorators rather than trying to find the method
    // signature: a handler decorated with `@ApiResponse({ ... })` and friends can run
    // well past any fixed window before its name, and a window that falls short
    // silently drops the route instead of failing.
    const routeAt = [...src.matchAll(/@(Get|Post|Patch|Put|Delete)\(([^)]*)\)/g)];
    const classBlock = src.slice(0, routeAt[0]?.index ?? src.length);
    const classRoles = classBlock.match(/@Roles\(([^)]*)\)/)?.[1] ?? null;
    const classPublic = /@Public\(\)/.test(classBlock);

    routeAt.forEach((match, i) => {
      const verb = match[1].toUpperCase();
      const segment = (match[2] || '').replace(/^['"]|['"]$/g, '');

      // Everything from this route decorator up to the next one is its own stack, so a
      // class-level @Roles is not attributed to individual handlers.
      const stack = src.slice(
        match.index,
        routeAt[i + 1]?.index ?? src.length
      );

      const rawRoles = stack.match(/@Roles\(([^)]*)\)/)?.[1] ?? classRoles;
      const roles = rawRoles
        ? [...rawRoles.matchAll(/UserRole\.([A-Z_]+)/g)].map((m) => roleValue(m[0]))
        : null;

      // `@Controller()` with no prefix is the app controller, whose root is `/`.
      const path =
        `/${prefix}/${segment}`.replace(/\/+/g, '/').replace(/\/+$/, '') || '/';
      routes.push({
        key: `${verb} ${path}`,
        roles,
        isPublic: /@Public\(\)/.test(stack) || classPublic,
      });
    });
  }

  return routes;
};

const describeIf = backendPresent ? describe : describe.skip;

describeIf('PERMISSION_MATRIX mirrors the backend @Roles decorators', () => {
  // Vitest's describe.skip still executes the callback at collection time, so the
  // scan must be guarded here (before any hook) or an absent backend fails rather
  // than skipping: ENOENT scandir on BACKEND_SRC.
  const backend = backendPresent ? readControllers() : [];
  // Deduplicate: a route can appear once per controller file, and two controllers can
  // legitimately declare the same method+path only if one is unused.
  const byKey = new Map(backend.map((r) => [r.key, r]));

  it('found the backend controllers', () => {
    expect(backend.length).toBeGreaterThan(50);
  });

  it('every declared route exists in the backend', () => {
    const missing = (Object.keys(PERMISSION_MATRIX) as PermissionRoute[]).filter(
      (key) => !byKey.has(key)
    );
    expect(missing).toEqual([]);
  });

  it('every declared route has the roles the backend names', () => {
    const drift: string[] = [];

    for (const [key, declared] of Object.entries(PERMISSION_MATRIX)) {
      const route = byKey.get(key);
      if (!route) continue;

      if (route.roles === null) {
        drift.push(`${key}: frontend declares ${declared.length} role(s), backend has no @Roles`);
        continue;
      }

      // Platform admin is short-circuited by RolesGuard, so the backend's explicit
      // listing of it is cosmetic and inconsistently applied. Compare the rest.
      const expected = new Set(route.roles.filter((r) => r !== UserRole.PLATFORM_ADMIN));
      const actual = new Set((declared as readonly string[]).filter((r) => r !== UserRole.PLATFORM_ADMIN));

      const over = [...actual].filter((r) => !expected.has(r));
      const under = [...expected].filter((r) => !actual.has(r));

      if (over.length || under.length) {
        drift.push(
          `${key}: frontend ${JSON.stringify([...actual])} vs backend ${JSON.stringify([...expected])}` +
            (over.length ? ` — frontend wrongly allows ${JSON.stringify(over)}` : '') +
            (under.length ? ` — frontend omits ${JSON.stringify(under)}` : '')
        );
      }
    }

    expect(drift).toEqual([]);
  });

  it('no UI-only rule collides with a real backend route', () => {
    const collisions = Object.keys(UI_ONLY_RULES).filter((key) => byKey.has(key));
    expect(collisions).toEqual([]);
  });

  it('every sidebar nav route resolves to a declared rule', () => {
    // A nav item whose route is not in the matrix would render to everyone (or to
    // nobody) on no authority, since `roleAllows` is what filters the list.
    const sidebar = readFileSync(
      resolve(__dirname, '../components/layout/Sidebar.tsx'),
      'utf8'
    );
    const navRoutes = [...sidebar.matchAll(/route: "([^"]+)"/g)].map((m) => m[1]);
    expect(navRoutes.length).toBeGreaterThan(10);

    const known = new Set([...Object.keys(PERMISSION_MATRIX), ...Object.keys(UI_ONLY_RULES)]);
    const unknown = navRoutes.filter((r) => !known.has(r));
    expect(unknown).toEqual([]);
  });

  it('every gated route is a backend route, not a UI-only placeholder', () => {
    // Guards the inverse mistake: a nav item pointed at a Phase 5 P2 placeholder that
    // has since become real, or a route moved without updating the gate.
    const sidebar = readFileSync(
      resolve(__dirname, '../components/layout/Sidebar.tsx'),
      'utf8'
    );
    const navRoutes = [...sidebar.matchAll(/route: "([^"]+)"/g)].map((m) => m[1]);
    const notInBackend = navRoutes.filter((r) => !byKey.has(r));
    expect(notInBackend).toEqual(Object.keys(UI_ONLY_RULES));
  });

  it('every matrix route is non-public on the backend', () => {
    // A gated UI action on a @Public() route would mean the gate is decoration only.
    const publicRoutes = (Object.keys(PERMISSION_MATRIX) as PermissionRoute[]).filter((key) =>
      byKey.get(key)?.isPublic
    );
    expect(publicRoutes).toEqual([]);
  });
});

describe('roleAllows is deny-by-default', () => {
  const rules = Object.keys(PERMISSION_MATRIX) as PermissionRoute[];

  it('unlocks nothing without a role', () => {
    for (const rule of rules) {
      expect(roleAllows(undefined, rule)).toBe(false);
      expect(roleAllows('', rule)).toBe(false);
    }
  });

  it('unlocks nothing for an unknown role', () => {
    for (const rule of rules) {
      expect(roleAllows('superuser', rule)).toBe(false);
      expect(roleAllows('ADMIN', rule)).toBe(false);
    }
  });
});

describe('platform admin', () => {
  it('is admitted by every rule, mirroring the RolesGuard short-circuit', () => {
    const rules = [...(Object.keys(PERMISSION_MATRIX) as PermissionRoute[]), ...Object.keys(UI_ONLY_RULES)] as AnyRule[];
    for (const rule of rules) {
      expect(rolesFor(rule)).toContain(UserRole.PLATFORM_ADMIN);
      expect(roleAllows(UserRole.PLATFORM_ADMIN, rule)).toBe(true);
    }
  });
});

describe('the roles the guards are documented to accept', () => {
  // These are the claims the module's own comments make. They are the ones that broke
  // in practice, so they are asserted individually rather than left to the parity test
  // above, which only proves the matrix matches the decorators.
  const ADMIN: string = UserRole.ADMIN;
  const AGENT: string = UserRole.AGENT;
  const ACCOUNTANT: string = UserRole.ACCOUNTANT;
  const TENANT: string = UserRole.TENANT;
  const PA: string = UserRole.PLATFORM_ADMIN;

  it('lets an agent delete a property but not a client or a tenant', () => {
    expect(roleAllows(AGENT, 'DELETE /properties/:id')).toBe(true);
    expect(roleAllows(AGENT, 'DELETE /clients/:id')).toBe(false);
    expect(roleAllows(AGENT, 'DELETE /tenants/:id')).toBe(false);
  });

  it('lets only an admin delete a client or a tenant', () => {
    for (const route of ['DELETE /clients/:id', 'DELETE /tenants/:id'] as PermissionRoute[]) {
      expect(roleAllows(ADMIN, route)).toBe(true);
      expect(roleAllows(PA, route)).toBe(true);
      expect(roleAllows(AGENT, route)).toBe(false);
    }
  });

  it('keeps agency administration to the platform admin', () => {
    // `AgenciesController` carries a class-level @Roles(PLATFORM_ADMIN), so there is no
    // method-level override that could widen update to an agency admin.
    for (const route of ['GET /agencies', 'POST /agencies', 'PATCH /agencies/:id', 'DELETE /agencies/:id'] as PermissionRoute[]) {
      expect(roleAllows(PA, route)).toBe(true);
      expect(roleAllows(ADMIN, route)).toBe(false);
    }
  });

  it('lets an accountant download a document but not upload, edit or delete one', () => {
    expect(roleAllows(ACCOUNTANT, 'GET /documents/:id/file')).toBe(true);
    expect(roleAllows(ACCOUNTANT, 'GET /documents')).toBe(true);
    expect(roleAllows(ACCOUNTANT, 'POST /documents')).toBe(false);
    expect(roleAllows(ACCOUNTANT, 'PATCH /documents/:id')).toBe(false);
    expect(roleAllows(ACCOUNTANT, 'DELETE /documents/:id')).toBe(false);
  });

  it('keeps the service-request list off tenants while letting them file one', () => {
    // The list has no per-user scoping, so a tenant must not be offered it.
    expect(roleAllows(TENANT, 'GET /service-requests')).toBe(false);
    expect(roleAllows(TENANT, 'POST /service-requests')).toBe(true);
    expect(roleAllows(TENANT, 'GET /service-requests/:id')).toBe(true);
  });

  it('excludes an accountant from clients, which the backend also excludes', () => {
    expect(roleAllows(ACCOUNTANT, 'GET /clients')).toBe(false);
    expect(roleAllows(ACCOUNTANT, 'GET /tenants')).toBe(true);
    expect(roleAllows(ACCOUNTANT, 'GET /properties')).toBe(true);
  });

  it('excludes a tenant from every agency-scoped list', () => {
    for (const route of [
      'GET /properties',
      'GET /clients',
      'GET /tenants',
      'GET /invoices',
      'GET /payments',
      'GET /leases',
      'GET /documents',
      'GET /users',
      'GET /agencies',
    ] as PermissionRoute[]) {
      expect(roleAllows(TENANT, route)).toBe(false);
    }
  });
});
