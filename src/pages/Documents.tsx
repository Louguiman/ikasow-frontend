import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, Search, FileText, File, Download } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useQuery } from "@tanstack/react-query";
import { fetchDocuments, getDocumentTypeOptions } from "@/lib/api/documents";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { deleteDocument } from "@/lib/api/documents";

const Documents = () => {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const success = await deleteDocument(id);
    if (success) {
      window.location.reload(); // Reload to update the list after deletion
    }
    setDeleting(null);
  };

  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // Fetch documents with optional type filter
  const { data: documents, isLoading } = useQuery({
    queryKey: ["documents", typeFilter],
    queryFn: () => {
      const filters: Record<string, any> = {};
      if (typeFilter !== "all") {
        filters.document_type = typeFilter;
      }
      return fetchDocuments(filters);
    },
  });

  // Client-side filtering by search term
  const filteredDocuments = documents
    ? documents.filter((doc) => {
        return (
          !searchTerm ||
          doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (doc.description &&
            doc.description.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      })
    : [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "dd MMMM yyyy", { locale: fr });
  };

  const getDocumentIcon = (docType: string) => {
    switch (docType) {
      case "Contrat de bail":
        return <FileText className="h-4 w-4" />;
      case "État des lieux":
        return <FileText className="h-4 w-4" />;
      case "Facture":
        return <FileText className="h-4 w-4" />;
      case "Quittance de loyer":
        return <FileText className="h-4 w-4" />;
      default:
        return <File className="h-4 w-4" />;
    }
  };

  const documentTypeOptions = getDocumentTypeOptions();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Gestion des Documents
          </h1>
          <Button onClick={() => navigate("/documents/new")}>
            <Plus className="mr-2 h-4 w-4" /> Ajouter un document
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bibliothèque de documents</CardTitle>
            <CardDescription>
              Tous vos documents contractuels et administratifs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="relative w-full md:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un document..."
                  className="pl-10 w-full md:w-80"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Type de document" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {documentTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
                <span className="ml-2 text-ikasow-blue">
                  Chargement des documents...
                </span>
              </div>
            ) : filteredDocuments.length > 0 ? (
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Titre</TableHead>
                      <TableHead>Date d'ajout</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDocuments.map((doc) => (
                      <TableRow
                        key={doc.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => navigate(`/documents/${doc.id}`)}
                      >
                        <TableCell>
                          <div className="flex items-center">
                            {getDocumentIcon(doc.document_type)}
                            <span className="ml-2">{doc.document_type}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {doc.title}
                          {doc.description && (
                            <div className="text-xs text-gray-500 mt-1">
                              {doc.description}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{formatDate(doc.created_at)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                navigate(`/documents/edit/${doc.id}`)
                              }
                            >
                              Modifier
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (
                                  window.confirm(
                                    "Êtes-vous sûr de vouloir supprimer ce document ?"
                                  )
                                ) {
                                  await handleDelete(doc.id);
                                }
                              }}
                            >
                              Supprimer
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(doc.file_url, "_blank");
                              }}
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Télécharger
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  Aucun document trouvé
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Commencez par ajouter vos premiers documents.
                </p>
                <Button
                  className="mt-4"
                  onClick={() => navigate("/documents/new")}
                >
                  <Plus className="mr-2 h-4 w-4" /> Ajouter un document
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Documents;
