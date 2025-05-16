
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PropertyForm from '@/components/property/PropertyForm';

const PropertyNew: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PropertyForm />
      </div>
    </DashboardLayout>
  );
};

export default PropertyNew;
