import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Loader2, Mail, Phone, Calendar, DollarSign, Home, Eye } from "lucide-react";
import { useGetTenantByIdQuery, useGetTenantPaymentsQuery } from "@/store/api/tenantsApi";
import {
  useGetTenantCurrentLeaseQuery,
  useGetTenantLeasesQuery,
  LEASE_STATUS_LABELS,
} from "@/store/api/leasesApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const TenantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: tenant, isLoading, error } = useGetTenantByIdQuery(id || "");
  const { data: payments, isLoading: isLoadingPayments } = useGetTenantPaymentsQuery(id || "");
  // The four contract fields left `tenants` with their columns, so the terms are
  // read from `leases` now: the one in force for the detail card, and the whole
  // history for the table under it.
  const { data: currentLease, isLoading: isLoadingLease } =
    useGetTenantCurrentLeaseQuery(id || "");
  const { data: leaseHistory, isLoading: isLoadingLeaseHistory } =
    useGetTenantLeasesQuery(id || "");

  const handleEdit = () => {
    navigate(ADMIN_ROUTES.tenantEdit(id));
  };

  const handleBack = () => {
    navigate(ADMIN_ROUTES.tenants);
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

  const getPaymentStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "payé":
        return "bg-green-100 text-green-800";
      case "pending":
      case "en attente":
        return "bg-yellow-100 text-yellow-800";
      case "overdue":
      case "en retard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement des informations du locataire...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !tenant) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          {(() => {
            if (error && 'status' in error && error.status === 403) {
              return "Vous n'avez pas les permissions nécessaires pour accéder à ce locataire.";
            }
            return "Une erreur est survenue lors du chargement des informations du locataire.";
          })()}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-2xl font-bold tracking-tight">
              {tenant.firstName} {tenant.lastName}
            </h1>
            <Badge className={getStatusBadgeColor(tenant.status)}>
              {tenant.status}
            </Badge>
          </div>
          <PermissionGate
            route="PATCH /tenants/:id"
          >
            <Button onClick={handleEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Button>
          </PermissionGate>
        </div>

        {/* Tenant Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{tenant.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Téléphone</p>
                  <p className="font-medium">{tenant.phone || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lease in force. A tenant with no lease is a real state, so it says
              so rather than rendering four zeros. */}
          <Card>
            <CardHeader>
              <CardTitle>Bail en cours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingLease ? (
                <div className="flex items-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-ikasow-blue" />
                </div>
              ) : currentLease ? (
                <>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Période</p>
                      <p className="font-medium">
                        {formatDate(currentLease.startDate)} -{" "}
                        {formatDate(currentLease.endDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Loyer mensuel</p>
                      <p className="font-medium">
                        {formatCurrency(Number(currentLease.monthlyRent))}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Dépôt de garantie</p>
                      <p className="font-medium">
                        {formatCurrency(Number(currentLease.depositAmount))}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  Aucun bail en cours pour ce locataire.
                </p>
              )}
              <div className="flex gap-2 pt-2">
                {currentLease && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(ADMIN_ROUTES.leaseDetail(currentLease.id))}
                  >
                    Voir le bail
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(ADMIN_ROUTES.leaseNew(id))}
                >
                  Nouveau bail
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Full contract history. This is the thing the old tenant columns could
            not show: a renewal adds a lease, it does not replace one. */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des baux</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingLeaseHistory ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
              </div>
            ) : leaseHistory && leaseHistory.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Période</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Loyer</TableHead>
                    <TableHead>Dépôt</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaseHistory.map((lease) => (
                    <TableRow key={lease.id}>
                      <TableCell>
                        {formatDate(lease.startDate)} - {formatDate(lease.endDate)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {LEASE_STATUS_LABELS[lease.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(Number(lease.monthlyRent))}</TableCell>
                      <TableCell>{formatCurrency(Number(lease.depositAmount))}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(ADMIN_ROUTES.leaseDetail(lease.id))}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-gray-500 py-4">
                Aucun bail enregistré pour ce locataire.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des paiements</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingPayments ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                <span className="ml-2 text-ikasow-blue">
                  Chargement de l'historique...
                </span>
              </div>
            ) : payments && payments.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Méthode</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell>{payment.paymentMethod}</TableCell>
                      <TableCell>
                        <Badge className={getPaymentStatusBadgeColor(payment.status)}>
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{payment.notes || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-center text-gray-500 py-8">
                Aucun paiement enregistré
              </p>
            )}
          </CardContent>
        </Card>

        {/* Metadata */}
        <Card>
          <CardHeader>
            <CardTitle>Informations système</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Date de création</span>
              <span className="text-sm font-medium">{formatDate(tenant.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Dernière modification</span>
              <span className="text-sm font-medium">{formatDate(tenant.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default TenantDetailPage;
