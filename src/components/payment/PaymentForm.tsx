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
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { 
  PaymentCreateInput, 
  createPayment, 
  updatePayment,
  getPaymentStatusOptions,
  getPaymentMethodOptions 
} from '@/lib/api/payments';
import { fetchLeases } from '@/lib/api/leases';
import { useQuery } from '@tanstack/react-query';
import { Calendar as CalendarIcon, Save, ArrowLeft } from 'lucide-react';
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

// Payment form validation schema
const paymentSchema = z.object({
  lease_id: z.string().uuid({ message: "Un contrat de location doit être sélectionné" }),
  amount: z.number().positive({ message: "Le montant doit être supérieur à 0" }),
  payment_date: z.string().min(1, { message: "La date de paiement est requise" }),
  payment_method: z.string().min(1, { message: "La méthode de paiement est requise" }),
  status: z.string().min(1, { message: "Le statut du paiement est requis" }),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

interface PaymentFormProps {
  initialData?: PaymentCreateInput & { id?: string };
  isEditing?: boolean;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ 
  initialData, 
  isEditing = false 
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  // Initialize the form
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      lease_id: '',
      amount: 0,
      payment_date: format(new Date(), 'yyyy-MM-dd'),
      payment_method: 'Virement bancaire',
      status: 'Payé',
      notes: '',
    },
  });

  // Fetch leases for the dropdown
  const { data: leases } = useQuery({
    queryKey: ['leases'],
    queryFn: () => fetchLeases({ status: 'Actif' }),
  });

  // Initialize form data from props if available
  useEffect(() => {
    if (initialData) {
      form.reset({
        lease_id: initialData.lease_id,
        amount: initialData.amount,
        payment_date: initialData.payment_date,
        payment_method: initialData.payment_method,
        status: initialData.status,
        notes: initialData.notes || '',
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: PaymentFormValues) => {
    setLoading(true);

    try {
      if (isEditing && initialData?.id) {
        // Update existing payment
        const result = await updatePayment(initialData.id, values as PaymentCreateInput);
        if (result) {
          toast.success("Paiement mis à jour avec succès");
          navigate(`/billing/${initialData.id}`);
        }
      } else {
        // Create new payment - Ensure all required fields are provided
        const paymentData: PaymentCreateInput = {
          lease_id: values.lease_id,
          amount: values.amount,
          payment_date: values.payment_date,
          payment_method: values.payment_method,
          status: values.status,
          notes: values.notes
        };
        
        const result = await createPayment(paymentData);
        if (result) {
          toast.success("Paiement créé avec succès");
          navigate(`/billing/${result.id}`);
        }
      }
    } catch (error) {
      console.error("Error submitting payment form:", error);
      toast.error("Une erreur est survenue lors de l'enregistrement du paiement");
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = getPaymentStatusOptions();
  const methodOptions = getPaymentMethodOptions();

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center mb-6">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => navigate('/billing')}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <h2 className="text-xl font-semibold">
                {isEditing ? 'Modifier le paiement' : 'Enregistrer un nouveau paiement'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="lease_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contrat de location</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un contrat" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {leases?.map((lease) => (
                          <SelectItem key={lease.id} value={lease.id}>
                            {lease.property?.title || 'N/A'} - {lease.tenant?.first_name} {lease.tenant?.last_name}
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
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Montant (€)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de paiement</FormLabel>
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
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment_method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Méthode de paiement</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez une méthode" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {methodOptions.map((option) => (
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
                          <SelectValue placeholder="Statut du paiement" />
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
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Informations complémentaires concernant ce paiement..."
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
                onClick={() => navigate('/billing')}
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

export default PaymentForm;
