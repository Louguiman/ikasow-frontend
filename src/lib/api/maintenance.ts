
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface MaintenanceRequestProps {
  id: string;
  property_id: string;
  tenant_id: string | null;
  title: string;
  description: string;
  priority: string;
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

export interface MaintenanceTaskProps {
  id: string;
  request_id: string;
  assigned_to: string | null;
  scheduled_date: string | null;
  completion_date: string | null;
  status: string;
  cost: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceRequestCreateInput extends Omit<MaintenanceRequestProps, 'id' | 'created_at' | 'updated_at' | 'property' | 'tenant'> {}
export interface MaintenanceRequestUpdateInput extends Partial<MaintenanceRequestCreateInput> {}

export interface MaintenanceTaskCreateInput extends Omit<MaintenanceTaskProps, 'id' | 'created_at' | 'updated_at'> {}
export interface MaintenanceTaskUpdateInput extends Partial<MaintenanceTaskCreateInput> {}

/**
 * Fetch all maintenance requests with optional filtering
 */
export const fetchMaintenanceRequests = async (filters: Record<string, any> = {}) => {
  try {
    let query = supabase.from('maintenance_requests').select(`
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
    
    if (filters.priority) {
      query = query.eq('priority', filters.priority);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching maintenance requests:", error);
      toast.error("Impossible de récupérer les demandes de maintenance");
      return [];
    }

    return data;
  } catch (error) {
    console.error("Exception fetching maintenance requests:", error);
    toast.error("Une erreur est survenue lors de la récupération des demandes");
    return [];
  }
};

/**
 * Fetch a single maintenance request by ID
 */
export const fetchMaintenanceRequestById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('maintenance_requests')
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
      console.error("Error fetching maintenance request:", error);
      toast.error("Impossible de récupérer cette demande de maintenance");
      return null;
    }

    return data;
  } catch (error) {
    console.error("Exception fetching maintenance request:", error);
    toast.error("Une erreur est survenue lors de la récupération de la demande");
    return null;
  }
};

/**
 * Create a new maintenance request
 */
export const createMaintenanceRequest = async (requestData: MaintenanceRequestCreateInput) => {
  try {
    const { data, error } = await supabase
      .from('maintenance_requests')
      .insert([requestData])
      .select()
      .single();

    if (error) {
      console.error("Error creating maintenance request:", error);
      toast.error("Impossible de créer cette demande de maintenance");
      return null;
    }

    toast.success("Demande de maintenance créée avec succès");
    return data;
  } catch (error) {
    console.error("Exception creating maintenance request:", error);
    toast.error("Une erreur est survenue lors de la création de la demande");
    return null;
  }
};

/**
 * Update an existing maintenance request
 */
export const updateMaintenanceRequest = async (id: string, requestData: MaintenanceRequestUpdateInput) => {
  try {
    const { data, error } = await supabase
      .from('maintenance_requests')
      .update(requestData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating maintenance request:", error);
      toast.error("Impossible de mettre à jour cette demande de maintenance");
      return null;
    }

    toast.success("Demande de maintenance mise à jour avec succès");
    return data;
  } catch (error) {
    console.error("Exception updating maintenance request:", error);
    toast.error("Une erreur est survenue lors de la mise à jour de la demande");
    return null;
  }
};

/**
 * Delete a maintenance request by ID
 */
export const deleteMaintenanceRequest = async (id: string) => {
  try {
    const { error } = await supabase
      .from('maintenance_requests')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting maintenance request:", error);
      toast.error("Impossible de supprimer cette demande de maintenance");
      return false;
    }

    toast.success("Demande de maintenance supprimée avec succès");
    return true;
  } catch (error) {
    console.error("Exception deleting maintenance request:", error);
    toast.error("Une erreur est survenue lors de la suppression de la demande");
    return false;
  }
};

/**
 * Fetch tasks for a specific maintenance request
 */
export const fetchMaintenanceTasks = async (requestId: string) => {
  try {
    const { data, error } = await supabase
      .from('maintenance_tasks')
      .select('*')
      .eq('request_id', requestId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching maintenance tasks:", error);
      toast.error("Impossible de récupérer les tâches de maintenance");
      return [];
    }

    return data;
  } catch (error) {
    console.error("Exception fetching maintenance tasks:", error);
    toast.error("Une erreur est survenue lors de la récupération des tâches");
    return [];
  }
};

/**
 * Create a new maintenance task
 */
export const createMaintenanceTask = async (taskData: MaintenanceTaskCreateInput) => {
  try {
    const { data, error } = await supabase
      .from('maintenance_tasks')
      .insert([taskData])
      .select()
      .single();

    if (error) {
      console.error("Error creating maintenance task:", error);
      toast.error("Impossible de créer cette tâche de maintenance");
      return null;
    }

    toast.success("Tâche de maintenance créée avec succès");
    return data;
  } catch (error) {
    console.error("Exception creating maintenance task:", error);
    toast.error("Une erreur est survenue lors de la création de la tâche");
    return null;
  }
};

/**
 * Update an existing maintenance task
 */
export const updateMaintenanceTask = async (id: string, taskData: MaintenanceTaskUpdateInput) => {
  try {
    const { data, error } = await supabase
      .from('maintenance_tasks')
      .update(taskData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating maintenance task:", error);
      toast.error("Impossible de mettre à jour cette tâche de maintenance");
      return null;
    }

    toast.success("Tâche de maintenance mise à jour avec succès");
    return data;
  } catch (error) {
    console.error("Exception updating maintenance task:", error);
    toast.error("Une erreur est survenue lors de la mise à jour de la tâche");
    return null;
  }
};

// Utility function to get maintenance request status options
export const getMaintenanceStatusOptions = () => [
  { label: "Nouveau", value: "Nouveau" },
  { label: "En cours", value: "En cours" },
  { label: "En attente", value: "En attente" },
  { label: "Terminé", value: "Terminé" },
  { label: "Annulé", value: "Annulé" }
];

// Utility function to get maintenance priority options
export const getMaintenancePriorityOptions = () => [
  { label: "Basse", value: "Basse" },
  { label: "Moyenne", value: "Moyenne" },
  { label: "Haute", value: "Haute" },
  { label: "Urgente", value: "Urgente" }
];
