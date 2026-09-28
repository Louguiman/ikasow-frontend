import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, Calendar, Building } from 'lucide-react';

export interface LeadProps {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  property: {
    id: string;
    title: string;
  };
  createdAt: string;
  isConverted: boolean;
}

interface LeadCardProps {
  lead: LeadProps;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead }) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <Card
      className="hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => navigate(ADMIN_ROUTES.leadDetail(lead.id))}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {lead.firstName} {lead.lastName}
            </h3>
            {lead.isConverted && (
              <Badge variant="secondary" className="mt-1">
                Converti en client
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Building className="h-4 w-4 mr-2 text-gray-400" />
            <span className="truncate">{lead.property.title}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Mail className="h-4 w-4 mr-2 text-gray-400" />
            <span className="truncate">{lead.email}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Phone className="h-4 w-4 mr-2 text-gray-400" />
            <span>{lead.phone}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            <span>{formatDate(lead.createdAt)}</span>
          </div>
        </div>

        <div className="border-t pt-3">
          <p className="text-sm text-gray-600 line-clamp-2">{lead.message}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LeadCard;
