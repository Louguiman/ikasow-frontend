
import React from 'react';
import { Button, ButtonProps } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { signOut } from "@/lib/auth";
import { toast } from "sonner";

interface LogoutButtonProps extends ButtonProps {
  showIcon?: boolean;
  redirectTo?: string;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({
  showIcon = true,
  redirectTo = "/auth",
  className,
  children,
  ...props
}) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Clear test user data
      localStorage.removeItem('userType');
      localStorage.removeItem('userFullName');
      localStorage.removeItem('userAvatar');
      
      const { error } = await signOut();
      if (error) {
        toast.error("Erreur lors de la déconnexion");
        return;
      }
      
      toast.success("Déconnexion réussie");
      navigate(redirectTo);
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Une erreur est survenue lors de la déconnexion");
    }
  };

  return (
    <Button 
      variant="outline" 
      className={className} 
      onClick={handleLogout}
      {...props}
    >
      {showIcon && <LogOut className="mr-2 h-4 w-4" />}
      {children || "Déconnexion"}
    </Button>
  );
};

export default LogoutButton;
