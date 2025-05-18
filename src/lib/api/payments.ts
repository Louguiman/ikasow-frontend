
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface PaymentProps {
  id: string;
  lease_id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  status: string;
  notes: string | null;
  created_at: string;
  
  // Joined data
  lease?: {
    property?: {
      title: string;
      address: string;
      id?: string;
    };
    tenant?: {
      first_name: string;
      last_name: string;
      email?: string;
      id?: string;
    };
    property_id?: string;
    tenant_id?: string;
  };
}

export type PaymentCreateInput = {
  lease_id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  status: string;
  notes?: string | null;
};

export type PaymentUpdateInput = Partial<PaymentCreateInput>;

/**
 * Fetch all payments with optional filtering
 */
export const fetchPayments = async (filters: Record<string, any> = {}) => {
  try {
    let query = supabase.from('payments').select(`
      *,
      lease:lease_id (
        property_id,
        tenant_id,
        property:property_id (
          id,
          title,
          address
        ),
        tenant:tenant_id (
          id,
          first_name,
          last_name,
          email
        )
      )
    `);

    // Apply filters if provided
    if (filters.lease_id) {
      query = query.eq('lease_id', filters.lease_id);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.from_date) {
      query = query.gte('payment_date', filters.from_date);
    }

    if (filters.to_date) {
      query = query.lte('payment_date', filters.to_date);
    }

    const { data, error } = await query.order('payment_date', { ascending: false });

    if (error) {
      console.error("Error fetching payments:", error);
      toast.error("Impossible de récupérer les paiements");
      return [];
    }

    return data;
  } catch (error) {
    console.error("Exception fetching payments:", error);
    toast.error("Une erreur est survenue lors de la récupération des paiements");
    return [];
  }
};

/**
 * Fetch a single payment by ID
 */
export const fetchPaymentById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        lease:lease_id (
          property_id,
          tenant_id,
          property:property_id (
            id,
            title,
            address
          ),
          tenant:tenant_id (
            id,
            first_name,
            last_name,
            email
          )
        )
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching payment:", error);
      toast.error("Impossible de récupérer ce paiement");
      return null;
    }

    return data;
  } catch (error) {
    console.error("Exception fetching payment:", error);
    toast.error("Une erreur est survenue lors de la récupération du paiement");
    return null;
  }
};

/**
 * Create a new payment
 */
export const createPayment = async (paymentData: PaymentCreateInput) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .insert([paymentData])
      .select()
      .single();

    if (error) {
      console.error("Error creating payment:", error);
      toast.error("Impossible de créer ce paiement");
      return null;
    }

    toast.success("Paiement enregistré avec succès");
    return data;
  } catch (error) {
    console.error("Exception creating payment:", error);
    toast.error("Une erreur est survenue lors de l'enregistrement du paiement");
    return null;
  }
};

/**
 * Update an existing payment
 */
export const updatePayment = async (id: string, paymentData: PaymentUpdateInput) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .update(paymentData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating payment:", error);
      toast.error("Impossible de mettre à jour ce paiement");
      return null;
    }

    toast.success("Paiement mis à jour avec succès");
    return data;
  } catch (error) {
    console.error("Exception updating payment:", error);
    toast.error("Une erreur est survenue lors de la mise à jour du paiement");
    return null;
  }
};

/**
 * Delete a payment by ID
 */
export const deletePayment = async (id: string) => {
  try {
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting payment:", error);
      toast.error("Impossible de supprimer ce paiement");
      return false;
    }

    toast.success("Paiement supprimé avec succès");
    return true;
  } catch (error) {
    console.error("Exception deleting payment:", error);
    toast.error("Une erreur est survenue lors de la suppression du paiement");
    return false;
  }
};

// Utility function to get payment status options
export const getPaymentStatusOptions = () => [
  { label: "Payé", value: "Payé" },
  { label: "En attente", value: "En attente" },
  { label: "Annulé", value: "Annulé" }
];

// Utility function to get payment method options
export const getPaymentMethodOptions = () => [
  { label: "Virement bancaire", value: "Virement bancaire" },
  { label: "Espèces", value: "Espèces" },
  { label: "Chèque", value: "Chèque" },
  { label: "Carte bancaire", value: "Carte bancaire" },
  { label: "Prélèvement automatique", value: "Prélèvement automatique" }
];
