
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import MaintenanceRequestForm from '@/components/maintenance/MaintenanceRequestForm';

const MaintenanceNew = () => {
  return (
    <DashboardLayout>
      <div className="p-4">
        <MaintenanceRequestForm />
      </div>
    </DashboardLayout>
  );
};

export default MaintenanceNew;
