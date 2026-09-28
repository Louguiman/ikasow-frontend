
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ServiceRequest,
  ServiceRequestStatus,
  ServiceRequestPriority,
  useUpdateServiceRequestMutation,
  useDeleteServiceRequestMutation
} from '@/store/api/serviceRequestsApi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ArrowLeft, Pencil, Trash2, Building, Calendar, CheckCircle, User, Loader2 } from 'lucide-react';

interface MaintenanceRequestDetailProps {
  request: ServiceRequest;
  isLoading?: boolean;
  onRefresh?: () => void;
}

const getStatusColor = (status: ServiceRequestStatus): string => {
  switch (status) {
    case ServiceRequestStatus.PENDING:
      return 'bg-amber-100 text-amber-800';
    case ServiceRequestStatus.IN_PROGRESS:
      return 'bg-blue-100 text-blue-800';
    case ServiceRequestStatus.COMPLETED:
      return 'bg-green-100 text-green-800';
    case ServiceRequestStatus.CANCELLED:
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusLabel = (status: ServiceRequestStatus): string => {
  switch (status) {
    case ServiceRequestStatus.PENDING:
      return 'En attente';
    case ServiceRequestStatus.IN_PROGRESS:
      return 'En cours';
    case ServiceRequestStatus.COMPLETED:
      return 'Terminé';
    case ServiceRequestStatus.CANCELLED:
      return 'Annulé';
    default:
      return status;
  }
};

const getPriorityColor = (priority: ServiceRequestPriority): string => {
  switch (priority) {
    case ServiceRequestPriority.LOW:
      return 'bg-gray-100 text-gray-800';
    case ServiceRequestPriority.MEDIUM:
      return 'bg-blue-100 text-blue-800';
    case ServiceRequestPriority.HIGH:
      return 'bg-orange-100 text-orange-800';
    case ServiceRequestPriority.URGENT:
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getPriorityLabel = (priority: ServiceRequestPriority): string => {
  switch (priority) {
    case ServiceRequestPriority.LOW:
      return 'Basse';
    case ServiceRequestPriority.MEDIUM:
      return 'Moyenne';
    case ServiceRequestPriority.HIGH:
      return 'Haute';
    case ServiceRequestPriority.URGENT:
      return 'Urgente';
    default:
      return priority;
  }
};

const MaintenanceRequestDetail: React.FC<MaintenanceRequestDetailProps> = ({
  request,
  isLoading = false,
  onRefresh
}) => {
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [updateRequest, { isLoading: isUpdating }] = useUpdateServiceRequestMutation();
  const [deleteRequest, { isLoading: isDeleting }] = useDeleteServiceRequestMutation();

  const handleDelete = async () => {
    try {
      await deleteRequest(request.id).unwrap();
      navigate(ADMIN_ROUTES.maintenance);
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleUpdateStatus = async (status: ServiceRequestStatus) => {
    try {
      await updateRequest({ id: request.id, data: { status } }).unwrap();
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Update error:', error);
    }
  };

  const formattedDate = format(new Date(request.createdAt), 'PPP', { locale: fr });

  return (
    <>
      <Card className="mb-6">
        <CardHeader className="pb-3 border-b">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="mr-2"
                onClick={() => navigate(ADMIN_ROUTES.maintenance)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <CardTitle className="text-xl font-bold">{request.title}</CardTitle>
            </div>
            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              {request.status !== ServiceRequestStatus.IN_PROGRESS && request.status !== ServiceRequestStatus.COMPLETED && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus(ServiceRequestStatus.IN_PROGRESS)}
                  disabled={isUpdating}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Traiter
                </Button>
              )}
              {request.status !== ServiceRequestStatus.COMPLETED && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus(ServiceRequestStatus.COMPLETED)}
                  disabled={isUpdating}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Terminer
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ADMIN_ROUTES.maintenanceEdit(request.id))}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Modifier
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <div className="flex flex-wrap gap-2 mb-6">
                <Badge className={getStatusColor(request.status)}>
                  {getStatusLabel(request.status)}
                </Badge>
                <Badge className={getPriorityColor(request.priority)}>
                  {getPriorityLabel(request.priority)}
                </Badge>
                <Badge variant="outline">
                  <Calendar className="h-3 w-3 mr-1" />
                  Créé le {formattedDate}
                </Badge>
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-100 dark:border-gray-800">
                  <p className="whitespace-pre-wrap text-gray-800 dark:text-gray-200">{request.description}</p>
                </div>
              </div>

              {request.completedAt && (
                <div className="flex items-center text-green-600 font-medium">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Finalisé le {format(new Date(request.completedAt), 'PPP', { locale: fr })}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-950 p-4 rounded-xl border shadow-sm">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Détails de l'unité</h3>

                <div className="space-y-4">
                  <div className="flex items-start">
                    <Building className="h-5 w-5 mr-3 text-ikasow-blue mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Propriété</p>
                      {request.property ? (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {request.property.title}<br />
                          {request.property.address}, {request.property.city}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-400 italic">Information indisponible</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start">
                    <User className="h-5 w-5 mr-3 text-ikasow-blue mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Locataire</p>
                      {request.tenant ? (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {request.tenant.firstName} {request.tenant.lastName}<br />
                          {request.tenant.email}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-400 italic">Non assigné</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900 text-blue-700 dark:text-blue-300">
                <h4 className="text-xs font-bold uppercase mb-2">Note interne</h4>
                <p className="text-xs italic">
                  Toute intervention sur site doit faire l'objet d'un rapport photo avant/après.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette demande ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Toutes les données liées à cette demande de maintenance seront définitivement supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmer la suppression"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MaintenanceRequestDetail;
