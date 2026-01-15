export enum UserRole {
  PLATFORM_ADMIN = 'platform-admin',
  ADMIN = 'admin',
  AGENT = 'agent',
  ACCOUNTANT = 'accountant',
  TENANT = 'tenant',
  CLIENT = 'client',
}

// User Management Permissions
export const canAccessUsers = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN].includes(role as UserRole);
};

export const canCreateUsers = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN].includes(role as UserRole);
};

// Agency Management Permissions
export const canAccessAgencies = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return role === UserRole.PLATFORM_ADMIN;
};

export const canManageAgencies = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return role === UserRole.PLATFORM_ADMIN;
};

// Property Management Permissions
export const canViewProperties = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [
    UserRole.PLATFORM_ADMIN,
    UserRole.ADMIN,
    UserRole.AGENT,
    UserRole.ACCOUNTANT,
  ].includes(role as UserRole);
};

export const canManageProperties = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

export const canPublishProperties = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

// Client Management Permissions
export const canViewClients = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

export const canManageClients = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

// Tenant Management Permissions
export const canViewTenants = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [
    UserRole.PLATFORM_ADMIN,
    UserRole.ADMIN,
    UserRole.AGENT,
    UserRole.ACCOUNTANT,
  ].includes(role as UserRole);
};

export const canManageTenants = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

// Invoice Management Permissions
export const canViewInvoices = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [
    UserRole.PLATFORM_ADMIN,
    UserRole.ADMIN,
    UserRole.ACCOUNTANT,
    UserRole.AGENT,
  ].includes(role as UserRole);
};

export const canManageInvoices = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.ACCOUNTANT].includes(role as UserRole);
};

// Lead Management Permissions
export const canViewLeads = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

export const canManageLeads = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

export const canConvertLeads = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

// Service Request Permissions
export const canViewServiceRequests = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [
    UserRole.PLATFORM_ADMIN,
    UserRole.ADMIN,
    UserRole.AGENT,
    UserRole.TENANT,
  ].includes(role as UserRole);
};

export const canManageServiceRequests = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role as UserRole);
};

export const canCreateServiceRequests = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [
    UserRole.PLATFORM_ADMIN,
    UserRole.ADMIN,
    UserRole.AGENT,
    UserRole.TENANT,
  ].includes(role as UserRole);
};

// Dashboard Access
export const canAccessDashboard = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  // All authenticated users can access dashboard
  return Object.values(UserRole).includes(role as UserRole);
};

// Settings Access
export const canAccessSettings = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  // All authenticated users can access settings
  return Object.values(UserRole).includes(role as UserRole);
};

// Platform Admin Check
export const isPlatformAdmin = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return role === UserRole.PLATFORM_ADMIN;
};

// Admin Check (includes platform admin)
export const isAdmin = (role: UserRole | string | undefined): boolean => {
  if (!role) return false;
  return [UserRole.PLATFORM_ADMIN, UserRole.ADMIN].includes(role as UserRole);
};

// Helper to get role display name
export const getRoleDisplayName = (role: UserRole | string): string => {
  const roleMap: Record<string, string> = {
    [UserRole.PLATFORM_ADMIN]: 'Administrateur Plateforme',
    [UserRole.ADMIN]: 'Administrateur',
    [UserRole.AGENT]: 'Agent',
    [UserRole.ACCOUNTANT]: 'Comptable',
    [UserRole.TENANT]: 'Locataire',
    [UserRole.CLIENT]: 'Client',
  };

  return roleMap[role] || role;
};

// Helper to get all roles for dropdowns
export const getAllRoles = (): Array<{ value: UserRole; label: string }> => {
  return [
    { value: UserRole.PLATFORM_ADMIN, label: getRoleDisplayName(UserRole.PLATFORM_ADMIN) },
    { value: UserRole.ADMIN, label: getRoleDisplayName(UserRole.ADMIN) },
    { value: UserRole.AGENT, label: getRoleDisplayName(UserRole.AGENT) },
    { value: UserRole.ACCOUNTANT, label: getRoleDisplayName(UserRole.ACCOUNTANT) },
    { value: UserRole.TENANT, label: getRoleDisplayName(UserRole.TENANT) },
    { value: UserRole.CLIENT, label: getRoleDisplayName(UserRole.CLIENT) },
  ];
};

// Helper to get roles that a user can assign (based on their own role)
export const getAssignableRoles = (
  currentUserRole: UserRole | string | undefined
): Array<{ value: UserRole; label: string }> => {
  if (!currentUserRole) return [];

  if (currentUserRole === UserRole.PLATFORM_ADMIN) {
    // Platform admin can assign any role
    return getAllRoles();
  }

  if (currentUserRole === UserRole.ADMIN) {
    // Admin can assign roles except platform admin
    return getAllRoles().filter((r) => r.value !== UserRole.PLATFORM_ADMIN);
  }

  // Other roles cannot assign roles
  return [];
};
