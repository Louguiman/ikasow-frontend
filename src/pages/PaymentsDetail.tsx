import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AlertCircle, ArrowLeft, Check, FileText, Loader2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  useGetPaymentQuery,
  useMarkPaymentAsPaidMutation,
} from '@/store/api/paymentsApi';
import { usePermissions } from '@/hooks/usePermissions';
import { ADMIN_ROUTES } from '@/lib/routes';
import { show403Toast } from '@/lib/errorHandling';

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="flex justify-between gap-4 py-2 border-b last:border-0">
    <span className="text-sm text-gray-600">{label}</span>
    <span className="text-sm font-medium text-right">{value}</span>
  </div>
);

const PaymentsDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { canManagePayments } = usePermissions();
  const { data: payment, isLoading, error } = useGetPaymentQuery(id!, {
    skip: !id,
  });
  const [markAsPaid, { isLoading: isMarking }] = useMarkPaymentAsPaidMutation();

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

  const handleMarkAsPaid = async () => {
    try {
      await markAsPaid(payment.id).unwrap();
      toast.success('Paiement marqué comme payé');
    } catch (err: any) {
      if (err?.status === 403) {
        show403Toast();
        return;
      }
      // The service refuses to settle a cancelled payment with a 400; the
      // server's message is the useful part here.
      toast.error(
        Array.isArray(err?.data?.message)
          ? err.data.message.join(', ')
          : err?.data?.message || 'Une erreur est survenue',
      );
    }
  };

  const formatAmount = (value: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(
      value,
    );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate(ADMIN_ROUTES.payments)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-2xl font-bold tracking-tight">Paiement</h1>
            <Badge variant={payment.status === 'paid' ? 'default' : 'outline'}>
              {PAYMENT_STATUS_LABELS[payment.status]}
            </Badge>
          </div>
          <div className="space-x-2">
            {canManagePayments && payment.status === 'pending' && (
              <Button disabled={isMarking} onClick={handleMarkAsPaid}>
                <Check className="h-4 w-4 mr-2" />
                Marquer comme payé
              </Button>
            )}
            {canManagePayments && (
              <Button
                variant="outline"
                onClick={() => navigate(ADMIN_ROUTES.paymentsEdit(payment.id))}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            )}
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <Row label="Montant" value={formatAmount(payment.amount)} />
            <Row
              label="Date de paiement"
              value={format(new Date(payment.paymentDate), 'dd MMMM yyyy', {
                locale: fr,
              })}
            />
            <Row
              label="Locataire"
              value={
                payment.tenant
                  ? `${payment.tenant.firstName} ${payment.tenant.lastName}`
                  : '—'
              }
            />
            <Row label="Méthode" value={PAYMENT_METHOD_LABELS[payment.paymentMethod]} />
            <Row label="Référence" value={payment.reference || '—'} />
            <Row
              label="Facture"
              value={
                payment.invoice ? (
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    {formatAmount(Number(payment.invoice.total))}
                  </span>
                ) : (
                  '—'
                )
              }
            />
            <Row label="Notes" value={payment.notes || '—'} />
            {/* No "settled at" row: `Payment` has no such column. `mark-paid`
                writes only `status`, so a timestamp would have to be invented. */}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PaymentsDetail;
