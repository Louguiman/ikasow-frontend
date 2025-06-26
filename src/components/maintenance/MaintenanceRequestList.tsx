
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  MaintenanceRequestProps, 
  getMaintenanceStatusOptions,
  getMaintenancePriorityOptions 
} from '@/lib/api/maintenance';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Plus, Filter } from 'lucide-react';

interface MaintenanceRequestListProps {
  requests: MaintenanceRequestProps[];
  isLoading: boolean;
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

  const statusOptions = getMaintenanceStatusOptions();
  const priorityOptions = getMaintenancePriorityOptions();

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold">Demandes de maintenance</h2>
            <p className="text-gray-500">{requests.length} demandes au total</p>
          </div>
          <Button onClick={() => navigate('/maintenance/new')}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle demande
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 mb-6 items-end">
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                {priorityOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(statusFilter !== 'all' || priorityFilter !== 'all') && (
            <Button 
              variant="outline" 
              onClick={() => {
                setStatusFilter('all');
                setPriorityFilter('all');
              }}
              className="h-10"
            >
              Effacer les filtres
            </Button>
          )}
        </div>

        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Propriété</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="hidden md:table-cell">Locataire</TableHead>
                <TableHead>Priorité</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4">
                    Aucune demande de maintenance trouvée
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((request) => (
                  <TableRow 
                    key={request.id}
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => navigate(`/maintenance/${request.id}`)}
                  >
                    <TableCell className="font-medium">{request.title}</TableCell>
                    <TableCell>
                      {request.property?.title || 'N/A'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDistanceToNow(new Date(request.created_at), {
                        addSuffix: true,
                        locale: fr
                      })}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {request.tenant ? `${request.tenant.first_name} ${request.tenant.last_name}` : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(request.priority)}>
                        {request.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/maintenance/edit/${request.id}`);
                        }}
                      >
                        Modifier
                      </Button>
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
