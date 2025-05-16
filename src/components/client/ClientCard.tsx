
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, ExternalLink } from 'lucide-react';

export interface ClientProps {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  address?: string;
  status: string;
  type?: string; // For backward compatibility
  createdAt?: string; // For backward compatibility
  created_at?: string;
}

const ClientCard: React.FC<{ client: ClientProps }> = ({ client }) => {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Actif':
        return 'bg-green-100 text-green-800';
      case 'Prospect':
        return 'bg-blue-100 text-blue-800';
      case 'Ancien':
        return 'bg-gray-100 text-gray-800';
      case 'En attente':
        return 'bg-amber-100 text-amber-800';
      // Support for previous status names (backward compatibility)
      case 'locataire':
        return 'bg-green-100 text-green-800';
      case 'propriétaire':
        return 'bg-purple-100 text-purple-800';
      case 'prospect':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  };

  const handleClick = () => {
    navigate(`/clients/${client.id}`);
  };

  const name = `${client.first_name} ${client.last_name}`;
  const status = client.status || client.type || 'N/A';
  const createdDate = client.created_at || client.createdAt;

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-md cursor-pointer" onClick={handleClick}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex flex-col">
            <h3 className="font-medium text-lg">{name}</h3>
            <Badge className={`mt-1 ${getStatusColor(status)}`}>{status}</Badge>
          </div>
          <Button variant="ghost" size="icon" onClick={(e) => {
            e.stopPropagation();
            navigate(`/clients/${client.id}`);
          }}>
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <Mail className="h-4 w-4 mr-2 text-gray-500" />
            <span className="text-gray-700">{client.email}</span>
          </div>
          
          {client.phone && (
            <div className="flex items-center">
              <Phone className="h-4 w-4 mr-2 text-gray-500" />
              <span className="text-gray-700">{client.phone}</span>
            </div>
          )}
          
          {client.address && (
            <div className="flex items-start">
              <MapPin className="h-4 w-4 mr-2 text-gray-500 mt-0.5" />
              <span className="text-gray-700 line-clamp-1">{client.address}</span>
            </div>
          )}
          
          {createdDate && (
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-gray-500" />
              <span className="text-gray-700">Créé le {formatDate(createdDate)}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ClientCard;
