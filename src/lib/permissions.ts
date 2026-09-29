/**
 * The frontend's declaration of the backend authorization matrix.
 *
 * **The backend is authoritative.** Every entry below is a transcription of a
 * `@Roles(...)` decorator on a Nest route, keyed by that route's method and path
 * (`src/lib/permissions.contract.test.ts` reads the controllers and fails if this
 * table drifts, and skips if the backend checkout is not present).
 *
 * Two rules keep the transcription honest:
 *
 * 1. Key by the **route**, never by a capability name. A named capability is a second
 *    vocabulary that can drift from the decorators silently; a route can only be
 *    right or wrong, and the test can look it up. `PermissionGate` takes a route key
 *    rather than a hand-written role array for the same reason — an inline
 *    `allowedRoles={[UserRole.ADMIN, UserRole.AGENT]}` is exactly how the client
 *    delete button came to be offered to agents, which the backend answers with 403.
 * 2. `PLATFORM_ADMIN` is omitted from the lists below wherever the backend omits it.
 *    `RolesGuard` short-circuits on `UserRole.PLATFORM_ADMIN` *before* evaluating
 *    `@Roles`, so an explicit listing is a no-op; the backend itself is inconsistent
 *    here (it appears in 3 controllers and not in 7). `roleAllows` adds it
 *    unconditionally, which is the only statement that is true of every route.
 *
 * The backend guards are the real enforcement. This table only decides which buttons
 * render, so an over-permissive entry produces a 403 and an over-restrictive one hides
 * a permitted action — but it must not be relied on for security.
 */

export enum UserRole {
  PLATFORM_ADMIN = 'platform-admin',
  ADMIN = 'admin',
  AGENT = 'agent',
  ACCOUNTANT = 'accountant',
  TENANT = 'tenant',
  CLIENT = 'client',
}

/**
 * Routes the UI gates, mapped to the roles the backend's `@Roles` names.
 *
 * Only gated routes appear. A route that is deliberately ungated (public portal,
 * `/users/profile`, notifications, which are scoped per-user rather than by role) is
 * absent by design; the test asserts the converse, that nothing here names a route
 * the backend does not actually have.
 */
