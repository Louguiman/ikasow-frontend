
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
  ChevronRight 
} from 'lucide-react';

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
  
  const isActive = (path: string) => location.pathname === path;
  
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
          icon={<CreditCard size={20} />} 
          label="Facturation" 
          href="/billing" 
          active={isActive('/billing')}
          collapsed={collapsed}
        />
        <SidebarItem 
          icon={<List size={20} />} 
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
      </div>
      
      <div className="p-4 border-t border-sidebar-border">
        <SidebarItem 
          icon={<Settings size={20} />} 
          label="Paramètres" 
          href="/settings" 
          active={isActive('/settings')}
          collapsed={collapsed}
        />
      </div>
    </div>
  );
};

export default Sidebar;
