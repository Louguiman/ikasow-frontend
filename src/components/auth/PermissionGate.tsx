import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { roleAllows, type AnyRule } from '@/lib/permissions';

interface PermissionGateProps {
  children: ReactNode;
  /**
   * The backend route this gate protects, e.g. `'DELETE /clients/:id'`. Roles are
   * resolved from `PERMISSION_MATRIX` in `src/lib/permissions.ts`.
   *
   * This is deliberately a route and not a hand-written `allowedRoles` array: the
   * matrix is checked against the Nest `@Roles` decorators by
   * `permissions.contract.test.ts`, whereas an inline array bypasses that check and
   * drifts silently. The client delete button was offered to agents that way, and the
   * backend answered 403.
   */
  route: AnyRule;
  fallback?: ReactNode;
}

/**
 * Renders `children` only if the current role is admitted by the backend route named
 * in `route`.
 *
 * This is cosmetic. The backend guards are authoritative: this component decides
 * which buttons render, so an over-permissive gate yields a 403 on click and an
 * over-restrictive one hides a permitted action. Do not treat it as access control.
 *
 * @example
 * // Agents can create a client, so the button shows for them.
 * <PermissionGate route="POST /clients">
 *   <AddClientButton />
 * </PermissionGate>
 *
 * @example
 * // Only an admin may delete a client, even though agents may edit one.
 * <PermissionGate route="DELETE /clients/:id" fallback={<DisabledHint />}>
 *   <DeleteClientButton />
 * </PermissionGate>
 */
export const PermissionGate = ({ children, route, fallback = null }: PermissionGateProps) => {
  const { user, userType } = useAuth();

  // userType is the role the token carries; the stored user object is the fallback for
  // a session restored from localStorage before the context has resolved.
  const userRole = (userType || (user as { role?: string } | undefined)?.role) ?? undefined;

  if (!roleAllows(userRole, route)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

/**
 * Hook form of {@link PermissionGate}, for conditional logic that cannot wrap JSX.
 *
 * @example
 * if (useHasPermission('DELETE /documents/:id')) { ... }
 */
export const useHasPermission = (route: AnyRule): boolean => {
  const { user, userType } = useAuth();

  const userRole = (userType || (user as { role?: string } | undefined)?.role) ?? undefined;

  return roleAllows(userRole, route);
};
