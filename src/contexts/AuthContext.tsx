
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentUser, getUserType, testUsers } from "@/lib/auth";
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
      // Check if we have a test user logged in via localStorage
      const testUserType = localStorage.getItem('userType');
      const testUserFullName = localStorage.getItem('userFullName');
      const testUserAvatar = localStorage.getItem('userAvatar');
      
      if (testUserType && testUserFullName) {
        // We have a test user
        const mockUser = {
          id: `test-${testUserType}`,
          email: testUsers.find(u => u.userType === testUserType)?.email || 'test@example.com',
          profile: {
            id: `test-${testUserType}`,
            full_name: testUserFullName,
            user_type: testUserType,
            avatar_url: testUserAvatar || undefined
          }
        } as UserWithProfile;
        
        setUser(mockUser);
        setUserType(testUserType);
        return;
      }
      
      // Regular Supabase user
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
    // Check for test user first
    const testUserType = localStorage.getItem('userType');
    const testUserFullName = localStorage.getItem('userFullName');
    const testUserAvatar = localStorage.getItem('userAvatar');
    
    // Initial user state
    const initializeAuth = async () => {
      try {
        // If we have a test user stored in localStorage
        if (testUserType && testUserFullName) {
          const mockUser = {
            id: `test-${testUserType}`,
            email: testUsers.find(u => u.userType === testUserType)?.email || 'test@example.com',
            profile: {
              id: `test-${testUserType}`,
              full_name: testUserFullName,
              user_type: testUserType,
              avatar_url: testUserAvatar || undefined
            }
          } as UserWithProfile;
          
          setUser(mockUser);
          setUserType(testUserType);
          setIsLoading(false);
          return;
        }
        
        // Regular Supabase auth flow
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Error getting session:", error);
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

    // Subscribe to auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession);

        if (event === "SIGNED_IN" && newSession) {
          const { user: currentUser } = await getCurrentUser();
          setUser(currentUser as UserWithProfile);
          setUserType(currentUser?.profile?.user_type || getUserType());
          toast({
            title: "Connecté avec succès",
            description: `Bienvenue, ${currentUser?.profile?.full_name || currentUser?.email}!`,
          });
        } else if (event === "SIGNED_OUT") {
          setUser(null);
          setUserType(null);
          // Clear test user data
          localStorage.removeItem('userType');
          localStorage.removeItem('userFullName');
          localStorage.removeItem('userAvatar');
          toast({
            title: "Déconnecté",
            description: "Vous avez été déconnecté avec succès.",
          });
        } else if (event === "USER_UPDATED") {
          const { user: currentUser } = await getCurrentUser();
          setUser(currentUser as UserWithProfile);
          setUserType(currentUser?.profile?.user_type || getUserType());
        }

        setIsLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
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
