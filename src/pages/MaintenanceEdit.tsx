
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import MaintenanceRequestForm from '@/components/maintenance/MaintenanceRequestForm';
import { useGetServiceRequestByIdQuery } from '@/store/api/serviceRequestsApi';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MaintenanceEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Use RTK Query to fetch service request
  const { data: request, isLoading, error } = useGetServiceRequestByIdQuery(id || '', {
    skip: !id,
  });

  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-ikasow-blue" />
            <p className="text-gray-500">Récupération des données...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-100 text-center">
            <p className="font-semibold mb-2">Erreur lors de la récupération</p>
            <p className="text-sm mb-4">Impossible de modifier cette demande car elle n'a pas pu être chargée.</p>
            <Button variant="outline" onClick={() => navigate(ADMIN_ROUTES.maintenance)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Retour
            </Button>
          </div>
        ) : request ? (
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" onClick={() => navigate(ADMIN_ROUTES.maintenanceDetail(id))}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Annuler et voir la demande
              </Button>
            </div>
            <MaintenanceRequestForm
              initialData={request}
              isEditing={true}
            />
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            Demande non trouvée.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MaintenanceEdit;
