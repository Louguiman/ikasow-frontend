import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useGetServiceRequestsQuery } from '@/store/api/serviceRequestsApi';
import MaintenanceRequestList from '@/components/maintenance/MaintenanceRequestList';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';

const Maintenance = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const limit = 20;

  // Use RTK Query to fetch service requests
  const { data, isLoading, error } = useGetServiceRequestsQuery({
    page,
    limit,
  });

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Maintenance & Interventions
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
              Gérez les demandes de réparation, suivez l'avancement des interventions et assurez le bon entretien de vos biens immobiliers.
            </p>
          </div>
          <Button
            onClick={() => navigate(ADMIN_ROUTES.maintenanceNew)}
            size="lg"
            className="bg-ikasow-blue hover:bg-ikasow-blue/90"
          >
            <Plus className="mr-2 h-5 w-5" /> Nouvelle demande
          </Button>
        </div>

        {error ? (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-xl border border-red-100 dark:border-red-900">
            {(() => {
              if ('status' in error && error.status === 403) {
                return "Vous n'avez pas les permissions nécessaires pour accéder au suivi de maintenance.";
              }
              return "Une erreur est survenue lors du chargement des demandes. Veuillez réessayer ultérieurement.";
            })()}
          </div>
        ) : (
          <div className="space-y-6">
            <MaintenanceRequestList
              requests={data?.data || []}
              isLoading={isLoading}
            />

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between bg-white dark:bg-gray-950 p-4 rounded-xl border shadow-sm">
                <div className="text-sm text-gray-500">
                  Page {data.page} sur {data.totalPages} ({data.total} demandes)
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    Précédent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= data.totalPages}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Maintenance;
