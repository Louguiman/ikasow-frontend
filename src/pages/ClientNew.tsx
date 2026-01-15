import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ClientForm from '@/components/client/ClientForm';

const ClientNew: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <ClientForm />
      </div>
    </DashboardLayout>
  );
};

export default ClientNew;
