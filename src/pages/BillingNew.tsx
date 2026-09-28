
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import InvoiceForm from '@/components/payment/InvoiceForm';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';

const BillingNew: React.FC = () => {
  const navigate = useNavigate();
  const { canManageInvoices } = usePermissions();

  // If user doesn't have permission, show access denied message
  if (!canManageInvoices) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Nouvelle facture</h1>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  Accès refusé
                </h3>
                <p className="mt-2 text-sm text-gray-500 max-w-md">
                  Vous n'avez pas les permissions nécessaires pour créer des factures.
                  Seuls les administrateurs et comptables peuvent effectuer cette action.
                </p>
                <Button
                  className="mt-6"
                  onClick={() => navigate(ADMIN_ROUTES.billing)}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Retour à la liste
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <InvoiceForm />
      </div>
    </DashboardLayout>
  );
};

export default BillingNew;
