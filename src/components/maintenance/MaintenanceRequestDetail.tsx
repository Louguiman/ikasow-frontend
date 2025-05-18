
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  MaintenanceRequestProps,
  MaintenanceTaskProps,
  deleteMaintenanceRequest,
  updateMaintenanceRequest
} from '@/lib/api/maintenance';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ArrowLeft, Pencil, Trash2, Building, Calendar, CheckCircle } from 'lucide-react';
import MaintenanceTaskList from './MaintenanceTaskList';

interface MaintenanceRequestDetailProps {
  request: MaintenanceRequestProps;
  tasks: MaintenanceTaskProps[];
  isLoading: boolean;
  onRefresh: () => void;
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'Nouveau':
      return 'bg-blue-100 text-blue-800';
    case 'En cours':
      return 'bg-yellow-100 text-yellow-800';
    case 'En attente':
      return 'bg-purple-100 text-purple-800';
    case 'Terminé':
      return 'bg-green-100 text-green-800';
    case 'Annulé':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'Basse':
      return 'bg-green-100 text-green-800';
    case 'Moyenne':
      return 'bg-blue-100 text-blue-800';
    case 'Haute':
      return 'bg-orange-100 text-orange-800';
    case 'Urgente':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const MaintenanceRequestDetail: React.FC<MaintenanceRequestDetailProps> = ({
  request,
  tasks,
  isLoading,
  onRefresh
}) => {
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [changing, setChanging] = useState(false);

  const handleDelete = async () => {
    setChanging(true);
    const success = await deleteMaintenanceRequest(request.id);
    setChanging(false);
    if (success) {
      navigate('/maintenance');
    }
  };

  const handleMarkInProgress = async () => {
    setChanging(true);
    await updateMaintenanceRequest(request.id, { status: 'En cours' });
    setChanging(false);
    onRefresh();
  };

  const handleMarkComplete = async () => {
    setChanging(true);
    await updateMaintenanceRequest(request.id, { status: 'Terminé' });
    setChanging(false);
    onRefresh();
  };

  const formattedDate = format(new Date(request.created_at), 'PPP', { locale: fr });

  return (
    <>
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                size="sm" 
                className="mr-2"
                onClick={() => navigate('/maintenance')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <CardTitle>{request.title}</CardTitle>
            </div>
            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              {request.status !== 'En cours' && request.status !== 'Terminé' && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleMarkInProgress}
                  disabled={changing}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Marquer en cours
                </Button>
              )}
              {request.status !== 'Terminé' && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleMarkComplete}
                  disabled={changing}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Marquer terminé
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate(`/maintenance/edit/${request.id}`)}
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
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={getStatusColor(request.status)}>
                  {request.status}
                </Badge>
                <Badge className={getPriorityColor(request.priority)}>
                  Priorité: {request.priority}
                </Badge>
                <Badge variant="outline">
                  <Calendar className="h-3 w-3 mr-1" />
                  {formattedDate}
                </Badge>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Propriété</h3>
                  <p className="mt-1 flex items-center">
                    <Building className="h-4 w-4 mr-2 text-gray-500" />
                    {request.property ? (
                      <span>{request.property.title} - {request.property.address}, {request.property.city}</span>
                    ) : (
                      <span className="text-gray-500">Non spécifiée</span>
                    )}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Locataire</h3>
                  <p className="mt-1">
                    {request.tenant ? (
                      <span>{request.tenant.first_name} {request.tenant.last_name} - {request.tenant.email}</span>
                    ) : (
                      <span className="text-gray-500">Non spécifié</span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="whitespace-pre-wrap">{request.description}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <h2 className="text-xl font-semibold mb-4">Tâches liées à cette demande</h2>
      <MaintenanceTaskList 
        requestId={request.id} 
        tasks={tasks} 
        isLoading={isLoading}
        onTaskChange={onRefresh}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action ne peut pas être annulée. Cette demande de maintenance sera
              définitivement supprimée de notre système.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
              disabled={changing}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MaintenanceRequestDetail;
