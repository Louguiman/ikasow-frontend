import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADMIN_ROUTES, AUTH_ROUTE, PUBLIC_ROUTES } from './routes';

const SAMPLE_ID = 'a1b2c3d4-0000-4000-8000-000000000000';

/**
 * Read the real route table out of App.tsx rather than duplicating it here.
 * Duplicating it would let this test pass while both copies drifted from the
 * router, which is the exact failure it exists to catch.
 */
const appSource = readFileSync(
  join(process.cwd(), 'src/App.tsx'),
  'utf-8',
);

const routerPaths = [...appSource.matchAll(/path="([^"]+)"/g)].map(
  (match) => match[1]!,
);

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Turn a router pattern into a matcher. Literal segments are escaped first so
 * the catch-all `path="*"` becomes a literal `*` rather than a quantifier.
 */
const toMatcher = (pattern: string): RegExp => {
  const source = pattern
    .split(/(:[^/]+)/)
    .map((part) =>
      part.startsWith(':') ? '[^/]+' : escapeRegExp(part),
    )
    .join('');
  return new RegExp(`^${source}$`);
};

/**
 * A builder may carry a query string — `ADMIN_ROUTES.leaseNew(tenantId)` does,
 * so a tenant created moments ago can be given its lease without picking them
 * again. The query is not part of the route pattern, so it is dropped before
 * matching; otherwise `/admin/leases/new?tenant=<uuid>` would look unregistered.
 */
const stripQuery = (path: string): string => path.split('?')[0] ?? path;

const matchesSomeRoute = (path: string): boolean =>
  routerPaths.some((pattern) => toMatcher(pattern).test(stripQuery(path)));

/**
 * Most builders take the id of one record. `documentNew` is the exception: a
 * document can be attached to a property, a tenant, a client or an invoice, so it
 * takes an object of optional links rather than a bare id.
 *
 * Without this, the generic `value(SAMPLE_ID)` below would hand `documentNew` a
 * *string*, whose `Object.entries` is a list of character indices — producing
 * `?0=a&1=1&2=b...`. That is a false positive about a dropped id, and the fix is
 * to call the builder the way its signature declares, not to weaken the guard.
 */
const SAMPLE_ARGS: Record<string, unknown> = {
  documentNew: { property: SAMPLE_ID },
};

const sampleFor = (name: string, value: string | ((arg: any) => string)): string =>
  typeof value === 'function' ? value(SAMPLE_ARGS[name] ?? SAMPLE_ID) : value;

describe('routes', () => {
  it('finds the route table in App.tsx', () => {
    expect(routerPaths.length).toBeGreaterThan(30);
    expect(routerPaths).toContain('/admin/dashboard');
  });

  it('resolves AUTH_ROUTE', () => {
    expect(matchesSomeRoute(AUTH_ROUTE)).toBe(true);
  });

  describe('PUBLIC_ROUTES', () => {
    it.each([
      ['home', PUBLIC_ROUTES.home],
      ['properties', PUBLIC_ROUTES.properties],
      ['about', PUBLIC_ROUTES.about],
      ['contact', PUBLIC_ROUTES.contact],
      ['propertyDetail', PUBLIC_ROUTES.propertyDetail('demo-house')],
    ])('%s resolves to a real route', (_name, path) => {
      expect(matchesSomeRoute(path)).toBe(true);
    });

    it('keeps public paths out of the admin namespace', () => {
      const publicPaths = [
        PUBLIC_ROUTES.properties,
        PUBLIC_ROUTES.propertyDetail('demo-house'),
        PUBLIC_ROUTES.about,
        PUBLIC_ROUTES.contact,
      ];
      for (const path of publicPaths) {
        expect(path.startsWith('/admin')).toBe(false);
      }
    });
  });

  describe('ADMIN_ROUTES', () => {
    const entries = Object.entries(ADMIN_ROUTES) as [
      string,
      string | ((arg: any) => string),
    ][];

    it('is not empty', () => {
      expect(entries.length).toBeGreaterThan(30);
    });

    it.each(entries)('%s resolves to a real route in App.tsx', (name, value) => {
      expect(matchesSomeRoute(sampleFor(name, value))).toBe(true);
    });

    it('carries the tenant on leaseNew so the form can preselect it', () => {
      const withTenant = ADMIN_ROUTES.leaseNew(SAMPLE_ID);
      expect(withTenant).toBe(`/admin/leases/new?tenant=${SAMPLE_ID}`);
      // The bare form is still a real route, so a caller that has no tenant to
      // preselect does not end up on a URL nothing matches.
      expect(matchesSomeRoute(ADMIN_ROUTES.leaseNew())).toBe(true);
    });

    it('carries the link on documentNew so the form can preselect it', () => {
      // Four optional links, because a document may hang off any of them; the
      // bare form is still a real route for a document with no link at all.
      expect(ADMIN_ROUTES.documentNew({ tenant: SAMPLE_ID })).toBe(
        `/admin/documents/new?tenant=${SAMPLE_ID}`
      );
      expect(ADMIN_ROUTES.documentNew({ property: SAMPLE_ID, invoice: SAMPLE_ID })).toBe(
        `/admin/documents/new?property=${SAMPLE_ID}&invoice=${SAMPLE_ID}`
      );
      expect(ADMIN_ROUTES.documentNew()).toBe('/admin/documents/new');
      // An empty object must not produce a bare `?`, which would be a URL that
      // looks built but carries nothing.
      expect(ADMIN_ROUTES.documentNew({})).toBe('/admin/documents/new');
      expect(matchesSomeRoute(ADMIN_ROUTES.documentNew())).toBe(true);
    });

    it('keeps every admin path under the /admin prefix', () => {
      for (const [name, value] of entries) {
        expect(sampleFor(name, value).startsWith('/admin')).toBe(true);
        expect(name).toMatch(/^[a-z]/);
      }
    });

    it('emits a real UUID per :id segment', () => {
      // Guards against a builder silently dropping its parameter, which would
      // produce `/admin/properties/undefined` and a NotFound.
      for (const [name, value] of entries) {
        if (typeof value !== 'function') continue;
        const arg = SAMPLE_ARGS[name] ?? SAMPLE_ID;
        const path = value(arg);
        // The id may be carried in a query string rather than the path, but it
        // has to be there: dropping it produces a NotFound or, worse, a form
        // that silently loses its preselection.
        expect(path, `${name} dropped its id`).toContain(SAMPLE_ID);
        expect(path, `${name} has a stray placeholder`).not.toContain(':id');
        expect(path, `${name} has an undefined segment`).not.toContain(
          'undefined',
        );
      }
    });

    it('covers every /admin route declared in App.tsx', () => {
      // A builder output (`/admin/properties/<uuid>`) is compared against the
      // router's patterns (`/admin/properties/:id`), so coverage is measured in
      // patterns rather than in concrete strings.
      const covered = new Set(
        routerPaths.filter((pattern) =>
          entries.some(([name, value]) =>
            toMatcher(pattern).test(stripQuery(sampleFor(name, value))),
          ),
        ),
      );
      const missing = routerPaths
        .filter((path) => path.startsWith('/admin'))
        .filter((path) => !covered.has(path))
        // RootRedirect is a navigation target rather than a link.
        .filter((path) => path !== ADMIN_ROUTES.root);
      expect(missing).toEqual([]);
    });
  });

  it('does not duplicate a path between a leaf and a builder', () => {
    const paths = Object.entries(ADMIN_ROUTES).map(([name, value]) =>
      sampleFor(name, value as string | ((arg: any) => string))
    );
    expect(new Set(paths).size).toBe(paths.length);
  });
});
