
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";

export type SignInCredentials = {
  email: string;
  password: string;
};

export type SignUpCredentials = {
  email: string;
  password: string;
  fullName: string;
  userType: 'admin' | 'property_manager' | 'owner' | 'tenant';
};

export const signIn = async ({ email, password }: SignInCredentials) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast({
        title: "Échec de connexion",
        description: error.message,
        variant: "destructive",
      });
      return { user: null, error };
    }

    toast({
      title: "Connecté avec succès",
      description: `Bienvenue, ${data.user.email}!`,
    });
    
    return { user: data.user, error: null };
  } catch (error) {
    console.error("Sign-in error:", error);
    toast({
      title: "Erreur de connexion",
      description: "Une erreur inattendue s'est produite. Veuillez réessayer.",
      variant: "destructive",
    });
    return { user: null, error };
  }
};

export const signUp = async ({ email, password, fullName, userType }: SignUpCredentials) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          user_type: userType,
        },
      },
    });

    if (error) {
      toast({
        title: "Échec d'inscription",
        description: error.message,
        variant: "destructive",
      });
      return { user: null, error };
    }

    toast({
      title: "Inscription réussie",
      description: "Veuillez vérifier votre email pour confirmer votre compte.",
    });

    return { user: data.user, error: null };
  } catch (error) {
    console.error("Sign-up error:", error);
    toast({
      title: "Erreur d'inscription",
      description: "Une erreur inattendue s'est produite. Veuillez réessayer.",
      variant: "destructive",
    });
    return { user: null, error };
  }
};

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Échec de déconnexion",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
    
    toast({
      title: "Déconnecté avec succès",
    });
    
    return { error: null };
  } catch (error) {
    console.error("Sign-out error:", error);
    toast({
      title: "Erreur de déconnexion",
      description: "Une erreur inattendue s'est produite.",
      variant: "destructive",
    });
    return { error };
  }
};

export const getCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
      return { user: null, error };
    }
    return { user: data.user, error: null };
  } catch (error) {
    console.error("Get current user error:", error);
    return { user: null, error };
  }
};
