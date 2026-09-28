/**
 * Which agency's public portal this browser is looking at.
 *
 * The API resolves the tenant from the URL path (`public/:agencyIdentifier/...`) and
 * now rejects an unknown identifier with a 404, so the client has to send one. It
 * used to set a `host` header instead, which the browser silently discards
 * (`host` is a forbidden header name) — so every public call went out with no tenant
 * at all and resolved to an unscoped route.
 */

/** Used only when nothing else can be determined, so local dev still renders. */
export const DEFAULT_PUBLIC_AGENCY_IDENTIFIER = 'demo';

/** Hostnames that are infrastructure rather than a tenant subdomain. */
const NON_TENANT_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '[::1]',
  'example.com',
]);

/**
 * A tenant identifier is a single DNS label: letters, digits and hyphens, not
 * starting or ending with a hyphen. Rejecting anything else here means a dev on
 * `my-host.local:8080` gets a clear error rather than a 404 from the API.
 */
export const AGENCY_IDENTIFIER_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/;

export function isValidAgencyIdentifier(value: string): boolean {
  return AGENCY_IDENTIFIER_PATTERN.test(value);
}

export interface ResolveOptions {
  /** Defaults to the current hostname in the browser, absent under test/SSR. */
  hostname?: string;
  /** Defaults to `VITE_PUBLIC_AGENCY_IDENTIFIER`. */
  configured?: string;
  /** Hostnames treated as local development rather than a tenant subdomain. */
  nonTenantHostnames?: Set<string>;
}

/**
 * Order of preference:
 *   1. an explicitly configured identifier (one deployment per agency);
 *   2. the first label of the hostname, which is how a real portal is addressed
 *      (`immomali.example.com` -> `immomali`);
 *   3. `demo`, with a warning, so a bare `localhost` dev server still renders.
 */
export function resolvePublicAgencyIdentifier(options: ResolveOptions = {}): string {
  // `configured: undefined` must mean "no configured value", so the environment is
  // read with `'in'` rather than as a destructuring default — a default fires on an
  // explicit `undefined` too, which would make the option impossible to switch off
  // and would leave the resolver untestable.
  const configured =
    'configured' in options ? options.configured : import.meta.env?.VITE_PUBLIC_AGENCY_IDENTIFIER;
  const hostname =
    'hostname' in options
      ? options.hostname
      : typeof window === 'undefined'
        ? undefined
        : window.location?.hostname;
  const { nonTenantHostnames = NON_TENANT_HOSTNAMES } = options;

  const fromEnv = configured?.trim().toLowerCase();
  if (fromEnv) {
    if (!isValidAgencyIdentifier(fromEnv)) {
      console.error(
        `[public] VITE_PUBLIC_AGENCY_IDENTIFIER="${configured}" is not a valid ` +
          'tenant identifier (lowercase letters, digits and hyphens). Falling back.',
      );
    } else {
      return fromEnv;
    }
  }

  const host = hostname?.trim().toLowerCase().split(':')[0];
  if (host && !nonTenantHostnames.has(host)) {
    const firstLabel = host.split('.')[0];
    if (isValidAgencyIdentifier(firstLabel)) {
      return firstLabel;
    }
    console.error(
      `[public] Could not derive a tenant identifier from hostname "${hostname}". ` +
        'Set VITE_PUBLIC_AGENCY_IDENTIFIER.',
    );
  }

  console.warn(
    `[public] No agency identifier found; using "${DEFAULT_PUBLIC_AGENCY_IDENTIFIER}". ` +
      'Set VITE_PUBLIC_AGENCY_IDENTIFIER to point at another agency.',
  );
  return DEFAULT_PUBLIC_AGENCY_IDENTIFIER;
}
