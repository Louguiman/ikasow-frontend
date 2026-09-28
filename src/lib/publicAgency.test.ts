import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  resolvePublicAgencyIdentifier,
  isValidAgencyIdentifier,
  DEFAULT_PUBLIC_AGENCY_IDENTIFIER,
} from './publicAgency';

describe('isValidAgencyIdentifier', () => {
  it('accepts a single DNS label', () => {
    expect(isValidAgencyIdentifier('demo')).toBe(true);
    expect(isValidAgencyIdentifier('immomali')).toBe(true);
    expect(isValidAgencyIdentifier('agence-2')).toBe(true);
  });

  it('rejects anything that is not one label', () => {
    // A path or a full host would let the caller escape into another route.
    expect(isValidAgencyIdentifier('a/b')).toBe(false);
    expect(isValidAgencyIdentifier('a.b')).toBe(false);
    expect(isValidAgencyIdentifier('')).toBe(false);
    expect(isValidAgencyIdentifier('1')).toBe(true);
    expect(isValidAgencyIdentifier('-lead')).toBe(false);
    expect(isValidAgencyIdentifier('trail-')).toBe(false);
  });
});

describe('resolvePublicAgencyIdentifier', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prefers the configured identifier over the hostname', () => {
    // A single deployment per agency: demo.example.test must still read `prod`.
    expect(
      resolvePublicAgencyIdentifier({
        configured: 'prod',
        hostname: 'demo.example.test',
      }),
    ).toBe('prod');
  });

  it('reads the configured value when the caller does not override it', () => {
    // Guards the wiring itself: the default for `configured` is read from the
    // environment, so a regression there would silently repoint the whole portal.
    expect(resolvePublicAgencyIdentifier({ hostname: 'whatever.example.com' })).toBe(
      resolvePublicAgencyIdentifier({ configured: 'demo' }),
    );
  });

  it('lowercases and trims the configured identifier', () => {
    expect(resolvePublicAgencyIdentifier({ configured: '  IMMOMALI  ', hostname: 'ignored.example.com' })).toBe('immomali');
  });

  it('derives the tenant from the first label of the hostname', () => {
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: 'immomali.example.com' })).toBe('immomali');
    // Real portals carry the port in dev.
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: 'rival.local:8080' })).toBe('rival');
  });

  it('falls back rather than sending a host-shaped identifier', () => {
    // localhost is infrastructure, not a tenant.
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: 'localhost:8080' })).toBe(
      DEFAULT_PUBLIC_AGENCY_IDENTIFIER,
    );
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: '127.0.0.1:8080' })).toBe(
      DEFAULT_PUBLIC_AGENCY_IDENTIFIER,
    );
    // A bare IPv6 host has colons that are not a port separator.
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: '::1' })).toBe(
      DEFAULT_PUBLIC_AGENCY_IDENTIFIER,
    );
  });

  it('rejects a configured identifier that is not a single label', () => {
    // Falling back to the hostname keeps a typo from 404ing every public request.
    expect(
      resolvePublicAgencyIdentifier({ configured: 'not a label', hostname: 'rival.example.com' }),
    ).toBe('rival');
    expect(console.error).toHaveBeenCalled();
  });

  it('treats an explicit undefined as "absent", not as "use the default"', () => {
    // Regression: these options were read with destructuring defaults
    // (`const { configured = env } = options`), and a default fires on an explicit
    // `undefined` as well as on a missing key — so once VITE_PUBLIC_AGENCY_IDENTIFIER
    // was set in .env, the hostname and no-argument paths could never be reached and
    // these cases could not be tested at all.
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: 'rival.example.com' })).toBe(
      'rival',
    );
  });

  it('resolves to the default when there is nothing to go on', () => {
    expect(resolvePublicAgencyIdentifier({ configured: undefined, hostname: undefined })).toBe(DEFAULT_PUBLIC_AGENCY_IDENTIFIER);
    expect(console.warn).toHaveBeenCalled();
  });
});
