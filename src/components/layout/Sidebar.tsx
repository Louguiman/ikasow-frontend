import React, { useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import {
  Home,
  Building,
  Users,
  FileText,
  Settings,
  Calendar,
  CreditCard,
  List,
  ChevronLeft,
  ChevronRight,
  Scroll,
  Wrench,
  Sparkles,
  UserPlus,
  Building2,
  UserCog,
  UserCheck,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { roleAllows, type AnyRule } from "@/lib/permissions";

interface NavigationItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  /**
   * The backend list route this item opens, e.g. `'GET /properties'`. Omitted for a
   * page with no role-restricted list behind it. Resolved through `PERMISSION_MATRIX`
   * so the sidebar cannot offer a list the backend answers with 403 — which is how a
   * tenant came to be offered the maintenance list, a route restricted to staff.
   */
  route?: AnyRule;
}

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  href: string;
  active?: boolean;
  collapsed?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  href,
  active = false,
  collapsed = false,
}) => {
  return (
    <Link
      to={href}
      className={cn(
        "flex items-center py-3 px-4 text-sidebar-foreground hover:bg-sidebar-accent rounded-lg transition-all",
        active ? "bg-sidebar-accent font-medium" : "font-normal"
      )}
    >
      <div className="flex items-center">
        <div className="mr-3 text-sidebar-foreground">{icon}</div>
        {!collapsed && <span>{label}</span>}
      </div>
    </Link>
  );
};

// Navigation configuration with role requirements
const getNavigationItems = (): NavigationItem[] => [
  {
    icon: <Home size={20} />,
    label: "Tableau de bord",
    href: ADMIN_ROUTES.dashboard,
    // All authenticated users can access dashboard
  },
  {
    icon: <Building size={20} />,
    label: "Biens Immobiliers",
    href: ADMIN_ROUTES.properties,
    route: "GET /properties"
  },
  {
    icon: <Users size={20} />,
    label: "Clients",
    href: ADMIN_ROUTES.clients,
    route: "GET /clients"
  },
  {
    icon: <UserPlus size={20} />,
    label: "Leads",
    href: ADMIN_ROUTES.leads,
    route: "GET /leads"
  },
  {
    icon: <UserCheck size={20} />,
    label: "Locataires",
    href: ADMIN_ROUTES.tenants,
    route: "GET /tenants"
  },
  {
    icon: <Scroll size={20} />,
    label: "Baux",
    href: ADMIN_ROUTES.leases,
    route: "GET /leases"
  },
  {
    icon: <FileText size={20} />,
    label: "Mandats",
    href: ADMIN_ROUTES.mandates,
    route: "GET /mandates"
  },
  {
    icon: <CreditCard size={20} />,
    label: "Facturation",
    href: ADMIN_ROUTES.billing,
    route: "GET /invoices"
  },
  {
    icon: <Wallet size={20} />,
    label: "Paiements",
    href: ADMIN_ROUTES.payments,
    route: "GET /payments"
  },
  {
    icon: <Wrench size={20} />,
    label: "Maintenance",
    href: ADMIN_ROUTES.maintenance,
    route: "GET /service-requests"
  },
  {
    icon: <FileText size={20} />,
    label: "Documents",
    href: ADMIN_ROUTES.documents,
    route: "GET /documents"
  },
  {
    icon: <Calendar size={20} />,
    label: "Calendrier",
    href: ADMIN_ROUTES.calendar,
    route: "GET /calendar"
  },
  {
    icon: <UserCog size={20} />,
    label: "Utilisateurs",
    href: ADMIN_ROUTES.users,
    route: "GET /users"
  },
  {
    icon: <Users size={20} />,
    label: "Agents",
    href: ADMIN_ROUTES.agents,
    route: "GET /users"
  },
  {
    icon: <Building2 size={20} />,
    label: "Agences",
    href: ADMIN_ROUTES.agencies,
    route: "GET /agencies"
  },
  {
    icon: <Sparkles size={20} />,
    label: "Abonnement",
    href: ADMIN_ROUTES.subscription,
    route: "GET /subscription"
  },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { isAuthenticated, userType, logout } = useAuth();
  const { userRole } = usePermissions();

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = () => {
    logout();
  };

  // Filter navigation items based on user role
  const filteredNavigationItems = useMemo(() => {
    const allItems = getNavigationItems();

    return allItems.filter(item => !item.route || roleAllows(userRole, item.route));
  }, [userRole]);

  return (
    <div
      className={cn(
        "h-screen bg-sidebar flex flex-col transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-4 flex justify-between items-center border-b border-sidebar-border">
        {!collapsed && (
          <Link to={ADMIN_ROUTES.dashboard} className="text-xl font-bold text-sidebar-foreground hover:opacity-80 transition-opacity">
            IKASOW
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-full hover:bg-sidebar-accent text-sidebar-foreground transition-all"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {filteredNavigationItems.map((item) => (
          <SidebarItem
            key={item.href}
            icon={item.icon}
            label={item.label}
            href={item.href}
            active={isActive(item.href)}
            collapsed={collapsed}
          />
        ))}
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <SidebarItem
          icon={<Settings size={20} />}
          label="Paramètres"
          href={ADMIN_ROUTES.settings}
          active={isActive(ADMIN_ROUTES.settings)}
          collapsed={collapsed}
        />

        {isAuthenticated && !collapsed && (
          <button
            onClick={handleSignOut}
            className="w-full mt-2 text-left py-3 px-4 text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            Déconnexion
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
