import React from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PaymentForm from "@/components/payment/PaymentForm";
import { fetchPaymentById } from "@/lib/api/payments";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const BillingEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const {
    data: payment,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["payment", id],
    queryFn: () => (id ? fetchPaymentById(id) : null),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement du paiement...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !payment) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce paiement n'a pas pu être trouvé ou vous n'êtes pas autorisé à le
          modifier.
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Modifier le paiement
          </h1>
        </div>
        <PaymentForm initialData={payment} isEditing={true} />
      </div>
    </DashboardLayout>
  );
};

export default BillingEdit;
