import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Building,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';

interface LeadDetailProps {
  lead: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    message: string;
    property: {
      id: string;
      title: string;
      address?: string;
      city?: string;
      price?: number;
    };
    createdAt: string;
    isConverted: boolean;
    convertedToClientId?: string;
  };
  onConvertToClient: () => void;
  isConverting: boolean;
}

const LeadDetail: React.FC<LeadDetailProps> = ({
  lead,
  onConvertToClient,
  isConverting,
}) => {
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

  const formatPrice = (price?: number) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="md:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Informations du contact</CardTitle>
            {lead.isConverted && (
              <Badge variant="secondary">Converti en client</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center">
            <User className="h-4 w-4 mr-2 text-gray-500" />
            <span className="text-gray-700">
              {lead.firstName} {lead.lastName}
            </span>
          </div>
          <div className="flex items-center">
            <Mail className="h-4 w-4 mr-2 text-gray-500" />
            <a
              href={`mailto:${lead.email}`}
              className="text-ikasow-blue hover:underline"
            >
              {lead.email}
            </a>
          </div>
          <div className="flex items-center">
            <Phone className="h-4 w-4 mr-2 text-gray-500" />
            <a
              href={`tel:${lead.phone}`}
              className="text-ikasow-blue hover:underline"
            >
              {lead.phone}
            </a>
          </div>
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-gray-500" />
            <span className="text-gray-700">{formatDate(lead.createdAt)}</span>
          </div>

          <div className="pt-4 border-t">
            <div className="flex items-start mb-2">
              <MessageSquare className="h-4 w-4 mr-2 text-gray-500 mt-0.5" />
              <span className="text-sm font-medium text-gray-700">Message:</span>
            </div>
            <p className="text-gray-600 ml-6 whitespace-pre-wrap">
              {lead.message}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Bien concerné</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start">
              <Building className="h-4 w-4 mr-2 text-gray-500 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">{lead.property.title}</p>
                {lead.property.address && (
                  <p className="text-sm text-gray-600 mt-1">
                    {lead.property.address}
                  </p>
                )}
                {lead.property.city && (
                  <p className="text-sm text-gray-600">{lead.property.city}</p>
                )}
                {lead.property.price && (
                  <p className="text-sm font-medium text-ikasow-blue mt-2">
                    {formatPrice(lead.property.price)}
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-4"
              onClick={() => navigate(`/admin/properties/${lead.property.id}`)}
            >
              Voir le bien
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent>
            {lead.isConverted ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Ce lead a été converti en client.
                </p>
                {lead.convertedToClientId && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() =>
                      navigate(ADMIN_ROUTES.clientDetail(lead.convertedToClientId))
                    }
                  >
                    Voir le client
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            ) : (
              <Button
                className="w-full"
                onClick={onConvertToClient}
                disabled={isConverting}
              >
                {isConverting ? 'Conversion...' : 'Convertir en client'}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LeadDetail;
