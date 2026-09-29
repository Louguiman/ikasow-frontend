/**
 * Single source of truth for the router paths.
 *
 * Why this exists: every admin page lives under `/admin/*` (see `src/App.tsx`),
 * but the pages themselves were written against a flat `/x` layout and navigated
 * with hand-written string literals. Those strings do not match the router, so
 * every one of them landed on `NotFound`. Template literals made it worse,
 * because a missing prefix cannot be spotted by grepping for a literal path.
 *
 * Every path here is asserted against the real route table in `routes.test.ts`,
 * so a path can no longer drift away from `App.tsx` without failing a test.
 */

/** Paths that are not under the `/admin` prefix. */
export const AUTH_ROUTE = '/auth';

export const PUBLIC_ROUTES = {
  home: '/',
  properties: '/properties',
  propertyDetail: (slug: string): string => `/properties/${slug}`,
  about: '/about',
  contact: '/contact',
} as const;

/**
 * Admin paths, matching `src/App.tsx` exactly.
 *
 * Leaf routes (no params) are plain strings; routes with params are builders so
 * a caller cannot accidentally forget the id or reorder two of them.
 */
export const ADMIN_ROUTES = {
  root: '/admin',
  dashboard: '/admin/dashboard',

  properties: '/admin/properties',
  propertyNew: '/admin/properties/new',
  propertyDetail: (id: string): string => `/admin/properties/${id}`,
  propertyEdit: (id: string): string => `/admin/properties/edit/${id}`,

  clients: '/admin/clients',
  clientNew: '/admin/clients/new',
  clientDetail: (id: string): string => `/admin/clients/${id}`,
  clientEdit: (id: string): string => `/admin/clients/edit/${id}`,

  leads: '/admin/leads',
  leadDetail: (id: string): string => `/admin/leads/${id}`,

  users: '/admin/users',
  userNew: '/admin/users/new',
  userDetail: (id: string): string => `/admin/users/${id}`,
  userEdit: (id: string): string => `/admin/users/edit/${id}`,

  agencies: '/admin/agencies',
  agencyNew: '/admin/agencies/new',
  agencyDetail: (id: string): string => `/admin/agencies/${id}`,
  agencyEdit: (id: string): string => `/admin/agencies/edit/${id}`,

  tenants: '/admin/tenants',
  tenantNew: '/admin/tenants/new',
  tenantDetail: (id: string): string => `/admin/tenants/${id}`,
  tenantEdit: (id: string): string => `/admin/tenants/edit/${id}`,

  /**
   * Leases are their own resource, not a view over tenants. The page used to
   * call `useGetTenantsQuery` and read the four contract columns off the tenant,
   * which cannot show a renewal: a tenant has one row, so signing a new contract
   * overwrote the old one. `leases/:id` carries the tenant id, so the new form
   * can preselect it.
   */
  leases: '/admin/leases',
  leaseNew: (tenantId?: string): string =>
    tenantId ? `/admin/leases/new?tenant=${tenantId}` : '/admin/leases/new',
  leaseDetail: (id: string): string => `/admin/leases/${id}`,
  leaseEdit: (id: string): string => `/admin/leases/edit/${id}`,

  /**
   * Mandates are the owner side of the agency (a lease is the tenant side): a
   * signed contract that makes the agency an agent for a property. One page,
   * with the create/cancel actions in dialogs — there is no detail sub-page
   * because a mandate has no child data of its own.
   */
  mandates: '/admin/mandates',

  maintenance: '/admin/maintenance',
  maintenanceNew: '/admin/maintenance/new',
  maintenanceDetail: (id: string): string => `/admin/maintenance/${id}`,
  maintenanceEdit: (id: string): string => `/admin/maintenance/edit/${id}`,

  billing: '/admin/billing',
  billingNew: '/admin/billing/new',
  billingDetail: (id: string): string => `/admin/billing/${id}`,
  billingEdit: (id: string): string => `/admin/billing/edit/${id}`,

  /**
   * Payments are separate from billing: `/admin/billing` lists *invoices*, and a
   * payment is money received against a tenant. The `payments` table and entity
   * existed with no route to reach them, and `PaymentForm` was imported by
   * nothing.
   */
  payments: '/admin/payments',
  paymentsNew: '/admin/payments/new',
  paymentsDetail: (id: string): string => `/admin/payments/${id}`,
  paymentsEdit: (id: string): string => `/admin/payments/edit/${id}`,

  documents: '/admin/documents',
  // Takes an optional link so a document can be attached from the page of the
  // thing it describes: `documentNew({ tenant: id })`.
  documentNew: (link?: {
    property?: string;
    tenant?: string;
    client?: string;
    invoice?: string;
  }): string => {
    if (!link) return '/admin/documents/new';
    const params = new URLSearchParams(
      Object.entries(link).filter(([, v]) => Boolean(v)) as [string, string][]
    );
    const query = params.toString();
    return query ? `/admin/documents/new?${query}` : '/admin/documents/new';
  },
  documentDetail: (id: string): string => `/admin/documents/${id}`,
  documentEdit: (id: string): string => `/admin/documents/edit/${id}`,

  calendar: '/admin/calendar',
  subscription: '/admin/subscription',

  profile: '/admin/profile',
  settings: '/admin/settings',
  agents: '/admin/agents',
} as const;

export type AdminRouteKey = keyof typeof ADMIN_ROUTES;
