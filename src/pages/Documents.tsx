import React, { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, FileText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ADMIN_ROUTES } from "@/lib/routes";
import { downloadDocumentFile } from "@/lib/documentFile";
import {
  useGetDocumentsQuery,
  DOCUMENT_TYPE_LABELS,
  formatFileSize,
  type DocumentType,
} from "@/store/api/documentsApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";

/**
 * Lists real documents.
 *
 * This page used to read `src/lib/api/documents.ts`, which queried a hardcoded
 * Supabase project. There was no table behind it, so it could only ever have shown
 * rows that did not exist; `document_type` was filtered with the French label as
 * the value, and documents were linked through a `related_id` + `related_type`
 * pair with no referential integrity.
 *
 * The download is a `fetch` with the bearer token rather than an `<a href>`:
 * `/documents/:id/file` is authenticated, and a browser navigation cannot send an
 * `Authorization` header, so a link would 403 on a document the user is entitled
 * to.
 */
const Documents = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<DocumentType | "">("");
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm);

  // "all" is display-only: passing `documentType=all` through is a 400 now that
  // the parameter is validated against the enum.
  const handleTypeChange = (value: string) => {
    setTypeFilter(value === "all" ? "" : (value as DocumentType));
    setPage(1);
  };

  const { data, isLoading, error } = useGetDocumentsQuery({
    page,
    limit: 20,
    ...(typeFilter && { documentType: typeFilter }),
    ...(debouncedSearch && { search: debouncedSearch }),
  });

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleDownload = async (id: string) => {
    try {
      await downloadDocumentFile(id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Téléchargement impossible.");
    }
  };

  // `createdAt` is a real timestamptz, so `toLocaleDateString` and a slice are
  // not interchangeable: slicing a timestamp keeps "2026-01-04T09:00:00.000Z".
  const formatDateTime = (value?: string) =>
    value ? new Date(value).toLocaleDateString("fr-FR") : "—";

  const documents = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
            <p className="text-sm text-gray-500">
              Contrats, quittances, états des lieux et pièces justificatives.
            </p>
          </div>
          <PermissionGate
            route="POST /documents"
          >
            <Button onClick={() => navigate(ADMIN_ROUTES.documentNew())}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau document
            </Button>
          </PermissionGate>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des documents</CardTitle>
            <CardDescription>
              {total} document{total > 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher un document..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </div>
              </div>
              <Select value={typeFilter || "all"} onValueChange={handleTypeChange}>
                <SelectTrigger className="w-full sm:w-56">
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {(Object.keys(DOCUMENT_TYPE_LABELS) as DocumentType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {DOCUMENT_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
              </div>
            ) : error ? (
              <div className="text-center py-8 text-red-600">
                Erreur lors du chargement des documents.
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="mx-auto h-8 w-8 mb-2 text-gray-400" />
                Aucun document trouvé.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Intitulé</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Rattachement</TableHead>
                    <TableHead>Taille</TableHead>
                    <TableHead>Ajouté le</TableHead>
                    <TableHead className="text-right">Fichier</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow
                      key={doc.id}
                      className="cursor-pointer"
                      onClick={() => navigate(ADMIN_ROUTES.documentDetail(doc.id))}
                    >
                      <TableCell className="font-medium">
                        {doc.title}
                        {doc.description && (
                          <p className="text-xs text-gray-500 font-normal mt-0.5 line-clamp-1">
                            {doc.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>{DOCUMENT_TYPE_LABELS[doc.documentType]}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {doc.property?.title ? (
                          <span>Bien : {doc.property.title}</span>
                        ) : doc.tenant ? (
                          <span>
                            Locataire : {doc.tenant.firstName} {doc.tenant.lastName}
                          </span>
                        ) : doc.client ? (
                          <span>
                            Client : {doc.client.firstName} {doc.client.lastName}
                          </span>
                        ) : doc.invoice ? (
                          <span>Facture : {doc.invoice.invoiceNumber}</span>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatFileSize(doc.size)}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatDateTime(doc.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          // The row click opens the detail page; stopping
                          // propagation keeps a download from also navigating.
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(doc.id);
                          }}
                        >
                          Télécharger
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-gray-500">
                  Page {data?.page ?? page} sur {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Précédent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Documents;
