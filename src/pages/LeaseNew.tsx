import React from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { LeaseForm } from "@/components/lease/LeaseForm";

/**
 * Reads `?tenant=` so a tenant created moments ago can be given its lease without
 * the operator having to pick them again. `ADMIN_ROUTES.leaseNew(tenantId)` is the
 * only thing that builds this path.
 */
const LeaseNewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const tenantId = searchParams.get("tenant") ?? undefined;

  return (
    <DashboardLayout>
      <LeaseForm defaultTenantId={tenantId} />
    </DashboardLayout>
  );
};

export default LeaseNewPage;
