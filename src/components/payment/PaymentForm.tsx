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
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  CreatePaymentDto,
  Payment,
  PaymentMethod,
  useCreatePaymentMutation,
  useUpdatePaymentMutation,
} from '@/store/api/paymentsApi';
import { useGetTenantsQuery } from '@/store/api/tenantsApi';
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

/**
 * Rewritten against the real `POST /payments` contract.
 *
 * It used to post `lease_id` and a `status`, neither of which the schema has: a
 * payment belongs to a `tenant_id`, and `status` is server-owned — create always
 * yields `pending` and settling goes through `mark-paid`. It also sent the
 * French display labels as the stored values ("Virement bancaire", "Payé"),
 * which the enums reject, and read its tenant list from Supabase.
 */
const paymentSchema = z.object({
  tenantId: z.string().uuid({ message: 'Un locataire doit être sélectionné' }),
  amount: z.number().positive({ message: 'Le montant doit être supérieur à 0' }),
  paymentDate: z.string().min(1, { message: 'La date de paiement est requise' }),
  paymentMethod: z.enum(['cash', 'check', 'bank-transfer', 'card'], {
    message: 'La méthode de paiement est requise',
  }),
  invoiceId: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

interface PaymentFormProps {
  initialData?: Payment;
  isEditing?: boolean;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  initialData,
  isEditing = false,
}) => {
  const navigate = useNavigate();
  const [createPayment, { isLoading: isCreating }] = useCreatePaymentMutation();
  const [updatePayment, { isLoading: isUpdating }] = useUpdatePaymentMutation();

  const { data: tenantsData } = useGetTenantsQuery({ limit: 100 });
  const tenants = tenantsData?.data ?? [];

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      tenantId: '',
      amount: undefined,
      paymentDate: format(new Date(), 'yyyy-MM-dd'),
      paymentMethod: 'bank-transfer',
      invoiceId: undefined,
      reference: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        tenantId: initialData.tenantId,
        amount: initialData.amount,
        paymentDate: initialData.paymentDate?.slice(0, 10),
        paymentMethod: initialData.paymentMethod,
        invoiceId: initialData.invoiceId ?? undefined,
        reference: initialData.reference ?? '',
        notes: initialData.notes ?? '',
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: PaymentFormValues) => {
    // `invoiceId` is optional; an empty Select cannot be sent as `''` or the
    // DTO's `@IsUUID` rejects it with a 400.
    const dto: CreatePaymentDto = {
      tenantId: values.tenantId,
      amount: values.amount,
      paymentDate: values.paymentDate,
      paymentMethod: values.paymentMethod as PaymentMethod,
      ...(values.invoiceId ? { invoiceId: values.invoiceId } : {}),
      ...(values.reference ? { reference: values.reference } : {}),
      ...(values.notes ? { notes: values.notes } : {}),
    };

    try {
      if (isEditing && initialData?.id) {
        await updatePayment({ id: initialData.id, data: dto }).unwrap();
        toast.success('Paiement mis à jour');
        navigate(ADMIN_ROUTES.paymentsDetail(initialData.id));
      } else {
        const created = await createPayment(dto).unwrap();
        toast.success('Paiement enregistré');
        navigate(ADMIN_ROUTES.paymentsDetail(created.id));
      }
    } catch (error: any) {
      // The global ValidationPipe answers with an array of messages, so the
      // whole thing is shown rather than `[object Object]`.
      const message = Array.isArray(error?.data?.message)
        ? error.data.message.join(', ')
        : error?.data?.message || 'Une erreur est survenue';
      toast.error(message);
    }
  };

  const methodOptions = (
    Object.entries(PAYMENT_METHOD_LABELS) as [PaymentMethod, string][]
  ).map(([value, label]) => ({ value, label }));

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center mb-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate(ADMIN_ROUTES.payments)}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <h2 className="text-xl font-semibold">
                {isEditing ? 'Modifier le paiement' : 'Enregistrer un nouveau paiement'}
              </h2>
            </div>

            {isEditing && initialData && initialData.status !== 'pending' && (
              <p className="text-sm text-muted-foreground">
                Ce paiement est «&nbsp;{PAYMENT_STATUS_LABELS[initialData.status]}&nbsp;» :
                le statut se change avec « Marquer comme payé », pas depuis ce
                formulaire.
              </p>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Montant (€)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        onChange={(e) => {
                          const raw = e.target.value;
                          field.onChange(raw === '' ? undefined : parseFloat(raw));
                        }}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="paymentDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de paiement</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !field.value && 'text-muted-foreground',
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value
                              ? format(new Date(field.value), 'dd MMMM yyyy', { locale: fr })
                              : <span>Sélectionner une date</span>}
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
                          className={cn('p-3 pointer-events-auto')}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Méthode de paiement</FormLabel>
                    <Select
                      onValueChange={field.onChange}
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
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="invoiceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Facture associée (optionnel)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Identifiant de la facture"
                        onChange={(e) => field.onChange(e.target.value || undefined)}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Référence</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="N° de chèque, référence de virement…"
                        onChange={(e) => field.onChange(e.target.value || undefined)}
                        value={field.value ?? ''}
                      />
                    </FormControl>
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
                      value={field.value ?? ''}
                      onChange={(e) => field.onChange(e.target.value || undefined)}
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
                onClick={() => navigate(ADMIN_ROUTES.payments)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={isCreating || isUpdating}>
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
