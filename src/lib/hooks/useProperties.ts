import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { propertyService, Property, PropertyCreateInput, PropertyUpdateInput } from '@/lib/services/propertyService';
import { toast } from 'sonner';

export const useProperties = (filters: Partial<Property> = {}) => {
  return useQuery({
    queryKey: ['properties', filters],
    queryFn: () => propertyService.getProperties(filters),
    // onError: (error) => {
    //   console.error('Error fetching properties:', error);
    //   toast.error('Failed to load properties. Please try again.');
    // },
  });
};

export const useProperty = (id: string) => {
  return useQuery({
    queryKey: ['property', id],
    queryFn: () => propertyService.getPropertyById(id),
    enabled: !!id,
    // onError: (error) => {
    //   console.error(`Error fetching property ${id}:`, error);
    //   toast.error('Failed to load property details. Please try again.');
    // },
  });
};

export const useCreateProperty = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (property: PropertyCreateInput) => 
      propertyService.createProperty(property),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      toast.success('Property created successfully');
    },
    onError: (error) => {
      console.error('Error creating property:', error);
      toast.error('Failed to create property. Please try again.');
    },
  });
};

export const useUpdateProperty = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: PropertyUpdateInput }) => 
      propertyService.updateProperty(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['property', id] });
      toast.success('Property updated successfully');
    },
    onError: (error) => {
      console.error('Error updating property:', error);
      toast.error('Failed to update property. Please try again.');
    },
  });
};

export const useDeleteProperty = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => propertyService.deleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      toast.success('Property deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting property:', error);
      toast.error('Failed to delete property. Please try again.');
    },
  });
};

export const useUploadPropertyImage = () => {
  return useMutation({
    mutationFn: ({ propertyId, file }: { propertyId: string; file: File }) => 
      propertyService.uploadPropertyImage(propertyId, file),
    onError: (error) => {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image. Please try again.');
    },
  });
};
