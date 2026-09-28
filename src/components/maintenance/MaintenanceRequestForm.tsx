import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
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
  useGetPropertiesQuery
} from '@/store/api/propertiesApi';
import { useGetTenantsQuery } from '@/store/api/tenantsApi';
import {
  useCreateServiceRequestMutation,
  useUpdateServiceRequestMutation,
  CreateServiceRequestDto,
  ServiceRequestStatus,
  ServiceRequestPriority
} from '@/store/api/serviceRequestsApi';
import { Save, ArrowLeft, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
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

// Maintenance request form validation schema
const maintenanceSchema = z.object({
  propertyId: z.string().uuid({ message: "Une propriété doit être sélectionnée" }),
  tenantId: z.string().uuid({ message: "Un locataire doit être sélectionné" }),
  title: z.string().min(5, { message: "Le titre doit contenir au moins 5 caractères" }),
  description: z.string().min(10, { message: "La description doit contenir au moins 10 caractères" }),
  priority: z.nativeEnum(ServiceRequestPriority),
  status: z.nativeEnum(ServiceRequestStatus),
});

/**
 * The DTO, not `z.infer`. `zodResolver` widens the react-hook-form generic to
 * an all-optional shape, so deriving the type from zod made every field
 * optional and the create mutation rejected the argument. The zod schema above
 * still does the runtime validation; this only fixes the compile-time type.
 */
type MaintenanceFormValues = CreateServiceRequestDto;

interface MaintenanceRequestFormProps {
  initialData?: any;
  isEditing?: boolean;
}

const STATUS_OPTIONS = [
  { label: "En attente", value: ServiceRequestStatus.PENDING },
  { label: "En cours", value: ServiceRequestStatus.IN_PROGRESS },
  { label: "Terminé", value: ServiceRequestStatus.COMPLETED },
  { label: "Annulé", value: ServiceRequestStatus.CANCELLED }
];

const PRIORITY_OPTIONS = [
  { label: "Basse", value: ServiceRequestPriority.LOW },
  { label: "Moyenne", value: ServiceRequestPriority.MEDIUM },
  { label: "Haute", value: ServiceRequestPriority.HIGH },
  { label: "Urgente", value: ServiceRequestPriority.URGENT }
];

const MaintenanceRequestForm: React.FC<MaintenanceRequestFormProps> = ({
  initialData,
  isEditing = false
}) => {
  const navigate = useNavigate();

  // Initialize the form
  const form = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      propertyId: '',
      tenantId: '',
      title: '',
      description: '',
      priority: ServiceRequestPriority.MEDIUM,
      status: ServiceRequestStatus.PENDING,
    },
  });

  // Fetch properties for the dropdown
  const { data: propertiesData } = useGetPropertiesQuery({ page: 1, limit: 100 });
  const properties = propertiesData?.data || [];

  // Fetch tenants
  const { data: tenantsData } = useGetTenantsQuery({ page: 1, limit: 100 });
  const tenants = tenantsData?.data || [];

  // Mutations
  const [createRequest, { isLoading: isCreating }] = useCreateServiceRequestMutation();
  const [updateRequest, { isLoading: isUpdating }] = useUpdateServiceRequestMutation();

  const loading = isCreating || isUpdating;

  // Initialize form data from props if available
  useEffect(() => {
    if (initialData) {
      form.reset({
        propertyId: initialData.propertyId || '',
        tenantId: initialData.tenantId || '',
        title: initialData.title || '',
        description: initialData.description || '',
        priority: initialData.priority || ServiceRequestPriority.MEDIUM,
        status: initialData.status || ServiceRequestStatus.PENDING,
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: MaintenanceFormValues) => {
    try {
      if (isEditing && initialData?.id) {
        await updateRequest({ id: initialData.id, data: values }).unwrap();
        toast.success("Demande de maintenance mise à jour avec succès");
        navigate(ADMIN_ROUTES.maintenanceDetail(initialData.id));
      } else {
        const result = await createRequest(values).unwrap();
        toast.success("Demande de maintenance créée avec succès");
        navigate(ADMIN_ROUTES.maintenanceDetail(result.id));
      }
    } catch (error: any) {
      console.error("Error submitting maintenance form:", error);
      toast.error(error?.data?.message || "Une erreur est survenue lors de l'enregistrement");
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center mb-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate(ADMIN_ROUTES.maintenance)}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <h2 className="text-xl font-semibold">
                {isEditing ? 'Modifier la demande' : 'Nouvelle demande de maintenance'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="propertyId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Propriété</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez une propriété" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {properties.map((property) => (
                          <SelectItem key={property.id} value={property.id}>
                            {property.title} - {property.city}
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
                name="tenantId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Locataire</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un locataire" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tenants.map((tenant) => (
                          <SelectItem key={tenant.id} value={tenant.id}>
                            {tenant.firstName} {tenant.lastName}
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
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez une priorité" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRIORITY_OPTIONS.map((option) => (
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

              {isEditing && (
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Statut</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Statut de la demande" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATUS_OPTIONS.map((option) => (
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
              )}
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Problème de chauffage / Fuite d'eau" {...field} />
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
                  <FormLabel>Description détaillée</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Décrivez précisément le problème rencontré..."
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
                onClick={() => navigate(ADMIN_ROUTES.maintenance)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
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
