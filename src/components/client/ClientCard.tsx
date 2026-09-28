
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import type { Client } from '@/store/api/clientsApi';
import { User, Mail, Phone, MapPin, Calendar, ExternalLink } from 'lucide-react';

/**
 * The API shape, unchanged.
 *
 * This used to be a snake_case Supabase row with `type`/`created_at` kept "for
 * backward compatibility", and `Clients.tsx` reshaped every response into it.
 * That transform dropped fields and invented an `address` the Client entity
 * does not have, so the cards rendered blanks.
 */
export type ClientProps = Client;

const ClientCard: React.FC<{ client: ClientProps }> = ({ client }) => {
  const navigate = useNavigate();

  // The API returns the ClientStatus enum (lowercase). The French labels and the
  // old 'locataire'/'propriétaire' spellings are kept as fallbacks so a card
  // rendered from cached pre-migration data still gets a sensible colour.
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'Actif':
      case 'locataire':
        return 'bg-green-100 text-green-800';
      case 'prospect':
      case 'Prospect':
        return 'bg-blue-100 text-blue-800';
      case 'former':
      case 'Ancien':
        return 'bg-gray-100 text-gray-800';
      case 'pending':
      case 'En attente':
        return 'bg-amber-100 text-amber-800';
      case 'propriétaire':
        return 'bg-purple-100 text-purple-800';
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
    navigate(ADMIN_ROUTES.clientDetail(client.id));
  };

  const name = `${client.firstName} ${client.lastName}`;
  const status = client.status;
  const createdDate = client.createdAt;
  // The Client entity has no address column; the locations it is looking for
  // are the closest thing to one.
  const locations = (client.preferredLocation || []).join(', ');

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
            navigate(ADMIN_ROUTES.clientDetail(client.id));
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
          
          {locations && (
            <div className="flex items-start">
              <MapPin className="h-4 w-4 mr-2 text-gray-500 mt-0.5" />
              <span className="text-gray-700 line-clamp-1">{locations}</span>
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
