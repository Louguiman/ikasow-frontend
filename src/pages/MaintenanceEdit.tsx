
import React from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import MaintenanceRequestForm from '@/components/maintenance/MaintenanceRequestForm';
import { useQuery } from '@tanstack/react-query';
import { fetchMaintenanceRequestById } from '@/lib/api/maintenance';

const MaintenanceEdit = () => {
  const { id } = useParams();

  const { data: request, isLoading } = useQuery({
    queryKey: ['maintenanceRequest', id],
    queryFn: () => fetchMaintenanceRequestById(id as string),
    enabled: !!id
  });

  return (
    <DashboardLayout>
      <div className="p-4">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            Chargement...
          </div>
        ) : request ? (
          <MaintenanceRequestForm 
            initialData={request} 
            isEditing={true} 
          />
        ) : (
          <div className="flex justify-center items-center h-64">
            Demande de maintenance non trouvée
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MaintenanceEdit;
