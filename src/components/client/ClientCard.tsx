
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Phone, Mail, MapPin, Calendar } from 'lucide-react';

export interface ClientProps {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: 'locataire' | 'propriétaire' | 'prospect';
  createdAt: string;
  avatarUrl?: string;
}

const ClientCard: React.FC<{ client: ClientProps }> = ({ client }) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'locataire':
        return 'bg-blue-100 text-blue-800';
      case 'propriétaire':
        return 'bg-green-100 text-green-800';
      case 'prospect':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase();
  };

  // Format date to local format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR').format(date);
  };

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar>
              <AvatarImage src={client.avatarUrl} />
              <AvatarFallback>{getInitials(client.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">{client.name}</h3>
              <Badge className={getTypeColor(client.type)}>{client.type}</Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="flex items-center text-sm">
          <Mail className="h-4 w-4 mr-2 text-gray-500" />
          <a href={`mailto:${client.email}`} className="text-immomali-blue hover:underline">
            {client.email}
          </a>
        </div>
        
        <div className="flex items-center text-sm">
          <Phone className="h-4 w-4 mr-2 text-gray-500" />
          <a href={`tel:${client.phone}`} className="hover:underline">
            {client.phone}
          </a>
        </div>
        
        {client.address && (
          <div className="flex items-center text-sm">
            <MapPin className="h-4 w-4 mr-2 text-gray-500" />
            <span>{client.address}</span>
          </div>
        )}
        
        <div className="flex items-center text-sm">
          <Calendar className="h-4 w-4 mr-2 text-gray-500" />
          <span className="text-gray-500">Client depuis {formatDate(client.createdAt)}</span>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between">
        <Button variant="outline" size="sm">Voir détails</Button>
        <Button size="sm">Contacter</Button>
      </CardFooter>
    </Card>
  );
};

export default ClientCard;
