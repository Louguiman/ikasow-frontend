
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentUser, getUserType } from "@/lib/auth";
import { useToast } from "@/components/ui/use-toast";

interface UserWithProfile extends User {
  profile?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
    user_type?: string;
  };
}

interface AuthContextType {
  user: UserWithProfile | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  userType: string | null;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserWithProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userType, setUserType] = useState<string | null>(null);
  const { toast } = useToast();

  const refreshUser = async () => {
    try {
      const { user: currentUser } = await getCurrentUser();
      if (currentUser) {
        setUser(currentUser as UserWithProfile);
        setUserType(currentUser.profile?.user_type || getUserType());
      }
    } catch (error) {
      console.error("Error refreshing user:", error);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log("Auth state change:", event, newSession?.user?.email);
        setSession(newSession);

        if (event === "SIGNED_IN" && newSession) {
          // Use setTimeout to avoid potential deadlocks
          setTimeout(async () => {
            const { user: currentUser } = await getCurrentUser();
            setUser(currentUser as UserWithProfile);
            setUserType(currentUser?.profile?.user_type || getUserType());
            toast({
              title: "Connecté avec succès",
              description: `Bienvenue, ${currentUser?.profile?.full_name || currentUser?.email}!`,
            });
          }, 0);
        } else if (event === "SIGNED_OUT") {
          setUser(null);
          setUserType(null);
          toast({
            title: "Déconnecté",
            description: "Vous avez été déconnecté avec succès.",
          });
        } else if (event === "USER_UPDATED") {
          setTimeout(async () => {
            const { user: currentUser } = await getCurrentUser();
            setUser(currentUser as UserWithProfile);
            setUserType(currentUser?.profile?.user_type || getUserType());
          }, 0);
        }

        setIsLoading(false);
      }
    );

    // THEN check for existing session
    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Error getting session:", error);
          setIsLoading(false);
          return;
        }

        if (data?.session) {
          setSession(data.session);
          const { user: currentUser, error: userError } = await getCurrentUser();
          if (!userError && currentUser) {
            setUser(currentUser as UserWithProfile);
            setUserType(currentUser.profile?.user_type || getUserType());
          }
        }
      } catch (error) {
        console.error("Authentication error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      subscription.unsubscribe();
    };
  }, [toast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!user,
        userType,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
