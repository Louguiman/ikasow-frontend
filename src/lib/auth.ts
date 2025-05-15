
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

// Predefined test users to showcase different roles
export const testUsers = [
  {
    email: "admin@immomali.com",
    password: "Password123!",
    userType: "admin",
    fullName: "Admin User",
    description: "Accès complet à toutes les fonctionnalités et données du système"
  },
  {
    email: "manager@immomali.com",
    password: "Password123!",
    userType: "property_manager",
    fullName: "Gestionnaire Immobilier",
    description: "Gestion des biens immobiliers, locataires, baux et maintenance"
  },
  {
    email: "owner@immomali.com",
    password: "Password123!",
    userType: "owner",
    fullName: "Propriétaire",
    description: "Accès aux propriétés possédées, aux revenus et aux locataires"
  },
  {
    email: "tenant@immomali.com",
    password: "Password123!",
    userType: "tenant",
    fullName: "Locataire",
    description: "Accès aux paiements, documents et demandes de maintenance"
  }
];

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
    // First create the user account
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          user_type: userType,
        },
      },
    });

    if (authError) {
      console.error("Auth error during signup:", authError);
      toast({
        title: "Échec d'inscription",
        description: authError.message,
        variant: "destructive",
      });
      return { user: null, error: authError };
    }

    if (!authData.user) {
      toast({
        title: "Erreur d'inscription",
        description: "Impossible de créer le compte utilisateur.",
        variant: "destructive",
      });
      return { user: null, error: new Error("User creation failed") };
    }

    // Create the profile record
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          full_name: fullName,
          user_type: userType,
        }
      ]);

    if (profileError) {
      console.error("Profile creation error:", profileError);
      toast({
        title: "Erreur de création du profil",
        description: "Votre compte a été créé mais le profil n'a pas pu être initialisé.",
        variant: "destructive",
      });
      return { user: authData.user, error: profileError };
    }

    toast({
      title: "Inscription réussie",
      description: "Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter.",
    });

    return { user: authData.user, error: null };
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
