/**
 * JWT helpers used by the RTK Query base query.
 *
 * Kept in their own module (no store/UI imports) so it can be unit tested without
 * pulling in the toast layer and the store.
 */

/**
 * Decodes a JWT payload segment. Segments are base64url: '-' and '_' stand in for
 * '+' and '/', and the trailing '=' padding is usually stripped. `atob` rejects
 * both, so decode after translating the alphabet and re-padding — otherwise a
 * perfectly valid token throws, is treated as invalid, and the user is silently
 * logged out.
 */
export const decodeJwtPayload = (segment: string): Record<string, unknown> => {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const json = atob(padded);

  // Atob yields a binary string; the payload is UTF-8 JSON.
  const bytes = Uint8Array.from(json, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

/**
 * Validates if a JWT token is present and not obviously expired
 * Note: This is a basic check. Full validation happens on the backend.
 */
export const isTokenValid = (token: string | null): boolean => {
  if (!token) return false;

  try {
    // JWT tokens have 3 parts separated by dots
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    // Decode the payload (second part)
    const payload = decodeJwtPayload(parts[1]);

    // Check if token has an expiration and if it's expired
    if (typeof payload.exp === 'number') {
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      const currentTime = Date.now();

      // Token is expired
      if (currentTime >= expirationTime) {
        console.warn('Token has expired');
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('Error validating token:', error);
    return false;
  }
};
