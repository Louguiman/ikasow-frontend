import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/lib/permissions';

interface PermissionGateProps {
  children: ReactNode;
  allowedRoles: UserRole[] | string[];
  fallback?: ReactNode;
  requireAll?: boolean; // If true, user must have all roles (AND logic), otherwise any role (OR logic)
}

/**
 * PermissionGate component - Conditionally renders children based on user role
 * 
 * @example
 * // Show content only to admins
 * <PermissionGate allowedRoles={[UserRole.ADMIN, UserRole.PLATFORM_ADMIN]}>
 *   <AdminPanel />
 * </PermissionGate>
 * 
 * @example
 * // Show content to admins, with fallback for others
 * <PermissionGate 
 *   allowedRoles={[UserRole.ADMIN]} 
 *   fallback={<div>Access Denied</div>}
 * >
 *   <AdminPanel />
 * </PermissionGate>
 */
export const PermissionGate = ({ 
  children, 
  allowedRoles, 
  fallback = null,
  requireAll = false 
}: PermissionGateProps) => {
  const { user, userType } = useAuth();
  
  // Get user role from context
  const userRole = (userType || (user as any)?.role) as string | undefined;

  // If no user or no role, deny access
  if (!userRole) {
    return <>{fallback}</>;
  }

  // Check if user has required role(s)
  const hasPermission = requireAll
    ? allowedRoles.every(role => role === userRole)
    : allowedRoles.some(role => role === userRole);

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

/**
 * Hook version of PermissionGate for conditional logic
 * 
 * @example
 * const hasAccess = useHasPermission([UserRole.ADMIN]);
 * if (!hasAccess) return null;
 */
export const useHasPermission = (
  allowedRoles: UserRole[] | string[],
  requireAll: boolean = false
): boolean => {
  const { user, userType } = useAuth();
  const userRole = (userType || (user as any)?.role) as string | undefined;

  if (!userRole) return false;

  return requireAll
    ? allowedRoles.every(role => role === userRole)
    : allowedRoles.some(role => role === userRole);
};
