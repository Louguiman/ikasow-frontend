import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ADMIN_ROUTES, AUTH_ROUTE } from "@/lib/routes";
import { Button } from "@/components/ui/button";
import { Bell, Search, Settings, LogOut, User, CreditCard } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/lib/permissions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import NotificationBell from "./NotificationBell";

const Header: React.FC = () => {
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate(AUTH_ROUTE);
  };

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const isAdmin = userType === UserRole.PLATFORM_ADMIN || userType === UserRole.ADMIN;

  return (
    <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 border-b">
      <div className="flex items-center">
        <Link to="/admin/dashboard" className="text-2xl font-bold text-ikasow-blue hover:opacity-80 transition-opacity">
          IKASOW
        </Link>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <input
          type="search"
          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-60 pl-10 p-2"
          placeholder="Rechercher..."
        />
      </div>

      <div className="flex items-center space-x-4">
        <NotificationBell />

        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
        </Button>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar>
                  <AvatarFallback>
                    {getInitials(`${user.firstName} ${user.lastName}`)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {`${user.firstName} ${user.lastName}` || user.email}
                {userType && (
                  <div className="text-xs text-gray-500 mt-1">
                    {userType === UserRole.PLATFORM_ADMIN && "Super Admin"}
                    {userType === UserRole.ADMIN && "Administrateur"}
                    {userType === UserRole.AGENT && "Agent"}
                    {userType === UserRole.ACCOUNTANT && "Comptable"}
                    {userType === UserRole.TENANT && "Locataire"}
                    {userType === UserRole.CLIENT && "Client"}
                  </div>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate(ADMIN_ROUTES.profile)}>
                <User className="mr-2 h-4 w-4" />
                <span>Mon Profil</span>
              </DropdownMenuItem>
              {/* The subscription routes are `@Roles(PA, ADMIN)` — billing data is
                  admin-only, so an agent is not offered the link. */}
              {isAdmin && (
                <DropdownMenuItem
                  onClick={() => navigate(ADMIN_ROUTES.subscription)}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  <span>Abonnement</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate(ADMIN_ROUTES.settings)}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Paramètres</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Déconnexion</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button variant="ghost" size="icon" onClick={() => navigate(AUTH_ROUTE)}>
            <User className="h-5 w-5" />
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;