export const PERMISSION_MATRIX = {
  // Properties
  'GET /properties': [UserRole.ADMIN, UserRole.AGENT, UserRole.ACCOUNTANT],
  'POST /properties': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /properties/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /properties/:id': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /properties/:id/publish': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /properties/:id/unpublish': [UserRole.ADMIN, UserRole.AGENT],
  'POST /properties/:id/images': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /properties/:id/images/:imageId': [UserRole.ADMIN, UserRole.AGENT],

  // Clients. `DELETE` is admin-only while create/update admit agents, so the delete
  // gate cannot reuse the write set.
  'GET /clients': [UserRole.ADMIN, UserRole.AGENT],
  'POST /clients': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /clients/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /clients/:id': [UserRole.ADMIN],

  // Leads
  'GET /leads': [UserRole.ADMIN, UserRole.AGENT],
  'POST /leads': [UserRole.ADMIN, UserRole.AGENT],
  'POST /leads/:id/convert-to-client': [UserRole.ADMIN, UserRole.AGENT],

  // Tenants. `DELETE` is admin-only; the read routes additionally admit the tenant
  // itself, which the service gates with a self-or-staff check.
  'GET /tenants': [UserRole.ADMIN, UserRole.AGENT, UserRole.ACCOUNTANT],
  'POST /tenants': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /tenants/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /tenants/:id': [UserRole.ADMIN],
  'GET /tenants/:id/payments': [UserRole.ADMIN, UserRole.AGENT, UserRole.ACCOUNTANT, UserRole.TENANT],
  'GET /tenants/:id/leases': [UserRole.ADMIN, UserRole.AGENT, UserRole.ACCOUNTANT, UserRole.TENANT],
  'GET /tenants/:id/leases/current': [UserRole.ADMIN, UserRole.AGENT, UserRole.ACCOUNTANT, UserRole.TENANT],

  // Invoices. Agents read but do not write; accountants do both.
  'GET /invoices': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'POST /invoices': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'PATCH /invoices/:id': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'DELETE /invoices/:id': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'PATCH /invoices/:id/mark-paid': [UserRole.ADMIN, UserRole.ACCOUNTANT],

  // Payments. Money actually received: an agent reads the history, an admin or an
  // accountant settles or deletes one.
  'GET /payments': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'POST /payments': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'PATCH /payments/:id': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'DELETE /payments/:id': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'PATCH /payments/:id/mark-paid': [UserRole.ADMIN, UserRole.ACCOUNTANT],

  // Leases. The backend lists PLATFORM_ADMIN explicitly on these.
  'GET /leases': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'POST /leases': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /leases/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /leases/:id': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /leases/:id/activate': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /leases/:id/terminate': [UserRole.ADMIN, UserRole.AGENT],

  // Mandates. The same split as leases — a mandate is a contract, so the
  // accountant reads but does not write, and the cancel route is a dedicated
  // transition rather than a PATCH that could flip a signed contract.
  'GET /mandates': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'POST /mandates': [UserRole.ADMIN, UserRole.AGENT],
  'GET /mandates/expire': [UserRole.ADMIN, UserRole.ACCOUNTANT],
  'GET /mandates/:id': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'PATCH /mandates/:id': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /mandates/:id/cancel': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /mandates/:id': [UserRole.ADMIN, UserRole.AGENT],

  // Activities. A CRM interaction log, client-facing and staff-managed — the
  // whole module is admin/agent, like the clients it hangs off.
  'GET /activities': [UserRole.ADMIN, UserRole.AGENT],
  'POST /activities': [UserRole.ADMIN, UserRole.AGENT],
  'GET /activities/:id': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /activities/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /activities/:id': [UserRole.ADMIN, UserRole.AGENT],

  // Calendar. The event list is the agency's agenda, so it is staff-only; a
  // tenant's viewings reach them through `GET /tenants/:id/payments`-style
  // self routes, not through a shared calendar.
  'GET /calendar': [UserRole.ADMIN, UserRole.AGENT],
  'POST /calendar': [UserRole.ADMIN, UserRole.AGENT],
  'GET /calendar/:id': [UserRole.ADMIN, UserRole.AGENT],
  'PATCH /calendar/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /calendar/:id': [UserRole.ADMIN, UserRole.AGENT],

  // Subscription. Billing data is admin-only — the plan an agency is on is not
  // information an agent or an accountant needs.
  'GET /subscription': [UserRole.ADMIN],
  'GET /subscription/plans': [UserRole.ADMIN],
  'PATCH /subscription': [UserRole.ADMIN],

  // Documents. An accountant may read and download every lease contract, ID document
  // and insurance certificate, but may not upload, edit or delete one — so the
  // download gate and the edit/delete gate are deliberately different sets.
  'GET /documents': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'POST /documents': [UserRole.ADMIN, UserRole.AGENT],
  'GET /documents/:id/file': [UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AGENT],
  'PATCH /documents/:id': [UserRole.ADMIN, UserRole.AGENT],
  'DELETE /documents/:id': [UserRole.ADMIN, UserRole.AGENT],

  // Service requests (the Maintenance pages). The **list** is staff-only: it has no
  // per-user scoping, so admitting a tenant would mean handing them the whole
  // agency's maintenance log. A tenant may file one (`POST`) and read their own by id,
  // which is why the nav item does not offer them the list.
  'GET /service-requests': [UserRole.ADMIN, UserRole.AGENT],
  'POST /service-requests': [UserRole.ADMIN, UserRole.AGENT, UserRole.TENANT],
  'GET /service-requests/:id': [UserRole.ADMIN, UserRole.AGENT, UserRole.TENANT],
  'PATCH /service-requests/:id': [UserRole.ADMIN, UserRole.AGENT],

  // Users. Platform admin is listed explicitly by the backend here.
  'GET /users': [UserRole.ADMIN],
  'POST /users': [UserRole.ADMIN],
  'PATCH /users/:id': [UserRole.ADMIN],
  'DELETE /users/:id': [UserRole.ADMIN],

  // Agencies. `AgenciesController` carries a **class-level** `@Roles(PLATFORM_ADMIN)`,
  // so every route in it, including update, is platform-admin only. There is no
  // method-level override to widen a single route.
  'GET /agencies': [UserRole.PLATFORM_ADMIN],
  'POST /agencies': [UserRole.PLATFORM_ADMIN],
  'PATCH /agencies/:id': [UserRole.PLATFORM_ADMIN],
  'DELETE /agencies/:id': [UserRole.PLATFORM_ADMIN],
} as const satisfies Record<string, readonly UserRole[]>;

export type PermissionRoute = keyof typeof PERMISSION_MATRIX;

/**
 * Gates the UI applies that have no backend route yet, kept apart from the matrix so
 * that the contract test can assert every matrix key is a real route and these
 * deliberately are not. `calendar` and `subscription` lived here as Phase 5 P2
 * placeholders until the modules landed, at which point they moved into
 * `PERMISSION_MATRIX`; the map is empty now that every gated route is real.
 */
export const UI_ONLY_RULES = {} as const satisfies Record<string, readonly UserRole[]>;

export type UiOnlyRule = keyof typeof UI_ONLY_RULES;

export type AnyRule = PermissionRoute | UiOnlyRule;

