import React, { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, FileText, Search, User, Home } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useGetTenantsQuery } from "@/store/api/tenantsApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";

const Leases = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: tenantsData,
    isLoading,
    error,
  } = useGetTenantsQuery({
    page: 1,
    limit: 100,
    ...(statusFilter && { status: statusFilter }),
    ...(searchTerm && { search: searchTerm }),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
      case "actif":
        return "bg-green-100 text-green-800";
      case "pending":
      case "en attente":
        return "bg-amber-100 text-amber-800";
      case "terminated":
      case "résilié":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Contrats de Location (Baux)
          </h1>
          <PermissionGate allowedRoles={[UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT]}>
            <Button onClick={() => navigate("/tenants/new")}>
              <Plus className="mr-2 h-4 w-4" /> Nouveau Contrat
            </Button>
          </PermissionGate>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des baux</CardTitle>
            <CardDescription>
              Vue d'ensemble des contrats de location actifs et archivés.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom ou bien..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="terminated">Résilié</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
                <span className="ml-2 text-ikasow-blue">
                  Chargement des baux...
                </span>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-md">
                Une erreur est survenue lors du chargement des contrats.
                Veuillez réessayer ultérieurement.
              </div>
            ) : tenantsData?.data && tenantsData.data.length > 0 ? (
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bien / Locataire</TableHead>
                      <TableHead>Période</TableHead>
                      <TableHead>Loyer</TableHead>
                      <TableHead>Dépôt</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tenantsData.data.map((tenant) => (
                      <TableRow
                        key={tenant.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => navigate(`/tenants/${tenant.id}`)}
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium flex items-center">
                              <Home className="h-3 w-3 mr-1 text-gray-400" />
                              {tenant.property?.title || "Propriété non spécifiée"}
                            </span>
                            <span className="text-sm text-gray-500 flex items-center mt-1">
                              <User className="h-3 w-3 mr-1 text-gray-400" />
                              {tenant.firstName} {tenant.lastName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatDate(tenant.leaseStartDate)} - {formatDate(tenant.leaseEndDate)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {formatCurrency(tenant.rentAmount)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-500">
                            {formatCurrency(tenant.depositAmount)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(tenant.status)}>
                            {tenant.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/tenants/${tenant.id}`);
                            }}
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            Détails
                          </Button>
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
                  Aucun contrat trouvé
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Commencez par créer un nouveau locataire avec les détails du bail.
                </p>
                <PermissionGate allowedRoles={[UserRole.PLATFORM_ADMIN, UserRole.ADMIN, UserRole.AGENT]}>
                  <Button
                    className="mt-4"
                    onClick={() => navigate("/tenants/new")}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Créer un contrat
                  </Button>
                </PermissionGate>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Leases;
