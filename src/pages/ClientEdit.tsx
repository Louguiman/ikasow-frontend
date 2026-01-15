import React from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ClientForm from "@/components/client/ClientForm";
import { Loader2 } from "lucide-react";
import { useGetClientByIdQuery } from "@/store/api/clientsApi";

const ClientEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Use RTK Query to fetch client
  const {
    data: client,
    isLoading,
    error,
  } = useGetClientByIdQuery(id || '', {
    skip: !id,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">Chargement du client...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !client) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce client n'a pas pu être trouvé ou vous n'êtes pas autorisé à le
          modifier.
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <ClientForm initialData={client} isEditing={true} />
      </div>
    </DashboardLayout>
  );
};

export default ClientEdit;
