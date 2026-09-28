import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';


import { AlertCircle, ArrowLeft, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PaymentForm from '@/components/payment/PaymentForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  useGetPaymentQuery,
  useDeletePaymentMutation,
} from '@/store/api/paymentsApi';
import { usePermissions } from '@/hooks/usePermissions';
import { ADMIN_ROUTES } from '@/lib/routes';
import { show403Toast } from '@/lib/errorHandling';

const PaymentsEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const { canManagePayments } = usePermissions();
  const { data: payment, isLoading, error } = useGetPaymentQuery(id!, {
    skip: !id,
  });
  const [deletePayment] = useDeletePaymentMutation();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !payment) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Button variant="ghost" onClick={() => navigate(ADMIN_ROUTES.payments)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <Card>
            <CardContent className="flex items-center gap-3 p-6 text-red-700">
              <AlertCircle className="h-5 w-5" />
              <p>Paiement introuvable ou inaccessible.</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const handleDelete = async () => {
    if (!window.confirm('Supprimer ce paiement ?')) return;
    setDeleting(true);
    try {
      await deletePayment(payment.id).unwrap();
      toast.success('Paiement supprimé');
      navigate(ADMIN_ROUTES.payments);
    } catch (err: any) {
      if (err?.status === 403) {
        show403Toast();
      } else {
        toast.error('Une erreur est survenue');
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate(ADMIN_ROUTES.payments)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <Badge variant={payment.status === 'paid' ? 'default' : 'outline'}>
              {payment.status}
            </Badge>
          </div>
          {canManagePayments && (
            <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          )}
        </div>
        <PaymentForm initialData={payment} isEditing />
      </div>
    </DashboardLayout>
  );
};

export default PaymentsEdit;
