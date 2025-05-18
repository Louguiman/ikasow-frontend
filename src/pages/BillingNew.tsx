
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PaymentForm from '@/components/payment/PaymentForm';

const BillingNew: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Nouveau paiement</h1>
        </div>
        <PaymentForm />
      </div>
    </DashboardLayout>
  );
};

export default BillingNew;
