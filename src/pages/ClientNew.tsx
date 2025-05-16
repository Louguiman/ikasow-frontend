
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TenantForm from '@/components/client/TenantForm';

const ClientNew: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <TenantForm />
      </div>
    </DashboardLayout>
  );
};

export default ClientNew;
