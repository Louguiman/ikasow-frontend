
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface LeaseProps {
  id: string;
  property_id: string;
  tenant_id: string;
  start_date: string;
  end_date: string;
  rent_amount: number;
  deposit_amount: number;
  payment_day: number;
  status: string;
  created_at: string;
  updated_at: string;
  
  // Joined data
  property?: {
    title: string;
    address: string;
    city: string;
  };
  tenant?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface LeaseCreateInput extends Omit<LeaseProps, 'id' | 'created_at' | 'updated_at' | 'property' | 'tenant'> {}
export interface LeaseUpdateInput extends Partial<LeaseCreateInput> {}

/**
 * Fetch all leases with optional filtering
 */
export const fetchLeases = async (filters: Record<string, any> = {}) => {
  try {
    let query = supabase.from('leases').select(`
      *,
      property:property_id (
        title,
        address,
        city
      ),
      tenant:tenant_id (
        first_name,
        last_name,
        email
      )
    `);

    // Apply filters if provided
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters.property_id) {
      query = query.eq('property_id', filters.property_id);
    }
    
    if (filters.tenant_id) {
      query = query.eq('tenant_id', filters.tenant_id);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching leases:", error);
      toast.error("Impossible de récupérer les contrats de location");
      return [];
    }

    return data;
  } catch (error) {
    console.error("Exception fetching leases:", error);
    toast.error("Une erreur est survenue lors de la récupération des contrats");
    return [];
  }
};

/**
 * Fetch a single lease by ID
 */
export const fetchLeaseById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('leases')
      .select(`
        *,
        property:property_id (
          title,
          address,
          city
        ),
        tenant:tenant_id (
          first_name,
          last_name,
          email
        )
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching lease:", error);
      toast.error("Impossible de récupérer ce contrat de location");
      return null;
    }

    return data;
  } catch (error) {
    console.error("Exception fetching lease:", error);
    toast.error("Une erreur est survenue lors de la récupération du contrat");
    return null;
  }
};

/**
 * Create a new lease
 */
export const createLease = async (leaseData: LeaseCreateInput) => {
  try {
    const { data, error } = await supabase
      .from('leases')
      .insert([leaseData])
      .select()
      .single();

    if (error) {
      console.error("Error creating lease:", error);
      toast.error("Impossible de créer ce contrat de location");
      return null;
    }

    toast.success("Contrat de location créé avec succès");
    return data;
  } catch (error) {
    console.error("Exception creating lease:", error);
    toast.error("Une erreur est survenue lors de la création du contrat");
    return null;
  }
};

/**
 * Update an existing lease
 */
export const updateLease = async (id: string, leaseData: LeaseUpdateInput) => {
  try {
    const { data, error } = await supabase
      .from('leases')
      .update(leaseData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating lease:", error);
      toast.error("Impossible de mettre à jour ce contrat de location");
      return null;
    }

    toast.success("Contrat de location mis à jour avec succès");
    return data;
  } catch (error) {
    console.error("Exception updating lease:", error);
    toast.error("Une erreur est survenue lors de la mise à jour du contrat");
    return null;
  }
};

/**
 * Delete a lease by ID
 */
export const deleteLease = async (id: string) => {
  try {
    const { error } = await supabase
      .from('leases')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting lease:", error);
      toast.error("Impossible de supprimer ce contrat de location");
      return false;
    }

    toast.success("Contrat de location supprimé avec succès");
    return true;
  } catch (error) {
    console.error("Exception deleting lease:", error);
    toast.error("Une erreur est survenue lors de la suppression du contrat");
    return false;
  }
};

// Utility function to get lease status options
export const getLeaseStatusOptions = () => [
  { label: "Actif", value: "Actif" },
  { label: "En attente", value: "En attente" },
  { label: "Terminé", value: "Terminé" },
  { label: "Résilié", value: "Résilié" }
];
