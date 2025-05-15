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

// Predefined test users with more personalized information
export const testUsers = [
  {
    email: "admin@immomali.com",
    password: "Password123!",
    userType: "admin",
    fullName: "Jean Dupont",
    description: "Accès complet à toutes les fonctionnalités et données du système",
    avatar: "https://i.pravatar.cc/150?u=admin@immomali.com"
  },
  {
    email: "manager@immomali.com",
    password: "Password123!",
    userType: "property_manager",
    fullName: "Marie Lambert",
    description: "Gestion des biens immobiliers, locataires, baux et maintenance",
    avatar: "https://i.pravatar.cc/150?u=manager@immomali.com"
  },
  {
    email: "owner@immomali.com",
    password: "Password123!",
    userType: "owner",
    fullName: "Thomas Rousseau",
    description: "Accès aux propriétés possédées, aux revenus et aux locataires",
    avatar: "https://i.pravatar.cc/150?u=owner@immomali.com"
  },
  {
    email: "tenant@immomali.com",
    password: "Password123!",
    userType: "tenant",
    fullName: "Sophie Leclerc",
    description: "Accès aux paiements, documents et demandes de maintenance",
    avatar: "https://i.pravatar.cc/150?u=tenant@immomali.com"
  }
];

// Subscription plans
export const subscriptionPlans = [
  {
    id: "basic",
    name: "Basique",
    description: "Pour les petits propriétaires",
    price: "19.99",
    currency: "EUR",
    features: [
      "Jusqu'à 5 propriétés",
      "Gestion des locataires",
      "Documents de base",
      "Facturation simple"
    ],
    limitations: [
      "Pas de rapports avancés",
      "Support par email uniquement"
    ]
  },
  {
    id: "premium",
    name: "Premium",
    description: "Pour les gestionnaires immobiliers",
    price: "49.99",
    currency: "EUR",
    features: [
      "Jusqu'à 20 propriétés",
      "Gestion complète des locataires",
      "Tous les documents",
      "Facturation avancée",
      "Rapports mensuels",
      "Support prioritaire"
    ],
    limitations: [
      "Pas d'API personnalisée"
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Pour les agences immobilières",
    price: "99.99",
    currency: "EUR",
    features: [
      "Propriétés illimitées",
      "Fonctionnalités complètes",
      "API personnalisée",
      "Rapports avancés",
      "Support dédié 24/7"
    ],
    limitations: []
  }
];

export const signIn = async ({ email, password }: SignInCredentials) => {
  try {
    // Check if it's one of our test users first
    const testUser = testUsers.find(user => user.email === email && user.password === password);
    
    if (testUser) {
      // Mock successful authentication for test users
      localStorage.setItem('userType', testUser.userType);
      localStorage.setItem('userFullName', testUser.fullName);
      localStorage.setItem('userAvatar', testUser.avatar);
      
      return { 
        user: {
          id: `test-${testUser.userType}`,
          email: testUser.email,
          profile: {
            id: `test-${testUser.userType}`,
            full_name: testUser.fullName,
            user_type: testUser.userType,
            avatar_url: testUser.avatar
          }
        }, 
        error: null 
      };
    }
    
    // Try normal Supabase authentication
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast({
        title: "Échec de connexion",
        description: error.message,
        variant: "destructive",
      });
      return { user: null, error };
    }

    // Get additional profile information
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    // Store user type in local storage for easy access
    if (profileData?.user_type) {
      localStorage.setItem('userType', profileData.user_type);
    }

    toast({
      title: "Connecté avec succès",
      description: `Bienvenue, ${profileData?.full_name || data.user.email}!`,
    });
    
    return { user: { ...data.user, profile: profileData }, error: null };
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
          avatar_url: `https://i.pravatar.cc/150?u=${email}`, // Generate an avatar based on email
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
    // Check if we have a test user
    const isTestUser = localStorage.getItem('userType') && localStorage.getItem('userFullName');
    
    if (isTestUser) {
      // Clear test user data
      localStorage.removeItem('userType');
      localStorage.removeItem('userFullName');
      localStorage.removeItem('userAvatar');
      
      toast({
        title: "Déconnecté avec succès",
      });
      
      return { error: null };
    }
    
    // Regular Supabase sign out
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
    
    // Get additional profile information
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
      
    return { user: { ...data.user, profile: profileData }, error: null };
  } catch (error) {
    console.error("Get current user error:", error);
    return { user: null, error };
  }
};

export const getUserType = () => {
  return localStorage.getItem('userType') || null;
};
