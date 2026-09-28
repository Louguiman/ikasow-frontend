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
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { show403Toast, showErrorToast } from '@/lib/errorHandling';
import { Calendar as CalendarIcon, Save, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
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
import { 
  useCreateInvoiceMutation, 
  useUpdateInvoiceMutation,
  type Invoice,
  type InvoiceItemInput,
} from '@/store/api/invoicesApi';

// Invoice form validation schema
const invoiceItemSchema = z.object({
  description: z.string().min(1, { message: "La description est requise" }),
  quantity: z.number().min(1, { message: "La quantité doit être au moins 1" }),
  unitPrice: z.number().min(0, { message: "Le prix unitaire doit être positif" }),
  /** Local-only: recomputed server-side as quantity * unitPrice. */
  total: z.number(),
});

const invoiceSchema = z.object({
  tenantId: z.string().optional(),
  clientId: z.string().optional(),
  issueDate: z.string().min(1, { message: "La date d'émission est requise" }),
  dueDate: z.string().min(1, { message: "La date d'échéance est requise" }),
  status: z.string().min(1, { message: "Le statut est requis" }),
  tax: z.number().min(0).max(100, { message: "La taxe doit être entre 0 et 100" }),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, { message: "Au moins un article est requis" }),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

/** Strips the locally-computed line total, which the API does not accept. */
const toItemPayload = (items: InvoiceFormValues['items']): InvoiceItemInput[] =>
  items.map(({ description, quantity, unitPrice }) => ({
    description,
    quantity,
    unitPrice,
  }));

interface InvoiceFormProps {
  initialData?: Invoice;
  isEditing?: boolean;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ 
  initialData, 
  isEditing = false 
}) => {
  const navigate = useNavigate();
  const [createInvoice, { isLoading: isCreating }] = useCreateInvoiceMutation();
  const [updateInvoice, { isLoading: isUpdating }] = useUpdateInvoiceMutation();

  const loading = isCreating || isUpdating;

  // Initialize the form
  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      tenantId: '',
      clientId: '',
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
      status: 'draft',
      tax: 18,
      notes: '',
      items: [
        {
          description: '',
          quantity: 1,
          unitPrice: 0,
          total: 0,
        }
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  // Initialize form data from props if available
  useEffect(() => {
    if (initialData) {
      form.reset({
        tenantId: initialData.tenantId || '',
        clientId: initialData.clientId || '',
        issueDate: initialData.issueDate ? format(new Date(initialData.issueDate), 'yyyy-MM-dd') : '',
        dueDate: initialData.dueDate ? format(new Date(initialData.dueDate), 'yyyy-MM-dd') : '',
        status: initialData.status || 'draft',
        tax: initialData.tax || 0,
        notes: initialData.notes || '',
        items: initialData.items && initialData.items.length > 0 ? initialData.items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        })) : [
          {
            description: '',
            quantity: 1,
            unitPrice: 0,
            total: 0,
          }
        ],
      });
    }
  }, [initialData, form]);

  // Calculate item total when quantity or unit price changes
  const calculateItemTotal = (index: number) => {
    const quantity = form.watch(`items.${index}.quantity`);
    const unitPrice = form.watch(`items.${index}.unitPrice`);
    const total = quantity * unitPrice;
    form.setValue(`items.${index}.total`, total);
  };

  const onSubmit = async (values: InvoiceFormValues) => {
    try {
      if (isEditing && initialData?.id) {
        // Update existing invoice
        await updateInvoice({
          id: initialData.id,
          data: {
            issueDate: values.issueDate,
            dueDate: values.dueDate,
            status: values.status,
            tax: values.tax,
            notes: values.notes,
            items: toItemPayload(values.items),
          }
        }).unwrap();
        toast.success("Facture mise à jour avec succès");
        navigate(ADMIN_ROUTES.billingDetail(initialData.id));
      } else {
        // Create new invoice
        const result = await createInvoice({
          tenantId: values.tenantId || undefined,
          clientId: values.clientId || undefined,
          issueDate: values.issueDate,
          dueDate: values.dueDate,
          status: values.status,
          tax: values.tax,
          notes: values.notes,
          // No subtotal/total: InvoicesService.calculateTotals derives both
          // from the items, and CreateInvoiceDto does not accept them.
          items: toItemPayload(values.items),
        }).unwrap();
        toast.success("Facture créée avec succès");
        navigate(ADMIN_ROUTES.billingDetail(result.id));
      }
    } catch (error: any) {
      console.error("Error submitting invoice form:", error);
      
      // Handle 403 errors specifically
      if (error?.status === 403) {
        show403Toast(isEditing ? "modifier cette facture" : "créer une facture");
      } else {
        showErrorToast(error, isEditing ? "Modification de la facture" : "Création de la facture");
      }
    }
  };

  const statusOptions = [
    { label: "Brouillon", value: "draft" },
    { label: "Envoyée", value: "sent" },
    { label: "Payée", value: "paid" },
    { label: "En retard", value: "overdue" },
    { label: "Annulée", value: "cancelled" },
  ];

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center mb-6">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => navigate(ADMIN_ROUTES.billing)}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <h2 className="text-xl font-semibold">
                {isEditing ? 'Modifier la facture' : 'Créer une nouvelle facture'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="tenantId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Locataire (optionnel)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="UUID du locataire"
                        disabled={isEditing}
                        {...field}
                      />
                    </FormControl>
                    {isEditing && (
                      <p className="text-xs text-gray-500">
                        Le locataire ne peut pas être modifié après création
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="clientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Client (optionnel)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="UUID du client"
                        disabled={isEditing}
                        {...field}
                      />
                    </FormControl>
                    {isEditing && (
                      <p className="text-xs text-gray-500">
                        Le client ne peut pas être modifié après création
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="issueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date d'émission</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(new Date(field.value), "dd MMMM yyyy", { locale: fr }) : 
                              <span>Sélectionner une date</span>}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value ? new Date(field.value) : undefined}
                          onSelect={(date) => date && field.onChange(format(date, 'yyyy-MM-dd'))}
                          initialFocus
                          locale={fr}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date d'échéance</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(new Date(field.value), "dd MMMM yyyy", { locale: fr }) : 
                              <span>Sélectionner une date</span>}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value ? new Date(field.value) : undefined}
                          onSelect={(date) => date && field.onChange(format(date, 'yyyy-MM-dd'))}
                          initialFocus
                          locale={fr}
                        />
                      </PopoverContent>
                    </Popover>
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
                          <SelectValue placeholder="Statut de la facture" />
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

              <FormField
                control={form.control}
                name="tax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Taxe (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        placeholder="18"
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Articles de la facture</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ description: '', quantity: 1, unitPrice: 0, total: 0 })}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un article
                </Button>
              </div>

              {fields.map((field, index) => (
                <Card key={field.id} className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-5">
                      <FormField
                        control={form.control}
                        name={`items.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input placeholder="Description de l'article" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <FormField
                        control={form.control}
                        name={`items.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantité</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                onChange={(e) => {
                                  field.onChange(parseInt(e.target.value) || 1);
                                  calculateItemTotal(index);
                                }}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <FormField
                        control={form.control}
                        name={`items.${index}.unitPrice`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Prix unitaire</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                onChange={(e) => {
                                  field.onChange(parseFloat(e.target.value) || 0);
                                  calculateItemTotal(index);
                                }}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <FormField
                        control={form.control}
                        name={`items.${index}.total`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                disabled
                                value={field.value || 0}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="md:col-span-1 flex items-end">
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Informations complémentaires concernant cette facture..."
                      rows={3}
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
                onClick={() => navigate(ADMIN_ROUTES.billing)}
              >
                Annuler
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
              >
                <Save className="mr-2 h-4 w-4" />
                {isEditing ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default InvoiceForm;
