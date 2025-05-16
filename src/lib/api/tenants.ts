
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface TenantProps {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  address?: string;
  status: string;
  created_at: string;
  updated_at: string;
  profile_id?: string;
}

export interface TenantCreateInput extends Omit<TenantProps, 'id' | 'created_at' | 'updated_at'> {}
export interface TenantUpdateInput extends Partial<TenantCreateInput> {}

/**
 * Fetch all tenants with optional filtering
 */
export const fetchTenants = async (filters: Record<string, any> = {}) => {
  try {
    let query = supabase.from('tenants').select('*');

    // Apply filters if provided
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters.search) {
      query = query.or(`first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching tenants:", error);
      toast.error("Impossible de récupérer les locataires");
      return [];
    }

    return data;
  } catch (error) {
    console.error("Exception fetching tenants:", error);
    toast.error("Une erreur est survenue lors de la récupération des locataires");
    return [];
  }
};

/**
 * Fetch a single tenant by ID
 */
export const fetchTenantById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('tenants')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching tenant:", error);
      toast.error("Impossible de récupérer ce locataire");
      return null;
    }

    return data;
  } catch (error) {
    console.error("Exception fetching tenant:", error);
    toast.error("Une erreur est survenue lors de la récupération du locataire");
    return null;
  }
};

/**
 * Create a new tenant
 */
export const createTenant = async (tenantData: TenantCreateInput) => {
  try {
    const { data, error } = await supabase
      .from('tenants')
      .insert([tenantData])
      .select()
      .single();

    if (error) {
      console.error("Error creating tenant:", error);
      toast.error("Impossible de créer ce locataire");
      return null;
    }

    toast.success("Locataire créé avec succès");
    return data;
  } catch (error) {
    console.error("Exception creating tenant:", error);
    toast.error("Une erreur est survenue lors de la création du locataire");
    return null;
  }
};

/**
 * Update an existing tenant
 */
export const updateTenant = async (id: string, tenantData: TenantUpdateInput) => {
  try {
    const { data, error } = await supabase
      .from('tenants')
      .update(tenantData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating tenant:", error);
      toast.error("Impossible de mettre à jour ce locataire");
      return null;
    }

    toast.success("Locataire mis à jour avec succès");
    return data;
  } catch (error) {
    console.error("Exception updating tenant:", error);
    toast.error("Une erreur est survenue lors de la mise à jour du locataire");
    return null;
  }
};

/**
 * Delete a tenant by ID
 */
export const deleteTenant = async (id: string) => {
  try {
    const { error } = await supabase
      .from('tenants')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting tenant:", error);
      toast.error("Impossible de supprimer ce locataire");
      return false;
    }

    toast.success("Locataire supprimé avec succès");
    return true;
  } catch (error) {
    console.error("Exception deleting tenant:", error);
    toast.error("Une erreur est survenue lors de la suppression du locataire");
    return false;
  }
};

// Utility function to get tenant status options
export const getTenantStatusOptions = () => [
  { label: "Actif", value: "Actif" },
  { label: "Prospect", value: "Prospect" },
  { label: "Ancien", value: "Ancien" },
  { label: "En attente", value: "En attente" }
];
