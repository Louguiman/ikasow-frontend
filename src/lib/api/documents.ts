
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface DocumentProps {
  id: string;
  title: string;
  description?: string;
  document_type: string;
  file_url: string;
  related_id?: string;
  related_type?: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentCreateInput extends Omit<DocumentProps, 'id' | 'created_at' | 'updated_at'> {}
export interface DocumentUpdateInput extends Partial<DocumentCreateInput> {}

/**
 * Fetch all documents with optional filtering
 */
export const fetchDocuments = async (filters: Record<string, any> = {}) => {
  try {
    let query = supabase.from('documents').select('*');

    // Apply filters if provided
    if (filters.document_type) {
      query = query.eq('document_type', filters.document_type);
    }
    
    if (filters.related_type) {
      query = query.eq('related_type', filters.related_type);
    }
    
    if (filters.related_id) {
      query = query.eq('related_id', filters.related_id);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching documents:", error);
      toast.error("Impossible de récupérer les documents");
      return [];
    }

    return data;
  } catch (error) {
    console.error("Exception fetching documents:", error);
    toast.error("Une erreur est survenue lors de la récupération des documents");
    return [];
  }
};

/**
 * Fetch a single document by ID
 */
export const fetchDocumentById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching document:", error);
      toast.error("Impossible de récupérer ce document");
      return null;
    }

    return data;
  } catch (error) {
    console.error("Exception fetching document:", error);
    toast.error("Une erreur est survenue lors de la récupération du document");
    return null;
  }
};

/**
 * Create a new document
 */
export const createDocument = async (documentData: DocumentCreateInput) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .insert([documentData])
      .select()
      .single();

    if (error) {
      console.error("Error creating document:", error);
      toast.error("Impossible de créer ce document");
      return null;
    }

    toast.success("Document ajouté avec succès");
    return data;
  } catch (error) {
    console.error("Exception creating document:", error);
    toast.error("Une erreur est survenue lors de la création du document");
    return null;
  }
};

/**
 * Update an existing document
 */
export const updateDocument = async (id: string, documentData: DocumentUpdateInput) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .update(documentData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating document:", error);
      toast.error("Impossible de mettre à jour ce document");
      return null;
    }

    toast.success("Document mis à jour avec succès");
    return data;
  } catch (error) {
    console.error("Exception updating document:", error);
    toast.error("Une erreur est survenue lors de la mise à jour du document");
    return null;
  }
};

/**
 * Delete a document by ID
 */
export const deleteDocument = async (id: string) => {
  try {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting document:", error);
      toast.error("Impossible de supprimer ce document");
      return false;
    }

    toast.success("Document supprimé avec succès");
    return true;
  } catch (error) {
    console.error("Exception deleting document:", error);
    toast.error("Une erreur est survenue lors de la suppression du document");
    return false;
  }
};

/**
 * Upload a document file to Supabase Storage
 * @param file File object
 * @param userId string (optional, for folder organization)
 * @returns public URL string or null
 */
export const uploadDocumentFile = async (file: File, userId?: string): Promise<string | null> => {
  try {
    const filePath = `${userId ? userId + '/' : ''}${Date.now()}_${file.name}`;
    const { data, error } = await supabase.storage.from('documents').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });
    if (error) {
      console.error('Error uploading document:', error);
      toast.error('Erreur lors de l\'upload du fichier');
      return null;
    }
    const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
    return urlData.publicUrl || null;
  } catch (error) {
    console.error('Exception uploading document:', error);
    toast.error('Erreur lors de l\'upload du fichier');
    return null;
  }
};

// Utility function to get document type options
export const getDocumentTypeOptions = () => [
  { label: "Contrat de bail", value: "Contrat de bail" },
  { label: "État des lieux", value: "État des lieux" },
  { label: "Facture", value: "Facture" },
  { label: "Quittance de loyer", value: "Quittance de loyer" },
  { label: "Document d'identité", value: "Document d'identité" },
  { label: "Attestation d'assurance", value: "Attestation d'assurance" },
  { label: "Autres", value: "Autres" }
];
