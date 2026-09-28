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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, FileText, Search, Home } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import {
  useGetLeasesQuery,
  LEASE_STATUS_LABELS,
  type LeaseStatus,
} from "@/store/api/leasesApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";

/**
 * Lists leases, not tenants.
 *
 * This page used to call `useGetTenantsQuery` and read `leaseStartDate` /
 * `leaseEndDate` / `monthlyRent` / `depositAmount` off the tenant, filtering on
 * `TenantStatus`. Those columns are gone (`1764366900000-AddLeasesAndDropTenantLeaseColumns`)
 * and the filter was a `TenantStatus`, not a lease state at all. A tenant has one
 * row, so a renewal overwrote the contract it replaced and this page could not
 * show a history even in principle.
 *
 * Pagination reads `total` from the envelope. The old `limit: 100` with no pager
 * silently truncated at 100 with nothing to indicate it.
 */
const Leases = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<LeaseStatus | "">("");
  // "all" is a display-only option: passing it through as `status=all` is a 400
  // now that the API validates the parameter. Empty means "no status filter".
  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value === "all" ? "" : (value as LeaseStatus));
    setPage(1);
  };
  const [searchTerm, setSearchTerm] = useState("");
  // Keep the input responsive but only query once typing pauses.
  const debouncedSearch = useDebounce(searchTerm);

  const { data, isLoading, error } = useGetLeasesQuery({
    page,
    limit: 20,
    ...(statusFilter && { status: statusFilter }),
    ...(debouncedSearch && { search: debouncedSearch }),
  });

  // Changing the search re-runs the query, so the pager must not sit on a page
  // number the new result set may not have.
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const formatCurrency = (amount: number | string) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(Number(amount));

  // A `date` column has no time and no zone; slice rather than `new Date(...)`,
  // which would shift the day for anyone west of UTC.
  const formatDate = (value?: string) => (value ? value.slice(0, 10) : "-");

  const getStatusBadgeClass = (status: LeaseStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "terminated":
        return "bg-red-100 text-red-800";
      case "expired":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const leases = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Baux</h1>
            <p className="text-sm text-gray-500">
              Un bail par contrat signé. Un renouvellement en ajoute un nouveau,
              il n&apos;écrase pas le précédent.
            </p>
          </div>
          <PermissionGate
            route="POST /leases"
          >
            <Button onClick={() => navigate(ADMIN_ROUTES.leaseNew())}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau bail
            </Button>
          </PermissionGate>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des baux</CardTitle>
            <CardDescription>
              {total} bail{total > 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher un locataire..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </div>
              </div>
              <Select value={statusFilter || "all"} onValueChange={handleStatusFilterChange}>
                <SelectTrigger className="w-full sm:w-56">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {(Object.keys(LEASE_STATUS_LABELS) as LeaseStatus[]).map((status) => (
                    <SelectItem key={status} value={status}>
                      {LEASE_STATUS_LABELS[status]}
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
                Erreur lors du chargement des baux.
              </div>
            ) : leases.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="mx-auto h-8 w-8 mb-2 text-gray-400" />
                Aucun bail trouvé.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Locataire</TableHead>
                    <TableHead>Bien</TableHead>
                    <TableHead>Période</TableHead>
                    <TableHead>Loyer</TableHead>
                    <TableHead>Dépôt</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leases.map((lease) => (
                    <TableRow
                      key={lease.id}
                      className="cursor-pointer"
                      onClick={() => navigate(ADMIN_ROUTES.leaseDetail(lease.id))}
                    >
                      <TableCell className="font-medium">
                        {lease.tenant
                          ? `${lease.tenant.firstName} ${lease.tenant.lastName}`
                          : "—"}
                      </TableCell>
                      <TableCell>
                        {lease.property?.title ? (
                          <span className="flex items-center gap-1">
                            <Home className="h-3 w-3 text-gray-400" />
                            {lease.property.title}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        {formatDate(lease.startDate)} - {formatDate(lease.endDate)}
                      </TableCell>
                      <TableCell>{formatCurrency(lease.monthlyRent)}</TableCell>
                      <TableCell>{formatCurrency(lease.depositAmount)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeClass(lease.status)}>
                          {LEASE_STATUS_LABELS[lease.status]}
                        </Badge>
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

export default Leases;
