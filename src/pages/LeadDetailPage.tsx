import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LeadDetail from '@/components/leads/LeadDetail';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useGetLeadByIdQuery, useConvertLeadToClientMutation } from '@/store/api/adminApi';

const LeadDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    data: lead,
    isLoading,
    error,
  } = useGetLeadByIdQuery(id!, {
    skip: !id,
  });

  const [convertLeadToClient, { isLoading: isConverting }] = useConvertLeadToClientMutation();

  const handleConvertToClient = async () => {
    if (!id) return;

    try {
      const result = await convertLeadToClient(id).unwrap();

      toast({
        title: 'Lead converti avec succès',
        description: 'Le lead a été converti en client.',
      });

      // Navigate to the client detail page
      navigate(ADMIN_ROUTES.clientDetail(result.clientId));
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors de la conversion du lead.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">Chargement du lead...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !lead) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce lead n'a pas pu être trouvé ou vous n'êtes pas autorisé à y
          accéder.
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              onClick={() => navigate(ADMIN_ROUTES.leads)}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Retour
            </Button>
            <h1 className="text-2xl font-bold">
              {lead.firstName} {lead.lastName}
            </h1>
          </div>
        </div>

        <LeadDetail
          lead={lead}
          onConvertToClient={handleConvertToClient}
          isConverting={isConverting}
        />
      </div>
    </DashboardLayout>
  );
};

export default LeadDetailPage;
