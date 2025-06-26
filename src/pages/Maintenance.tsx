import React from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import { fetchMaintenanceRequests } from '@/lib/api/maintenance';
import MaintenanceRequestList from '@/components/maintenance/MaintenanceRequestList';
import { Button } from '@/components/ui/button';

const Maintenance = () => {
  const { data: requests, isLoading } = useQuery({
    queryKey: ['maintenanceRequests'],
    queryFn: fetchMaintenanceRequests,
  });

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              Suivi de Maintenance
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Planifiez et suivez les interventions, attribuez des tâches, et gardez vos biens en parfait état.
            </p>
          </div>
          <Link to="/maintenance/new">
            <Button variant="default" size="lg">
              + Nouvelle demande
            </Button>
          </Link>
        </div>
        <div>
          <MaintenanceRequestList
            requests={requests || []}
            isLoading={isLoading}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Maintenance;
