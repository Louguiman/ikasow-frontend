
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  ServiceRequest,
  ServiceRequestStatus,
  ServiceRequestPriority
} from '@/store/api/serviceRequestsApi';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Plus, Search, Loader2 } from 'lucide-react';

interface MaintenanceRequestListProps {
  requests: ServiceRequest[];
  isLoading: boolean;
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

const MaintenanceRequestList: React.FC<MaintenanceRequestListProps> = ({
  requests,
  isLoading
}) => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const filteredRequests = requests.filter((request) => {
    let matchesStatus = true;
    let matchesPriority = true;

    if (statusFilter !== 'all') {
      matchesStatus = request.status === statusFilter;
    }

    if (priorityFilter !== 'all') {
      matchesPriority = request.priority === priorityFilter;
    }

    return matchesStatus && matchesPriority;
  });

  return (
    <Card className="shadow-sm border-gray-100 dark:border-gray-800">
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Demandes de maintenance</h2>
            <p className="text-sm text-gray-500">{requests.length} demandes au total</p>
          </div>
          <Button onClick={() => navigate(ADMIN_ROUTES.maintenanceNew)} className="bg-ikasow-blue hover:bg-ikasow-blue/90">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle demande
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 mb-6 items-end">
          <div className="w-full sm:w-auto">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Statut
            </label>
            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value={ServiceRequestStatus.PENDING}>En attente</SelectItem>
                <SelectItem value={ServiceRequestStatus.IN_PROGRESS}>En cours</SelectItem>
                <SelectItem value={ServiceRequestStatus.COMPLETED}>Terminé</SelectItem>
                <SelectItem value={ServiceRequestStatus.CANCELLED}>Annulé</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-auto">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Priorité
            </label>
            <Select
              value={priorityFilter}
              onValueChange={setPriorityFilter}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Toutes les priorités" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les priorités</SelectItem>
                <SelectItem value={ServiceRequestPriority.LOW}>Basse</SelectItem>
                <SelectItem value={ServiceRequestPriority.MEDIUM}>Moyenne</SelectItem>
                <SelectItem value={ServiceRequestPriority.HIGH}>Haute</SelectItem>
                <SelectItem value={ServiceRequestPriority.URGENT}>Urgente</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {(statusFilter !== 'all' || priorityFilter !== 'all') && (
            <Button
              variant="ghost"
              onClick={() => {
                setStatusFilter('all');
                setPriorityFilter('all');
              }}
              className="text-gray-500 underline text-sm h-10 px-2"
            >
              Effacer les filtres
            </Button>
          )}
        </div>

        <div className="border rounded-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50 dark:bg-gray-900/50">
              <TableRow>
                <TableHead className="font-semibold">Sujet</TableHead>
                <TableHead className="font-semibold">Propriété</TableHead>
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="hidden md:table-cell font-semibold">Locataire</TableHead>
                <TableHead className="font-semibold">Priorité</TableHead>
                <TableHead className="font-semibold">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-ikasow-blue mb-2" />
                    <span className="text-gray-500">Chargement...</span>
                  </TableCell>
                </TableRow>
              ) : filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-gray-500 italic">
                    Aucune demande de maintenance trouvée
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((request) => (
                  <TableRow
                    key={request.id}
                    className="cursor-pointer hover:bg-ikasow-blue/5 transition-colors"
                    onClick={() => navigate(ADMIN_ROUTES.maintenanceDetail(request.id))}
                  >
                    <TableCell className="font-medium text-gray-900 dark:text-gray-100">
                      {request.title}
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-400">
                      {request.property?.title || 'N/A'}
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {formatDistanceToNow(new Date(request.createdAt), {
                        addSuffix: true,
                        locale: fr
                      })}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-gray-600 dark:text-gray-400">
                      {request.tenant ? `${request.tenant.firstName} ${request.tenant.lastName}` : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getPriorityColor(request.priority)} border-none`}>
                        {getPriorityLabel(request.priority)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(request.status)} border-none`}>
                        {getStatusLabel(request.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default MaintenanceRequestList;
