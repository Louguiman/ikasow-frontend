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
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Loader2, Plus, Search, Calendar, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useGetInvoicesQuery } from "@/store/api/invoicesApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { usePermissions } from "@/hooks/usePermissions";
import { show403Toast, showErrorToast } from "@/lib/errorHandling";

const PAYMENT_STATUS_OPTIONS = [
  { label: "Payé", value: "Payé" },
  { label: "En attente", value: "En attente" },
  { label: "En retard", value: "En retard" },
  { label: "Annulé", value: "Annulé" }
];

const Billing = () => {
  const navigate = useNavigate();
  const { canManageInvoices } = usePermissions();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });

  // Prepare filters for RTK Query
  const filters = {
    page: 1,
    limit: 50,
    ...(statusFilter !== "all" && { status: statusFilter }),
    ...(dateRange.from && { fromDate: format(dateRange.from, "yyyy-MM-dd") }),
    ...(dateRange.to && { toDate: format(dateRange.to, "yyyy-MM-dd") }),
  };

  // Use RTK Query to fetch invoices
  const {
    data,
    isLoading,
    error,
  } = useGetInvoicesQuery(filters);

  const payments = data?.data || [];

  // Filter invoices by search term (client side filtering)
  const filteredPayments = payments.filter((invoice) => {
    if (!searchTerm) return true;

    const searchLower = searchTerm.toLowerCase();
    const invoiceNumber = invoice.invoiceNumber || "";
    // Note: Invoice API doesn't include nested tenant/property data yet
    // This will need to be enhanced when the API supports it

    return invoiceNumber.toLowerCase().includes(searchLower);
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "dd MMMM yyyy", { locale: fr });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Payé":
        return "bg-green-100 text-green-800";
      case "En attente":
        return "bg-amber-100 text-amber-800";
      case "En retard":
        return "bg-red-100 text-red-800";
      case "Annulé":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleDateRangeChange = (range: {
    from: Date | undefined;
    to: Date | undefined;
  }) => {
    setDateRange(range);
  };

  const statusOptions = PAYMENT_STATUS_OPTIONS;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Facturation & Paiements
          </h1>
          <PermissionGate
            allowedRoles={[
              UserRole.PLATFORM_ADMIN,
              UserRole.ADMIN,
              UserRole.ACCOUNTANT,
            ]}
          >
            <Button onClick={() => navigate("/billing/new")}>
              <Plus className="mr-2 h-4 w-4" /> Nouveau Paiement
            </Button>
          </PermissionGate>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des paiements</CardTitle>
            <CardDescription>
              Gérez tous les paiements associés à vos contrats de location
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                </div>
                <Select
                  value={statusFilter}
                  onValueChange={handleStatusFilterChange}
                >
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <DateRangePicker
                  date={dateRange}
                  onChange={handleDateRangeChange}
                  className="w-full sm:w-auto"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
                <span className="ml-2 text-ikasow-blue">
                  Chargement des paiements...
                </span>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-md">
                {(() => {
                  // Handle 403 errors specifically
                  if ('status' in error && error.status === 403) {
                    return "Vous n'avez pas les permissions nécessaires pour accéder aux factures.";
                  }
                  return "Une erreur est survenue lors du chargement des paiements. Veuillez réessayer ultérieurement.";
                })()}
              </div>
            ) : filteredPayments.length > 0 ? (
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bien immobilier</TableHead>
                      <TableHead>Locataire</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Méthode</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((invoice) => (
                      <TableRow
                        key={invoice.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => navigate(`/billing/${invoice.id}`)}
                      >
                        <TableCell className="font-medium">
                          {invoice.invoiceNumber}
                          <div className="text-xs text-gray-500 mt-1">
                            Facture #{invoice.invoiceNumber}
                          </div>
                        </TableCell>
                        <TableCell>
                          {invoice.tenantId || invoice.clientId || "N/A"}
                          <div className="text-xs text-gray-500 mt-1">
                            ID: {invoice.tenantId || invoice.clientId}
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDate(invoice.issueDate)}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {formatCurrency(invoice.total)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {invoice.paidDate ? "Payé" : "En attente"}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {canManageInvoices ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/billing/${invoice.id}`);
                              }}
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              Détails
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/billing/${invoice.id}`);
                              }}
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              Voir
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  Aucun paiement trouvé
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {canManageInvoices
                    ? "Ajustez vos filtres ou ajoutez un nouveau paiement."
                    : "Aucun paiement ne correspond à vos critères de recherche."}
                </p>
                <PermissionGate
                  allowedRoles={[
                    UserRole.PLATFORM_ADMIN,
                    UserRole.ADMIN,
                    UserRole.ACCOUNTANT,
                  ]}
                >
                  <Button
                    className="mt-4"
                    onClick={() => navigate("/billing/new")}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Enregistrer un paiement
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

export default Billing;
