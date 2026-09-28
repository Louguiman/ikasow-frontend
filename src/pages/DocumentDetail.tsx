import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Edit, Download, FileText, Home, User } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_ROUTES } from "@/lib/routes";
import { downloadDocumentFile } from "@/lib/documentFile";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import {
  useGetDocumentQuery,
  useDeleteDocumentMutation,
  DOCUMENT_TYPE_LABELS,
  formatFileSize,
} from "@/store/api/documentsApi";

/**
 * Every value on this page comes from the API. There is no preview: the bytes are
 * behind an authenticated route, so a preview would have to be a second
 * authenticated fetch, and an inline `<iframe src={...}>` would 403 because a
 * subresource request cannot carry the bearer token.
 */
const DocumentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: document, isLoading, error } = useGetDocumentQuery(id || "");
  const [deleteDocument, { isLoading: isDeleting }] = useDeleteDocumentMutation();

  const handleDownload = async () => {
    if (!document) return;
    try {
      await downloadDocumentFile(document.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Téléchargement impossible.");
    }
  };

  const handleDelete = async () => {
    // Says "and the file" because the server unlinks the bytes with the row: the
    // delete is not reversible from the UI.
    if (!window.confirm("Supprimer définitivement ce document et son fichier ?")) {
      return;
    }
    try {
      await deleteDocument(id || "").unwrap();
      toast.success("Le document a été supprimé.");
      navigate(ADMIN_ROUTES.documents);
    } catch {
      toast.error("Impossible de supprimer ce document.");
    }
  };

  // `createdAt`/`updatedAt` are timestamptz, so this is a real locale format
  // rather than the `slice(0, 10)` a `date` column would need.
  const formatDateTime = (value?: string) =>
    value ? new Date(value).toLocaleString("fr-FR") : "—";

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
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate(ADMIN_ROUTES.documents)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{document.title}</h1>
              <Badge variant="secondary" className="mt-1">
                {DOCUMENT_TYPE_LABELS[document.documentType]}
              </Badge>
            </div>
          </div>

          <PermissionGate route="GET /documents/:id/file">
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Télécharger
            </Button>
          </PermissionGate>
          <PermissionGate route="PATCH /documents/:id">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(ADMIN_ROUTES.documentEdit(document.id))}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </Button>
              <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Supprimer
              </Button>
            </div>
          </PermissionGate>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Fichier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Nom d'origine</p>
                  <p className="font-medium">{document.originalName}</p>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Type</span>
                <span className="text-sm font-medium">{document.mimeType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Taille</span>
                <span className="text-sm font-medium">
                  {formatFileSize(document.size)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Ajouté le</span>
                <span className="text-sm font-medium">
                  {formatDateTime(document.createdAt)}
                </span>
              </div>
              {document.updatedAt !== document.createdAt && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Modifié le</span>
                  <span className="text-sm font-medium">
                    {formatDateTime(document.updatedAt)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rattachement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {document.property ? (
                <div className="flex items-center gap-3">
                  <Home className="h-5 w-5 text-gray-500" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">Bien</p>
                    <p className="font-medium">{document.property.title}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(ADMIN_ROUTES.propertyDetail(document.propertyId!))
                    }
                  >
                    Voir
                  </Button>
                </div>
              ) : null}

              {document.tenant ? (
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-gray-500" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">Locataire</p>
                    <p className="font-medium">
                      {document.tenant.firstName} {document.tenant.lastName}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(ADMIN_ROUTES.tenantDetail(document.tenantId!))
                    }
                  >
                    Voir
                  </Button>
                </div>
              ) : null}

              {document.client ? (
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Client</p>
                    <p className="font-medium">
                      {document.client.firstName} {document.client.lastName}
                    </p>
                  </div>
                </div>
              ) : null}

              {document.invoice ? (
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Facture</p>
                    <p className="font-medium">{document.invoice.invoiceNumber}</p>
                  </div>
                </div>
              ) : null}

              {!document.property &&
                !document.tenant &&
                !document.client &&
                !document.invoice && (
                  <p className="text-sm text-gray-500">
                    Ce document n&apos;est rattaché à aucun élément.
                  </p>
                )}
            </CardContent>
          </Card>
        </div>

        {document.description && (
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{document.description}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DocumentDetailPage;
