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
import { Loader2, Plus, FileText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchLeases, getLeaseStatusOptions } from "@/lib/api/leases";

const Leases = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>("");

  // Fetch leases with the status filter
  const {
    data: leases,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["leases", statusFilter],
    queryFn: () => {
      const filters: Record<string, any> = {};
      if (statusFilter) {
        filters.status = statusFilter;
      }
      return fetchLeases(filters);
    },
  });

  const statusOptions = getLeaseStatusOptions();

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Actif":
        return "bg-green-100 text-green-800";
      case "En attente":
        return "bg-amber-100 text-amber-800";
      case "Terminé":
        return "bg-gray-100 text-gray-800";
      case "Résilié":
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
            Contrats de Location
          </h1>
          <Button onClick={() => navigate("/leases/new")}>
            <Plus className="mr-2 h-4 w-4" /> Nouveau Contrat
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des contrats</CardTitle>
            <CardDescription>
              Gérez tous les contrats de location de vos biens immobiliers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un contrat..."
                  className="pl-10"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={handleStatusFilterChange}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les statuts</SelectItem>
                  {statusOptions.map((option) => (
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
                  Chargement des contrats...
                </span>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-md">
                Une erreur est survenue lors du chargement des contrats.
                Veuillez réessayer ultérieurement.
              </div>
            ) : leases && leases.length > 0 ? (
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bien immobilier</TableHead>
                      <TableHead>Locataire</TableHead>
                      <TableHead>Période</TableHead>
                      <TableHead>Loyer</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leases.map((lease) => (
                      <TableRow
                        key={lease.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => navigate(`/leases/${lease.id}`)}
                      >
                        <TableCell className="font-medium">
                          {lease.property?.title || "N/A"}
                          <div className="text-xs text-gray-500 mt-1">
                            {lease.property?.address}, {lease.property?.city}
                          </div>
                        </TableCell>
                        <TableCell>
                          {lease.tenant
                            ? `${lease.tenant.first_name} ${lease.tenant.last_name}`
                            : "N/A"}
                          <div className="text-xs text-gray-500 mt-1">
                            {lease.tenant?.email || ""}
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDate(lease.start_date)} -{" "}
                          {formatDate(lease.end_date)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(lease.rent_amount)}
                          <div className="text-xs text-gray-500 mt-1">
                            Paiement le {lease.payment_day} du mois
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(lease.status)}>
                            {lease.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/leases/${lease.id}`);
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
                  Commencez par créer un nouveau contrat de location.
                </p>
                <Button
                  className="mt-4"
                  onClick={() => navigate("/leases/new")}
                >
                  <Plus className="mr-2 h-4 w-4" /> Créer un contrat
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Leases;
