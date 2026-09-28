
import React from 'react';
import { useParams } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  useGetServiceRequestByIdQuery
} from '@/store/api/serviceRequestsApi';
import MaintenanceRequestDetail from '@/components/maintenance/MaintenanceRequestDetail';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const MaintenanceDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Fetch a single maintenance request when ID is provided
  const {
    data: request,
    isLoading,
    error,
    refetch
  } = useGetServiceRequestByIdQuery(id || '', {
    skip: !id,
  });

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-ikasow-blue" />
            <p className="text-gray-500 animate-pulse">Chargement des détails...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-6 rounded-xl border border-red-100 dark:border-red-900 text-center">
            <p className="font-semibold mb-2">Demande introuvable</p>
            <p className="text-sm mb-4">
              {('status' in error && error.status === 403)
                ? "Vous n'avez pas l'autorisation de consulter cette demande."
                : "La demande de maintenance demandée n'existe pas ou a été supprimée."}
            </p>
            <Button variant="outline" onClick={() => navigate(ADMIN_ROUTES.maintenance)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Retour à la liste
            </Button>
          </div>
        ) : request ? (
          <MaintenanceRequestDetail
            request={request}
            onRefresh={refetch}
          />
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 italic">Aucune donnée trouvée.</p>
            <Button variant="link" onClick={() => navigate(ADMIN_ROUTES.maintenance)}>
              Retour à la liste
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MaintenanceDetailPage;
