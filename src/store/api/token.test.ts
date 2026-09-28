import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decodeJwtPayload, isTokenValid } from './token';

/**
 * `isTokenValid` runs on every outgoing request: a false negative wipes the token
 * and the `user` from localStorage. These specs import the real implementation so a
 * regression here fails the build rather than logging people out at random.
 */
const NOW = 1_700_000_000_000;
const IN_ONE_HOUR = Math.floor(NOW / 1000) + 3600;

const tokenFor = (payload: Record<string, unknown>): string => {
  // btoa() is Latin-1 only, so encode the JSON as UTF-8 bytes first.
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const segment = btoa(binary).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `header.${segment}.signature`;
};

describe('decodeJwtPayload', () => {
  it('decodes a base64url segment containing - and _', () => {
    // Regression: the payload used to be read with a bare atob(), which rejects the
    // base64url alphabet. That threw, the token was judged invalid, and the stored
    // session was cleared even though the token was fine.
    const token = tokenFor({ sub: 'user-1', note: 'a-b_c+d/e' });

    expect(token.split('.')[1]).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeJwtPayload(token.split('.')[1]).note).toBe('a-b_c+d/e');
  });

  it('decodes non-ASCII characters as UTF-8', () => {
    const token = tokenFor({ sub: 'user-1', name: 'Amélie Špaková' });

    expect(decodeJwtPayload(token.split('.')[1]).name).toBe('Amélie Špaková');
  });
});

describe('isTokenValid', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('rejects a missing token', () => {
    expect(isTokenValid(null)).toBe(false);
  });

  it('rejects a malformed token', () => {
    expect(isTokenValid('not-a-jwt')).toBe(false);
    expect(isTokenValid('only.two')).toBe(false);
    expect(isTokenValid('a.b.c.d')).toBe(false);
  });

  it('accepts an unexpired token', () => {
    expect(isTokenValid(tokenFor({ sub: 'user-1', exp: IN_ONE_HOUR }))).toBe(true);
  });

  it('rejects an expired token', () => {
    const expired = Math.floor(NOW / 1000) - 10;

    expect(isTokenValid(tokenFor({ sub: 'user-1', exp: expired }))).toBe(false);
  });

  it('accepts a token with no exp claim', () => {
    expect(isTokenValid(tokenFor({ sub: 'user-1' }))).toBe(true);
  });

  it('ignores a non-numeric exp claim rather than expiring on it', () => {
    expect(isTokenValid(tokenFor({ sub: 'user-1', exp: 'never' }))).toBe(true);
  });

  it('accepts a valid token whose payload needs base64url decoding', () => {
    expect(isTokenValid(tokenFor({ sub: 'user-1', exp: IN_ONE_HOUR, note: 'a-b_c' }))).toBe(
      true,
    );
  });
});
