import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PaymentForm from '@/components/payment/PaymentForm';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';

const PaymentsNew: React.FC = () => {
  const navigate = useNavigate();
  const { canManagePayments } = usePermissions();

  if (!canManagePayments) {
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
              <p>Vous n'avez pas la permission d'enregistrer un paiement.</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PaymentForm />
    </DashboardLayout>
  );
};

export default PaymentsNew;
