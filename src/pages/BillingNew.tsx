
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PaymentForm from '@/components/payment/PaymentForm';

const BillingNew: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PaymentForm />
      </div>
    </DashboardLayout>
  );
};

export default BillingNew;
