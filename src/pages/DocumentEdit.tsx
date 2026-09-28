import React from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DocumentForm } from "@/components/document/DocumentForm";
import { useGetDocumentQuery } from "@/store/api/documentsApi";
import { Loader2 } from "lucide-react";

/**
 * Metadata only. The bytes are not replaceable through a `PATCH`, so this form
 * has no file input — `DocumentForm` says so rather than showing a disabled one.
 */
const DocumentEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  // `skip` lives on the endpoint, so an unresolved param fires no request.
  const { data: document, isLoading, error } = useGetDocumentQuery(id || "");

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !document) {
    return (
      <DashboardLayout>
        <p className="text-red-600 py-8">Document introuvable.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <DocumentForm document={document} />
    </DashboardLayout>
  );
};

export default DocumentEditPage;
