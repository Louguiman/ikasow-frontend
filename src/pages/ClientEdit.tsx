import React from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import TenantForm from "@/components/client/TenantForm";
import { fetchTenantById } from "@/lib/api/tenants";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const ClientEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const {
    data: tenant,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["tenant", id],
    queryFn: () => (id ? fetchTenantById(id) : null),
    enabled: !!id,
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

  if (error || !tenant) {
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
        <TenantForm initialData={tenant} isEditing={true} />
      </div>
    </DashboardLayout>
  );
};

export default ClientEdit;
