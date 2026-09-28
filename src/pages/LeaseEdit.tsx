import React from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { LeaseForm } from "@/components/lease/LeaseForm";
import { useGetLeaseQuery } from "@/store/api/leasesApi";
import { Loader2 } from "lucide-react";

const LeaseEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  // `skip` lives on the endpoint, so an unresolved param fires no request.
  const { data: lease, isLoading, error } = useGetLeaseQuery(id || "");

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !lease) {
    return (
      <DashboardLayout>
        <p className="text-red-600 py-8">Bail introuvable.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <LeaseForm lease={lease} />
    </DashboardLayout>
  );
};

export default LeaseEditPage;
