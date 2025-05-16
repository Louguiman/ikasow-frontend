
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PropertyProps } from "@/components/property/PropertyCard";

export interface PropertyCreateInput extends Omit<PropertyProps, 'id'> {
  owner_id?: string;
  description?: string;
  postal_code?: string;
}

export interface PropertyUpdateInput extends Partial<PropertyCreateInput> {}

/**
 * Fetch all properties with optional filtering
 */
export const fetchProperties = async (filters: Record<string, any> = {}) => {
  try {
    let query = supabase.from('properties').select(`
      *,
      property_images(*)
    `);

    // Apply filters if provided
    if (filters.type) {
      query = query.eq('type', filters.type);
    }
    
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters.minPrice) {
      query = query.gte('price', filters.minPrice);
    }
    
    if (filters.maxPrice) {
      query = query.lte('price', filters.maxPrice);
    }
    
    if (filters.bedrooms) {
      query = query.eq('bedrooms', filters.bedrooms);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching properties:", error);
      toast.error("Impossible de récupérer les biens immobiliers");
      return [];
    }

    // Transform the data to match the PropertyProps interface
    return data.map(property => {
      const primaryImage = property.property_images?.find(img => img.is_primary) || 
                          property.property_images?.[0];
      
      return {
        id: property.id,
        title: property.title,
        address: property.address,
        city: property.city,
        price: property.price,
        type: property.type,
        status: property.status,
        area: property.area,
        bedrooms: property.bedrooms || 0,
        bathrooms: property.bathrooms || 0,
        imageUrl: primaryImage?.image_url || "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
        ...(property.description && { description: property.description }),
        ...(primaryImage?.image_url && { hasImage: true })
      };
    });
  } catch (error) {
    console.error("Exception fetching properties:", error);
    toast.error("Une erreur est survenue lors de la récupération des biens");
    return [];
  }
};

/**
 * Fetch a single property by ID
 */
export const fetchPropertyById = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        property_images(*)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error("Error fetching property:", error);
      toast.error("Impossible de récupérer ce bien immobilier");
      return null;
    }

    // Get the primary image or the first one
    const primaryImage = data.property_images?.find(img => img.is_primary) || 
                        data.property_images?.[0];

    return {
      id: data.id,
      title: data.title,
      address: data.address,
      city: data.city,
      price: data.price,
      type: data.type,
      status: data.status,
      area: data.area,
      bedrooms: data.bedrooms || 0,
      bathrooms: data.bathrooms || 0,
      imageUrl: primaryImage?.image_url || "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      description: data.description,
      postal_code: data.postal_code,
      owner_id: data.owner_id,
      images: data.property_images?.map(img => ({
        id: img.id,
        url: img.image_url,
        alt: `Image de ${data.title}`,
        is_primary: img.is_primary
      })) || []
    };
  } catch (error) {
    console.error("Exception fetching property:", error);
    toast.error("Une erreur est survenue lors de la récupération du bien");
    return null;
  }
};

/**
 * Create a new property
 */
export const createProperty = async (propertyData: PropertyCreateInput) => {
  try {
    // Extract image URL if present to save separately
    const { imageUrl, ...propertyInfo } = propertyData;

    // Insert the property
    const { data: property, error } = await supabase
      .from('properties')
      .insert([propertyInfo])
      .select()
      .single();

    if (error) {
      console.error("Error creating property:", error);
      toast.error("Impossible de créer ce bien immobilier");
      return null;
    }

    // If we have an image URL, save it to property_images
    if (imageUrl && property) {
      const { error: imageError } = await supabase
        .from('property_images')
        .insert([{
          property_id: property.id,
          image_url: imageUrl,
          is_primary: true
        }]);

      if (imageError) {
        console.error("Error saving property image:", imageError);
        toast.error("Le bien a été créé mais l'image n'a pas pu être enregistrée");
      }
    }

    toast.success("Bien immobilier créé avec succès");
    return property;
  } catch (error) {
    console.error("Exception creating property:", error);
    toast.error("Une erreur est survenue lors de la création du bien");
    return null;
  }
};

/**
 * Update an existing property
 */
export const updateProperty = async (id: string, propertyData: PropertyUpdateInput) => {
  try {
    // Extract image URL if present to update separately
    const { imageUrl, ...updateData } = propertyData;

    // Update the property
    const { data: property, error } = await supabase
      .from('properties')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating property:", error);
      toast.error("Impossible de mettre à jour ce bien immobilier");
      return null;
    }

    // If we have an image URL, update or create it in property_images
    if (imageUrl) {
      // First check if this property already has images
      const { data: existingImages } = await supabase
        .from('property_images')
        .select('*')
        .eq('property_id', id);

      if (existingImages && existingImages.length > 0) {
        // Update the primary image
        const primaryImage = existingImages.find(img => img.is_primary);
        
        if (primaryImage) {
          const { error: updateImageError } = await supabase
            .from('property_images')
            .update({ image_url: imageUrl })
            .eq('id', primaryImage.id);
            
          if (updateImageError) {
            console.error("Error updating property image:", updateImageError);
            toast.error("Le bien a été mis à jour mais l'image n'a pas pu être modifiée");
          }
        } else {
          // Set the first image as primary and update it
          const { error: updateImageError } = await supabase
            .from('property_images')
            .update({ image_url: imageUrl, is_primary: true })
            .eq('id', existingImages[0].id);
            
          if (updateImageError) {
            console.error("Error updating property image:", updateImageError);
            toast.error("Le bien a été mis à jour mais l'image n'a pas pu être modifiée");
          }
        }
      } else {
        // Insert a new image as primary
        const { error: insertImageError } = await supabase
          .from('property_images')
          .insert([{
            property_id: id,
            image_url: imageUrl,
            is_primary: true
          }]);
          
        if (insertImageError) {
          console.error("Error inserting property image:", insertImageError);
          toast.error("Le bien a été mis à jour mais l'image n'a pas pu être ajoutée");
        }
      }
    }

    toast.success("Bien immobilier mis à jour avec succès");
    return property;
  } catch (error) {
    console.error("Exception updating property:", error);
    toast.error("Une erreur est survenue lors de la mise à jour du bien");
    return null;
  }
};

/**
 * Delete a property by ID
 */
export const deleteProperty = async (id: string) => {
  try {
    // Note: property_images will be deleted automatically due to foreign key constraints with ON DELETE CASCADE
    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting property:", error);
      toast.error("Impossible de supprimer ce bien immobilier");
      return false;
    }

    toast.success("Bien immobilier supprimé avec succès");
    return true;
  } catch (error) {
    console.error("Exception deleting property:", error);
    toast.error("Une erreur est survenue lors de la suppression du bien");
    return false;
  }
};

// Utility function to get property status options
export const getPropertyStatusOptions = () => [
  { label: "À Vendre", value: "À Vendre" },
  { label: "À Louer", value: "À Louer" },
  { label: "Vendu", value: "Vendu" },
  { label: "Loué", value: "Loué" }
];

// Utility function to get property type options
export const getPropertyTypeOptions = () => [
  { label: "Appartement", value: "Appartement" },
  { label: "Maison", value: "Maison" },
  { label: "Villa", value: "Villa" },
  { label: "Loft", value: "Loft" },
  { label: "Studio", value: "Studio" },
  { label: "Bureau", value: "Bureau" },
  { label: "Local commercial", value: "Local commercial" },
  { label: "Terrain", value: "Terrain" },
  { label: "Autre", value: "Autre" }
];
