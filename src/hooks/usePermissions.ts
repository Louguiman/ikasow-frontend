import { useAuth } from '@/contexts/AuthContext';
import * as permissions from '@/lib/permissions';

export const usePermissions = () => {
  const { user, userType } = useAuth();
  
  // Use userType from context, fallback to user.role if available
  const userRole = (userType || (user as any)?.role) as permissions.UserRole | undefined;

  return {
    // User role
    userRole,
    
    // User Management
    canAccessUsers: permissions.canAccessUsers(userRole),
    canCreateUsers: permissions.canCreateUsers(userRole),
    
    // Agency Management
    canAccessAgencies: permissions.canAccessAgencies(userRole),
    canManageAgencies: permissions.canManageAgencies(userRole),
    
    // Property Management
    canViewProperties: permissions.canViewProperties(userRole),
    canManageProperties: permissions.canManageProperties(userRole),
    canPublishProperties: permissions.canPublishProperties(userRole),
    
    // Client Management
    canViewClients: permissions.canViewClients(userRole),
    canManageClients: permissions.canManageClients(userRole),
    
    // Tenant Management
    canViewTenants: permissions.canViewTenants(userRole),
    canManageTenants: permissions.canManageTenants(userRole),
    
    // Invoice Management
    canViewInvoices: permissions.canViewInvoices(userRole),
    canManageInvoices: permissions.canManageInvoices(userRole),
    
    // Lead Management
    canViewLeads: permissions.canViewLeads(userRole),
    canManageLeads: permissions.canManageLeads(userRole),
    canConvertLeads: permissions.canConvertLeads(userRole),
    
    // Service Request Management
    canViewServiceRequests: permissions.canViewServiceRequests(userRole),
    canManageServiceRequests: permissions.canManageServiceRequests(userRole),
    canCreateServiceRequests: permissions.canCreateServiceRequests(userRole),
    
    // General Access
    canAccessDashboard: permissions.canAccessDashboard(userRole),
    canAccessSettings: permissions.canAccessSettings(userRole),
    
    // Role Checks
    isPlatformAdmin: permissions.isPlatformAdmin(userRole),
    isAdmin: permissions.isAdmin(userRole),
    
    // Helpers
    getRoleDisplayName: (role: permissions.UserRole | string) => 
      permissions.getRoleDisplayName(role),
    getAllRoles: permissions.getAllRoles,
    getAssignableRoles: () => permissions.getAssignableRoles(userRole),
  };
};
