import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Plus, Search, Loader2, Edit, Trash, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useGetTenantsQuery, useDeleteTenantMutation } from "@/store/api/tenantsApi";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TenantsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const limit = 20;

  // Build filters object for RTK Query
  const filters = {
    page,
    limit,
    ...(searchTerm && { search: searchTerm }),
    ...(statusFilter && { status: statusFilter }),
  };

  // Use RTK Query to fetch tenants
  const { data, isLoading, error } = useGetTenantsQuery(filters);

  const [deleteTenantMutation, { isLoading: isDeleting }] = useDeleteTenantMutation();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reset to first page on search
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value === "all" ? "" : value);
    setPage(1); // Reset to first page on filter change
  };

  const handleAddTenant = () => {
    navigate("/tenants/new");
  };

  const handleViewTenant = (tenantId: string) => {
    navigate(`/tenants/${tenantId}`);
  };

  const handleEditTenant = (tenantId: string) => {
    navigate(`/tenants/edit/${tenantId}`);
  };

  const handleDeleteTenant = async (tenantId: string, tenantName: string) => {
    try {
      await deleteTenantMutation(tenantId).unwrap();
      toast.success(`Le locataire ${tenantName} a été supprimé avec succès.`);
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error && error.status === 403) {
        toast.error("Vous n'avez pas les permissions nécessaires pour supprimer ce locataire.");
      } else {
        toast.error("Erreur lors de la suppression du locataire.");
      }
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
      case "actif":
        return "bg-green-100 text-green-800";
      case "pending":
      case "en attente":
        return "bg-yellow-100 text-yellow-800";
      case "inactive":
      case "inactif":
        return "bg-gray-100 text-gray-800";
      case "terminated":
      case "résilié":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("fr-FR");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Gestion des locataires
          </h1>
          <PermissionGate
            allowedRoles={[UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT]}
          >
            <Button onClick={handleAddTenant}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter un locataire
            </Button>
          </PermissionGate>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher un locataire..."
              className="pl-10 w-full md:w-80"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={statusFilter || "all"} onValueChange={handleStatusFilterChange}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="inactive">Inactif</SelectItem>
                <SelectItem value="terminated">Résilié</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
            <span className="ml-2 text-ikasow-blue">
              Chargement des locataires...
            </span>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-4 rounded-md">
            {(() => {
              if ('status' in error && error.status === 403) {
                return "Vous n'avez pas les permissions nécessaires pour accéder aux locataires.";
              }
              return "Une erreur est survenue lors du chargement des locataires. Veuillez réessayer ultérieurement.";
            })()}
          </div>
        ) : (
          <>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Loyer</TableHead>
                    <TableHead>Début du bail</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data && data.data.length > 0 ? (
                    data.data.map((tenant) => (
                      <TableRow key={tenant.id}>
                        <TableCell className="font-medium">
                          {tenant.firstName} {tenant.lastName}
                        </TableCell>
                        <TableCell>{tenant.email}</TableCell>
                        <TableCell>{tenant.phone || "-"}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadgeColor(tenant.status)}>
                            {tenant.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatCurrency(tenant.rentAmount)}</TableCell>
                        <TableCell>{formatDate(tenant.leaseStartDate)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewTenant(tenant.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <PermissionGate
                              allowedRoles={[
                                UserRole.PLATFORM_ADMIN,
                                UserRole.ADMIN,
                                UserRole.AGENT,
                              ]}
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditTenant(tenant.id)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </PermissionGate>
                            <PermissionGate
                              allowedRoles={[
                                UserRole.PLATFORM_ADMIN,
                                UserRole.ADMIN,
                              ]}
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
                                      supprimera définitivement le locataire{" "}
                                      {tenant.firstName} {tenant.lastName}.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleDeleteTenant(
                                          tenant.id,
                                          `${tenant.firstName} ${tenant.lastName}`
                                        )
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
                      <TableCell colSpan={7} className="text-center py-8">
                        Aucun locataire trouvé
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Page {data.page} sur {data.totalPages} ({data.total} locataires au total)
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
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TenantsPage;
