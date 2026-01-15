import React, { useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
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
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { signOut } from "@/lib/auth";
import { usePermissions } from "@/hooks/usePermissions";
import { UserRole } from "@/lib/permissions";

interface NavigationItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  allowedRoles?: UserRole[];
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
    href: "/admin/dashboard",
    // All authenticated users can access dashboard
  },
  {
    icon: <Building size={20} />,
    label: "Biens Immobiliers",
    href: "/admin/properties",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
      UserRole.ACCOUNTANT,
    ],
  },
  {
    icon: <Users size={20} />,
    label: "Clients",
    href: "/admin/clients",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
    ],
  },
  {
    icon: <UserPlus size={20} />,
    label: "Leads",
    href: "/admin/leads",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
    ],
  },
  {
    icon: <UserCheck size={20} />,
    label: "Locataires",
    href: "/admin/tenants",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
      UserRole.ACCOUNTANT,
    ],
  },
  {
    icon: <Scroll size={20} />,
    label: "Baux",
    href: "/admin/leases",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
      UserRole.ACCOUNTANT,
    ],
  },
  {
    icon: <CreditCard size={20} />,
    label: "Facturation",
    href: "/admin/billing",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.ACCOUNTANT,
      UserRole.AGENT,
    ],
  },
  {
    icon: <Wrench size={20} />,
    label: "Maintenance",
    href: "/admin/maintenance",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
      UserRole.TENANT,
    ],
  },
  {
    icon: <FileText size={20} />,
    label: "Documents",
    href: "/admin/documents",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
      UserRole.ACCOUNTANT,
    ],
  },
  {
    icon: <Calendar size={20} />,
    label: "Calendrier",
    href: "/admin/calendar",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
      UserRole.AGENT,
    ],
  },
  {
    icon: <UserCog size={20} />,
    label: "Utilisateurs",
    href: "/admin/users",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
    ],
  },
  {
    icon: <Building2 size={20} />,
    label: "Agences",
    href: "/admin/agencies",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
    ],
  },
  {
    icon: <Sparkles size={20} />,
    label: "Abonnement",
    href: "/admin/subscription",
    allowedRoles: [
      UserRole.PLATFORM_ADMIN,
      UserRole.ADMIN,
    ],
  },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { isAuthenticated, userType } = useAuth();
  const { userRole } = usePermissions();

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
  };

  // Filter navigation items based on user role
  const filteredNavigationItems = useMemo(() => {
    const allItems = getNavigationItems();

    if (!userRole) {
      // If no role, show only items without role restrictions
      return allItems.filter(item => !item.allowedRoles);
    }

    return allItems.filter(item => {
      // If no role restriction, show to everyone
      if (!item.allowedRoles || item.allowedRoles.length === 0) {
        return true;
      }

      // Check if user's role is in the allowed roles
      return item.allowedRoles.includes(userRole as UserRole);
    });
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
          <Link to="/dashboard" className="text-xl font-bold text-sidebar-foreground hover:opacity-80 transition-opacity">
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
          href="/settings"
          active={isActive("/settings")}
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
