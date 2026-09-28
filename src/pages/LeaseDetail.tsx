import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Edit, CheckCircle, XCircle, Home, User } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_ROUTES } from "@/lib/routes";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import {
  useGetLeaseQuery,
  useActivateLeaseMutation,
  useTerminateLeaseMutation,
  useDeleteLeaseMutation,
  LEASE_STATUS_LABELS,
  type LeaseStatus,
} from "@/store/api/leasesApi";

/**
 * The lifecycle buttons are shown per status rather than as one "change status"
 * select, because the server will only accept the transition that is legal from
 * where the lease is: `activate` on a draft, `terminate` on an active one, and
 * neither otherwise. Offering the wrong one is offering a 400.
 *
 * An `active` lease cannot be deleted (the server refuses with a 400), so the
 * delete button is not rendered for one either.
 */
const LeaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: lease, isLoading, error } = useGetLeaseQuery(id || "");
  const [activateLease, { isLoading: isActivating }] = useActivateLeaseMutation();
  const [terminateLease, { isLoading: isTerminating }] = useTerminateLeaseMutation();
  const [deleteLease, { isLoading: isDeleting }] = useDeleteLeaseMutation();

  const formatCurrency = (amount: number | string) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(Number(amount));

  // A `date` column carries no time and no zone; slicing avoids the off-by-one
  // day that `new Date("2026-01-01")` produces west of UTC.
  const formatDate = (value?: string) => (value ? value.slice(0, 10) : "-");

  const getStatusBadgeClass = (status: LeaseStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "terminated":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleActivate = async () => {
    try {
      await activateLease(id || "").unwrap();
      toast.success("Le bail est désormais en vigueur.");
    } catch {
      // The 409 is the interesting one: the tenant already has an active lease.
      toast.error("Impossible d'activer ce bail : le locataire a peut-être déjà un bail en cours.");
    }
  };

  const handleTerminate = async () => {
    try {
      await terminateLease(id || "").unwrap();
      toast.success("Le bail a été résilié.");
    } catch {
      toast.error("Impossible de résilier ce bail.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Supprimer définitivement ce bail ?")) {
      return;
    }
    try {
      await deleteLease(id || "").unwrap();
      toast.success("Le bail a été supprimé.");
      navigate(ADMIN_ROUTES.leases);
    } catch {
      toast.error("Impossible de supprimer ce bail.");
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !lease) {
    return (
      <DashboardLayout>
        <p className="text-red-600 py-8">Bail introuvable.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate(ADMIN_ROUTES.leases)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Bail</h1>
              <Badge className={getStatusBadgeClass(lease.status)}>
                {LEASE_STATUS_LABELS[lease.status]}
              </Badge>
            </div>
          </div>

          <PermissionGate
            route="PATCH /leases/:id/activate"
          >
            <div className="flex gap-2">
              {lease.status === "draft" && (
                <Button onClick={handleActivate} disabled={isActivating}>
                  {isActivating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  )}
                  Activer
                </Button>
              )}
              {lease.status === "active" && (
                <Button
                  variant="outline"
                  onClick={handleTerminate}
                  disabled={isTerminating}
                >
                  {isTerminating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="mr-2 h-4 w-4" />
                  )}
                  Résilier
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => navigate(ADMIN_ROUTES.leaseEdit(lease.id))}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </Button>
              {lease.status !== "active" && (
                <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                  Supprimer
                </Button>
              )}
            </div>
          </PermissionGate>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Locataire</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Nom</p>
                  <p className="font-medium">
                    {lease.tenant
                      ? `${lease.tenant.firstName} ${lease.tenant.lastName}`
                      : "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{lease.tenant?.email ?? "—"}</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ADMIN_ROUTES.tenantDetail(lease.tenantId))}
              >
                Voir la fiche du locataire
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bien</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Home className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Adresse</p>
                  <p className="font-medium">{lease.property?.title ?? "—"}</p>
                </div>
              </div>
              {lease.property && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(ADMIN_ROUTES.propertyDetail(lease.propertyId))}
                >
                  Voir le bien
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Conditions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Début</span>
              <span className="text-sm font-medium">{formatDate(lease.startDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Fin</span>
              <span className="text-sm font-medium">{formatDate(lease.endDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Loyer mensuel</span>
              <span className="text-sm font-medium">
                {formatCurrency(lease.monthlyRent)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Dépôt de garantie</span>
              <span className="text-sm font-medium">
                {formatCurrency(lease.depositAmount)}
              </span>
            </div>
            {lease.notes && (
              <div className="pt-2 border-t">
                <p className="text-sm text-gray-500">Notes</p>
                <p className="text-sm">{lease.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default LeaseDetailPage;
