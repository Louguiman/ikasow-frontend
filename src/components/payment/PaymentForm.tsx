
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

interface PaymentFormProps {
  initialData?: PaymentCreateInput & { id?: string };
  isEditing?: boolean;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ 
  initialData, 
  isEditing = false 
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PaymentCreateInput>({
    lease_id: '',
    amount: 0,
    payment_date: format(new Date(), 'yyyy-MM-dd'),
    payment_method: 'Virement bancaire',
    status: 'Payé',
    notes: ''
  });

  // Fetch leases for the dropdown
  const { data: leases } = useQuery({
    queryKey: ['leases'],
    queryFn: () => fetchLeases({ status: 'Actif' })
  });

  // Initialize form data from props if available
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...formData,
        ...initialData
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Handle numeric values
    if (name === 'amount') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      setFormData(prev => ({ 
        ...prev, 
        payment_date: format(date, 'yyyy-MM-dd')
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditing && initialData?.id) {
        // Update existing payment
        const result = await updatePayment(initialData.id, formData);
        if (result) {
          navigate(`/billing/${initialData.id}`);
        }
      } else {
        // Create new payment
        const result = await createPayment(formData);
        if (result) {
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

  // Parse date for the calendar
  const date = formData.payment_date ? new Date(formData.payment_date) : new Date();

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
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
            <div className="space-y-2">
              <Label htmlFor="lease_id">Contrat de location</Label>
              <Select
                value={formData.lease_id}
                onValueChange={(value) => handleSelectChange('lease_id', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un contrat" />
                </SelectTrigger>
                <SelectContent>
                  {leases?.map((lease) => (
                    <SelectItem key={lease.id} value={lease.id}>
                      {lease.property?.title || 'N/A'} - {lease.tenant?.first_name} {lease.tenant?.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Montant (€)</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_date">Date de paiement</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(date, "dd MMMM yyyy", { locale: fr })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateChange}
                    initialFocus
                    locale={fr}
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_method">Méthode de paiement</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => handleSelectChange('payment_method', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez une méthode" />
                </SelectTrigger>
                <SelectContent>
                  {methodOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleSelectChange('status', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Statut du paiement" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes || ''}
              onChange={handleChange}
              placeholder="Informations complémentaires concernant ce paiement..."
              rows={3}
            />
          </div>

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
      </CardContent>
    </Card>
  );
};

export default PaymentForm;
