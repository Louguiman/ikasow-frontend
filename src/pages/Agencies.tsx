import React, { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Plus, Search, Loader2, Edit, Trash, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useGetAgenciesQuery, useDeleteAgencyMutation } from "@/store/api/agenciesApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const AgenciesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  // Keep the input responsive but only query once typing pauses.
  const debouncedSearch = useDebounce(searchTerm);
  const [page, setPage] = useState(1);
  const limit = 20;

  // Build filters object for RTK Query
  const filters = {
    page,
    limit,
    ...(debouncedSearch && { search: debouncedSearch }),
  };

  // Use RTK Query to fetch agencies
  const { data, isLoading, error } = useGetAgenciesQuery(filters);

  const [deleteAgencyMutation] = useDeleteAgencyMutation();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reset to first page
  };

  const handleAddAgency = () => {
    navigate(ADMIN_ROUTES.agencyNew);
  };

  const handleViewAgency = (agencyId: string) => {
    navigate(ADMIN_ROUTES.agencyDetail(agencyId));
  };

  const handleEditAgency = (agencyId: string) => {
    navigate(ADMIN_ROUTES.agencyEdit(agencyId));
  };

  const handleDeleteAgency = async (agencyId: string, agencyName: string) => {
    try {
      await deleteAgencyMutation(agencyId).unwrap();
      toast.success(`L'agence ${agencyName} a été supprimée avec succès.`);
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'agence.");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Gestion des agences
          </h1>
          <PermissionGate route="POST /agencies">
            <Button onClick={handleAddAgency}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter une agence
            </Button>
          </PermissionGate>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher une agence..."
              className="pl-10 w-full md:w-80"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
            <span className="ml-2 text-ikasow-blue">
              Chargement des agences...
            </span>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-4 rounded-md">
            Une erreur est survenue lors du chargement des agences.
            Veuillez réessayer ultérieurement.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Ville</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data && data.data.length > 0 ? (
                    data.data.map((agency) => (
                      <TableRow key={agency.id}>
                        <TableCell className="font-medium">
                          {agency.name}
                        </TableCell>
                        <TableCell>{agency.email || "-"}</TableCell>
                        <TableCell>{agency.phone || "-"}</TableCell>
                        <TableCell>{agency.city || "-"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={agency.isActive ? "default" : "secondary"}
                          >
                            {agency.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <PermissionGate
                              route="GET /agencies"
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewAgency(agency.id)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </PermissionGate>
                            <PermissionGate
                              route="PATCH /agencies/:id"
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditAgency(agency.id)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </PermissionGate>
                            <PermissionGate
                              route="DELETE /agencies/:id"
                            >
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm">
                                    <Trash className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Êtes-vous sûr ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Cette action ne peut pas être annulée. Cela
                                      supprimera définitivement l'agence{" "}
                                      {agency.name}.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleDeleteAgency(agency.id, agency.name)
                                      }
                                    >
                                      Continuer
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </PermissionGate>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Aucune agence trouvée
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4">
                <div className="text-sm text-gray-500">
                  Page {data.page} sur {data.totalPages} ({data.total} agences au total)
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    Précédent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= data.totalPages}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AgenciesPage;
