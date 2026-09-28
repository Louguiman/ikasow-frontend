import React from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DocumentForm } from "@/components/document/DocumentForm";

/**
 * Reads `?property=`, `?tenant=`, `?client=` and `?invoice=` so a document can be
 * attached from the page of the thing it describes without the operator having
 * to find that thing again. `ADMIN_ROUTES.documentNew` is the only thing that
 * builds this path.
 */
const DocumentNewPage: React.FC = () => {
  const [searchParams] = useSearchParams();

  return (
    <DashboardLayout>
      <DocumentForm
        defaultPropertyId={searchParams.get("property") ?? undefined}
        defaultTenantId={searchParams.get("tenant") ?? undefined}
      />
    </DashboardLayout>
  );
};

export default DocumentNewPage;
