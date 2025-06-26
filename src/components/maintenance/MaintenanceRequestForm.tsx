import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  MaintenanceRequestCreateInput,
  updateMaintenanceRequest,
  getMaintenanceStatusOptions,
  getMaintenancePriorityOptions 
} from '@/lib/api/maintenance';
import { fetchProperties } from '@/lib/api/properties';
import { fetchLeases } from '@/lib/api/leases';
import { useQuery } from '@tanstack/react-query';
import { Save, ArrowLeft } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createMaintenanceRequest } from '@/lib/api/maintenance';

// Maintenance request form validation schema
const maintenanceSchema = z.object({
  property_id: z.string().uuid({ message: "Une propriété doit être sélectionnée" }),
  tenant_id: z.string().uuid().nullable(),
  title: z.string().min(3, { message: "Le titre doit contenir au moins 3 caractères" }),
  description: z.string().min(10, { message: "La description doit contenir au moins 10 caractères" }),
  priority: z.string().min(1, { message: "La priorité est requise" }),
  status: z.string().min(1, { message: "Le statut est requis" })
});

type MaintenanceFormValues = z.infer<typeof maintenanceSchema>;

interface MaintenanceRequestFormProps {
  initialData?: MaintenanceRequestCreateInput & { id?: string };
  isEditing?: boolean;
}

const MaintenanceRequestForm: React.FC<MaintenanceRequestFormProps> = ({ 
  initialData, 
  isEditing = false 
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  // Initialize the form
  const form = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      property_id: '',
      tenant_id: null,
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'Nouveau'
    },
  });

  // Fetch properties for the dropdown
  const { data: properties } = useQuery({
    queryKey: ['properties'],
    queryFn: () => fetchProperties({}),
  });

  // Fetch active leases to get tenants
  const { data: leases } = useQuery({
    queryKey: ['leases'],
    queryFn: () => fetchLeases({ status: 'Actif' }),
  });

  // Initialize form data from props if available
  useEffect(() => {
    if (initialData) {
      form.reset({
        property_id: initialData.property_id,
        tenant_id: initialData.tenant_id,
        title: initialData.title,
        description: initialData.description,
        priority: initialData.priority,
        status: initialData.status
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: MaintenanceFormValues) => {
    setLoading(true);

    try {
      if (isEditing && initialData?.id) {
        // Update existing maintenance request
        const result = await updateMaintenanceRequest(initialData.id, values as MaintenanceRequestCreateInput);
        if (result) {
          toast.success("Demande de maintenance mise à jour avec succès");
          navigate(`/maintenance/${initialData.id}`);
        }
      } else {
        // Create new maintenance request - Ensure all required fields are provided
        const maintenanceData: MaintenanceRequestCreateInput = {
          property_id: values.property_id,
          tenant_id: values.tenant_id,
          title: values.title,
          description: values.description,
          priority: values.priority,
          status: values.status
        };
        
        const result = await createMaintenanceRequest(maintenanceData);
        if (result) {
          toast.success("Demande de maintenance créée avec succès");
          navigate(`/maintenance/${result.id}`);
        }
      }
    } catch (error) {
      console.error("Error submitting maintenance form:", error);
      toast.error("Une erreur est survenue lors de l'enregistrement de la demande");
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = getMaintenanceStatusOptions();
  const priorityOptions = getMaintenancePriorityOptions();

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center mb-6">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => navigate('/maintenance')}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <h2 className="text-xl font-semibold">
                {isEditing ? 'Modifier la demande de maintenance' : 'Créer une demande de maintenance'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="property_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Propriété</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez une propriété" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {properties?.map((property) => (
                          <SelectItem key={property.id} value={property.id}>
                            {property.title} - {property.address}, {property.city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tenant_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Locataire (Optionnel)</FormLabel>
                    <Select
                      onValueChange={val => field.onChange(val === 'none' ? null : val)}
                      defaultValue={field.value === null ? 'none' : field.value}
                      value={field.value === null ? 'none' : field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un locataire" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Aucun locataire</SelectItem>
                        {leases?.map((lease) => (
                          <SelectItem key={lease.tenant_id} value={lease.tenant_id}>
                            {lease.tenant?.first_name} {lease.tenant?.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priorité</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez une priorité" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {priorityOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un statut" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre</FormLabel>
                  <FormControl>
                    <Input placeholder="Titre de la demande" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Décrivez le problème en détail..."
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/maintenance')}
              >
                Annuler
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
              >
                <Save className="mr-2 h-4 w-4" />
                {isEditing ? 'Mettre à jour' : 'Enregistrer'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default MaintenanceRequestForm;