/** The roles admitted by a rule, with platform admin added as the guard really behaves. */
export const rolesFor = (rule: AnyRule): readonly UserRole[] => {
  const roles: readonly UserRole[] =
    rule in PERMISSION_MATRIX
      ? PERMISSION_MATRIX[rule as PermissionRoute]
      : UI_ONLY_RULES[rule as UiOnlyRule];
  return roles.includes(UserRole.PLATFORM_ADMIN) ? roles : [...roles, UserRole.PLATFORM_ADMIN];
};

/**
 * Deny-by-default: an absent, empty or unrecognised role unlocks nothing. The backend
 * guards are the real enforcement, but a permissive client default still leaks UI and
 * misleads users about what they can do.
 */
export const roleAllows = (role: string | undefined, rule: AnyRule): boolean => {
  if (!role) return false;
  return rolesFor(rule).includes(role as UserRole);
};

// Derived helpers, for call sites that read better as a named capability. Each one
// resolves through the matrix, so none of them can drift from the decorators.
const allows =
  (rule: AnyRule) =>
  (role: string | undefined): boolean =>
    roleAllows(role, rule);

export const canViewProperties = allows('GET /properties');
export const canManageProperties = allows('POST /properties');
export const canDeleteProperties = allows('DELETE /properties/:id');
export const canPublishProperties = allows('PATCH /properties/:id/publish');

export const canViewClients = allows('GET /clients');
export const canManageClients = allows('POST /clients');
export const canDeleteClients = allows('DELETE /clients/:id');

export const canViewTenants = allows('GET /tenants');
export const canManageTenants = allows('POST /tenants');
export const canDeleteTenants = allows('DELETE /tenants/:id');

export const canViewLeads = allows('GET /leads');
export const canManageLeads = allows('POST /leads');
export const canConvertLeads = allows('POST /leads/:id/convert-to-client');

export const canViewInvoices = allows('GET /invoices');
export const canManageInvoices = allows('POST /invoices');
export const canDeleteInvoices = allows('DELETE /invoices/:id');

export const canViewPayments = allows('GET /payments');
export const canManagePayments = allows('POST /payments');
export const canDeletePayments = allows('DELETE /payments/:id');

export const canViewLeases = allows('GET /leases');
export const canManageLeases = allows('POST /leases');
export const canDeleteLeases = allows('DELETE /leases/:id');

export const canViewMandates = allows('GET /mandates');
export const canManageMandates = allows('POST /mandates');
export const canCancelMandates = allows('PATCH /mandates/:id/cancel');

export const canViewActivities = allows('GET /activities');
export const canCreateActivities = allows('POST /activities');

export const canViewCalendar = allows('GET /calendar');
export const canManageCalendar = allows('POST /calendar');

export const canViewSubscription = allows('GET /subscription');
export const canChangeSubscription = allows('PATCH /subscription');

export const canViewDocuments = allows('GET /documents');
export const canUploadDocuments = allows('POST /documents');
export const canDownloadDocuments = allows('GET /documents/:id/file');
export const canDeleteDocuments = allows('DELETE /documents/:id');

export const canViewServiceRequests = allows('GET /service-requests');
export const canCreateServiceRequests = allows('POST /service-requests');
export const canManageServiceRequests = allows('PATCH /service-requests/:id');

export const canAccessUsers = allows('GET /users');
export const canCreateUsers = allows('POST /users');
export const canDeleteUsers = allows('DELETE /users/:id');

export const canAccessAgencies = allows('GET /agencies');
export const canManageAgencies = allows('POST /agencies');

export const isPlatformAdmin = (role: string | undefined): boolean => role === UserRole.PLATFORM_ADMIN;

// Admin check includes platform admin, which is how every admin-gated backend route
// behaves because `RolesGuard` short-circuits on it.
export const isAdmin = (role: string | undefined): boolean =>
  role === UserRole.PLATFORM_ADMIN || role === UserRole.ADMIN;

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

export const getAllRoles = (): Array<{ value: UserRole; label: string }> =>
  Object.values(UserRole).map((value) => ({ value, label: getRoleDisplayName(value) }));

/**
 * The roles a user may hand out. Platform admin may assign any role; an agency admin
 * may assign any but `platform-admin`, which is what stops an admin minting a peer
 * that outranks them.
 */
export const getAssignableRoles = (
  currentUserRole: UserRole | string | undefined
): Array<{ value: UserRole; label: string }> => {
  if (!currentUserRole) return [];

  if (currentUserRole === UserRole.PLATFORM_ADMIN) {
    return getAllRoles();
  }

  if (currentUserRole === UserRole.ADMIN) {
    return getAllRoles().filter((r) => r.value !== UserRole.PLATFORM_ADMIN);
  }

  return [];
};
