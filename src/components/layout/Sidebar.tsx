
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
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
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { signOut } from '@/lib/auth';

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
  collapsed = false
}) => {
  return (
    <Link 
      to={href}
      className={cn(
        "flex items-center py-3 px-4 text-sidebar-foreground hover:bg-sidebar-accent rounded-lg transition-all",
        active ? "bg-sidebar-accent font-medium" : "font-normal",
      )}
    >
      <div className="flex items-center">
        <div className="mr-3 text-sidebar-foreground">{icon}</div>
        {!collapsed && <span>{label}</span>}
      </div>
    </Link>
  );
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { isAuthenticated, userType } = useAuth();
  
  const isActive = (path: string) => location.pathname === path;
  
  const handleSignOut = async () => {
    await signOut();
  };

  const isAdmin = userType === 'admin';
  const isPropManager = userType === 'property_manager';
  
  return (
    <div className={cn(
      "h-screen bg-sidebar flex flex-col transition-all duration-300",
      collapsed ? "w-20" : "w-64"
    )}>
      <div className="p-4 flex justify-between items-center border-b border-sidebar-border">
        {!collapsed && (
          <div className="text-xl font-bold text-sidebar-foreground">
            IMMOMALI
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-full hover:bg-sidebar-accent text-sidebar-foreground transition-all"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        <SidebarItem 
          icon={<Home size={20} />} 
          label="Tableau de bord" 
          href="/dashboard" 
          active={isActive('/dashboard')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<Home size={20} />} 
          label="Accueil" 
          href="/home" 
          active={isActive('/home')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<Building size={20} />} 
          label="Biens Immobiliers" 
          href="/properties" 
          active={isActive('/properties')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<Users size={20} />} 
          label="Clients & Locataires" 
          href="/clients" 
          active={isActive('/clients')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<Scroll size={20} />} 
          label="Baux" 
          href="/leases" 
          active={isActive('/leases')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<CreditCard size={20} />} 
          label="Facturation" 
          href="/billing" 
          active={isActive('/billing')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<Wrench size={20} />} 
          label="Maintenance" 
          href="/maintenance" 
          active={isActive('/maintenance')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<FileText size={20} />} 
          label="Documents" 
          href="/documents" 
          active={isActive('/documents')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<Calendar size={20} />} 
          label="Calendrier" 
          href="/calendar" 
          active={isActive('/calendar')}
          collapsed={collapsed}
        />
        {(isAdmin || isPropManager) && (
          <SidebarItem 
            icon={<Sparkles size={20} />} 
            label="Abonnement" 
            href="/subscription" 
            active={isActive('/subscription')}
            collapsed={collapsed}
          />
        )}
      </div>
      
      <div className="p-4 border-t border-sidebar-border">
        <SidebarItem 
          icon={<Settings size={20} />} 
          label="Paramètres" 
          href="/settings" 
          active={isActive('/settings')}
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
