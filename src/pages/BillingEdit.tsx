import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import InvoiceForm from "@/components/payment/InvoiceForm";
import { Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { useGetInvoiceByIdQuery } from "@/store/api/invoicesApi";
import { usePermissions } from "@/hooks/usePermissions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { show403Toast } from "@/lib/errorHandling";

const BillingEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { canManageInvoices } = usePermissions();

  // Use RTK Query to fetch invoice
  const {
    data: invoice,
    isLoading,
    error,
  } = useGetInvoiceByIdQuery(id || '', {
    skip: !id,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement de la facture...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !invoice) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          {(() => {
            // Handle 403 errors specifically
            if (error && 'status' in error && error.status === 403) {
              return "Vous n'avez pas les permissions nécessaires pour accéder à cette facture.";
            }
            return "Cette facture n'a pas pu être trouvée ou vous n'êtes pas autorisé à la modifier.";
          })()}
        </div>
      </DashboardLayout>
    );
  }

  // If user doesn't have permission, show access denied message
  if (!canManageInvoices) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">
              Modifier la facture
            </h1>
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
                  Vous n'avez pas les permissions nécessaires pour modifier des factures.
                  Seuls les administrateurs et comptables peuvent effectuer cette action.
                </p>
                <div className="flex gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => navigate(ADMIN_ROUTES.billing)}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour à la liste
                  </Button>
                  <Button
                    onClick={() => navigate(ADMIN_ROUTES.billingDetail(id))}
                  >
                    Voir les détails
                  </Button>
                </div>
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
        <InvoiceForm initialData={invoice} isEditing={true} />
      </div>
    </DashboardLayout>
  );
};

export default BillingEdit;
