import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Check, Loader2, Plus, Search, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PaymentStatus,
  useGetPaymentsQuery,
  useGetPaymentSummaryQuery,
  useMarkPaymentAsPaidMutation,
} from '@/store/api/paymentsApi';
import { useDebounce } from '@/hooks/useDebounce';
import { ADMIN_ROUTES } from '@/lib/routes';
import { show403Toast } from '@/lib/errorHandling';

const ALL = 'all';

/**
 * The list was unreachable: the `payments` table had no route, and the sidebar's
 * single "Facturation" entry points at `/admin/billing`, which lists invoices.
 */
const Payments: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PaymentStatus | typeof ALL>(ALL);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  // The filters are the query's argument, so the query re-runs when they change.
  // No refetch effect: that is what issued a duplicate request per change.
  const {
    data,
    isLoading,
    error,
  } = useGetPaymentsQuery({
    page,
    limit: 20,
    ...(status === ALL ? {} : { status }),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  // Totals come from the server rather than from this page of rows, which is
  // paginated and would under-report.
  const { data: summary } = useGetPaymentSummaryQuery(
    debouncedSearch ? { search: debouncedSearch } : undefined,
  );

  const [markAsPaid, { isLoading: isMarking }] = useMarkPaymentAsPaidMutation();

  const payments = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;

  const handleStatusChange = (value: string) => {
    setStatus(value as PaymentStatus | typeof ALL);
    setPage(1);
  };

  const handleMarkAsPaid = async (id: string) => {
    try {
      await markAsPaid(id).unwrap();
      toast.success('Paiement marqué comme payé');
    } catch (err: any) {
      if (err?.status === 403) {
        show403Toast();
        return;
      }
      const message = Array.isArray(err?.data?.message)
        ? err.data.message.join(', ')
        : err?.data?.message || 'Une erreur est survenue';
      toast.error(message);
    }
  };

  const statusVariant = (value: PaymentStatus) => {
    if (value === 'paid') return 'default';
    if (value === 'cancelled') return 'secondary';
    return 'outline';
  };

  const formatAmount = (value: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(
      value,
    );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Paiements</h1>
            <p className="text-gray-600 mt-1">
              Les paiements enregistrés pour les locataires de votre agence
            </p>
          </div>
          <Button onClick={() => navigate(ADMIN_ROUTES.paymentsNew)}>
            <Plus className="h-4 w-4 mr-2" />
            Enregistrer un paiement
          </Button>
        </div>

        {summary && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(['paid', 'pending', 'cancelled'] as PaymentStatus[]).map((key) => (
              <Card key={key}>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-600">{PAYMENT_STATUS_LABELS[key]}</p>
                  <p className="text-2xl font-bold mt-1">
                    {formatAmount(Number(summary[key]))}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Référence ou note…"
              className="pl-9"
            />
          </div>
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tous les statuts</SelectItem>
              {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {PAYMENT_STATUS_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-4 rounded-md">
            Une erreur est survenue lors du chargement des paiements.
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Wallet className="h-10 w-10 mx-auto mb-3 text-gray-300" />
            <p>Aucun paiement enregistré</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Locataire</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Méthode</TableHead>
                  <TableHead>Référence</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="whitespace-nowrap">
                      {format(new Date(payment.paymentDate), 'dd MMM yyyy', {
                        locale: fr,
                      })}
                    </TableCell>
                    <TableCell>
                      {payment.tenant
                        ? `${payment.tenant.firstName} ${payment.tenant.lastName}`
                        : '—'}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatAmount(payment.amount)}
                    </TableCell>
                    <TableCell>
                      {PAYMENT_METHOD_LABELS[payment.paymentMethod]}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {payment.reference || '—'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(payment.status)}>
                        {PAYMENT_STATUS_LABELS[payment.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          navigate(ADMIN_ROUTES.paymentsDetail(payment.id))
                        }
                      >
                        Détails
                      </Button>
                      {payment.status === 'pending' && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isMarking}
                          onClick={() => handleMarkAsPaid(payment.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Marquer payé
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {data && data.total > 0 && (
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              Page {data.page} sur {totalPages} ({data.total} paiement(s))
            </span>
            <div className="space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Payments;
