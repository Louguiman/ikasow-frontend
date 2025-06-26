
import React from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import { 
  fetchMaintenanceRequests,
  fetchMaintenanceRequestById,
  fetchMaintenanceTasks
} from '@/lib/api/maintenance';
import MaintenanceRequestList from '@/components/maintenance/MaintenanceRequestList';
import MaintenanceRequestDetail from '@/components/maintenance/MaintenanceRequestDetail';

const MaintenanceDetailPage = () => {
  const { id } = useParams();
  
  // Fetch maintenance requests for the list
  const { 
    data: requests,
    isLoading: isRequestsLoading,
    refetch: refetchRequests
  } = useQuery({
    queryKey: ['maintenanceRequests'],
    queryFn: () => fetchMaintenanceRequests(),
    enabled: !id
  });

  // Fetch a single maintenance request when ID is provided
  const { 
    data: request,
    isLoading: isRequestLoading,
    refetch: refetchRequest
  } = useQuery({
    queryKey: ['maintenanceRequest', id],
    queryFn: () => fetchMaintenanceRequestById(id as string),
    enabled: !!id
  });

  // Fetch tasks for a specific request
  const { 
    data: tasks,
    isLoading: isTasksLoading,
    refetch: refetchTasks
  } = useQuery({
    queryKey: ['maintenanceTasks', id],
    queryFn: () => fetchMaintenanceTasks(id as string),
    enabled: !!id
  });

  const handleRefresh = () => {
    if (id) {
      refetchRequest();
      refetchTasks();
    } else {
      refetchRequests();
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4">
        {id ? (
          request ? (
            <MaintenanceRequestDetail 
              request={request} 
              tasks={tasks || []} 
              isLoading={isTasksLoading}
              onRefresh={handleRefresh}
            />
          ) : (
            <div className="flex justify-center items-center h-64">
              {isRequestLoading ? "Chargement..." : "Demande de maintenance non trouvée"}
            </div>
          )
        ) : (
          <MaintenanceRequestList 
            requests={requests || []} 
            isLoading={isRequestsLoading} 
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default MaintenanceDetailPage;
