import React from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Building,
  Users,
  Home,
  CreditCard,
  List,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ADMIN_ROUTES } from "@/lib/routes";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";
import { useGetTenantsQuery } from "@/store/api/tenantsApi";
import { useGetClientsQuery } from "@/store/api/clientsApi";
import { useGetInvoicesQuery } from "@/store/api/invoicesApi";
import { useGetServiceRequestsQuery } from "@/store/api/serviceRequestsApi";
import type { PaginatedResponse } from "@/store/api/types";
import type { Property } from "@/store/api/propertiesApi";
import type { Tenant } from "@/store/api/tenantsApi";
import type { Client } from "@/store/api/clientsApi";
import type { ServiceRequest } from "@/store/api/serviceRequestsApi";

/**
 * Every figure on this page comes from the API.
 *
 * It used to be a static mock: 128 biens, 86 locataires, 94% d'occupation,
 * 45 600 € de revenus, plus invented maintenance requests, clients, availability
 * split, per-type occupancy bars and a calendar of visits. There is no
 * aggregate endpoint, so each tile issues its own list query with `limit: 1`
 * and reads `total`; only the totals are shown because a limit of 1 cannot be
 * turned into a real occupancy or revenue figure.
 *
 * The month-over-month percentages were removed rather than recalculated: there
 * is no time series in the API to compare against, so any delta shown would be
 * invented.
 */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (value?: string) =>
  value
    ? new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(value))
    : "—";

const initials = (first?: string, last?: string) =>
  `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "?";

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  // `limit: 1` still returns the real `total` from the paginated envelope.
  const { data: properties, isLoading: isLoadingProperties } =
    useGetPropertiesQuery({ page: 1, limit: 5 });
  const { data: tenants, isLoading: isLoadingTenants } = useGetTenantsQuery({
    page: 1,
    limit: 5,
  });
  const { data: clients, isLoading: isLoadingClients } = useGetClientsQuery({
    page: 1,
    limit: 3,
  });
  const { data: invoices, isLoading: isLoadingInvoices } = useGetInvoicesQuery({
    page: 1,
    limit: 50,
    status: "paid",
  });
  const { data: serviceRequests, isLoading: isLoadingRequests } =
    useGetServiceRequestsQuery({ page: 1, limit: 4 });

  const isLoading =
    isLoadingProperties ||
    isLoadingTenants ||
    isLoadingClients ||
    isLoadingInvoices ||
    isLoadingRequests;

  // Summed from the paid invoices actually returned. This is a lower bound: the
  // page size caps how many are counted, so the label says as much.
  const paidInvoices: { total: number }[] = invoices?.data ?? [];
  const collectedRevenue = paidInvoices.reduce(
    (sum, invoice) => sum + (invoice.total ?? 0),
    0
  );

  const statCards = [
    {
      title: "Biens gérés",
      value: properties?.total,
      icon: Building,
      loading: isLoadingProperties,
      route: ADMIN_ROUTES.properties,
    },
    {
      title: "Locataires",
      value: tenants?.total,
      icon: Users,
      loading: isLoadingTenants,
      route: ADMIN_ROUTES.leases,
    },
    {
      title: "Clients",
      value: clients?.total,
      icon: Home,
      loading: isLoadingClients,
      route: ADMIN_ROUTES.clients,
    },
    {
      title: "Factures réglées",
      value: invoices?.total,
      icon: CreditCard,
      loading: isLoadingInvoices,
      route: ADMIN_ROUTES.billing,
    },
  ];

  const recentProperties: Property[] = properties?.data ?? [];
  const recentClients: Client[] = clients?.data ?? [];
  const recentRequests: ServiceRequest[] = serviceRequests?.data ?? [];
  const recentTenants: Tenant[] = tenants?.data ?? [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
          {isLoading && (
            <span className="flex items-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Actualisation...
            </span>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map(({ title, value, icon: Icon, loading, route }) => (
            <Card key={title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "—" : (value ?? 0)}
                </div>
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs text-muted-foreground"
                  onClick={() => navigate(route)}
                >
                  Voir la liste
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Derniers biens</CardTitle>
              <CardDescription>
                Les {recentProperties.length} biens les plus récemment ajoutés
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingProperties ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                </div>
              ) : recentProperties.length === 0 ? (
                <p className="text-sm text-gray-500 py-8 text-center">
                  Aucun bien enregistré pour le moment.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentProperties.map((property) => (
                    <button
                      key={property.id}
                      type="button"
                      onClick={() =>
                        navigate(ADMIN_ROUTES.propertyDetail(property.id))
                      }
                      className="w-full flex justify-between items-center text-left hover:bg-gray-50 rounded-md p-2 -m-2"
                    >
                      <div>
                        <p className="text-sm font-medium">{property.title}</p>
                        <p className="text-xs text-gray-500">
                          {property.city} • {property.type} •{" "}
                          {property.operationType}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCurrency(property.price)}
                        </p>
                        <Badge variant="outline" className="text-[10px]">
                          {property.status}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Demandes de maintenance</CardTitle>
              <CardDescription>Dernières demandes des locataires</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingRequests ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                </div>
              ) : recentRequests.length === 0 ? (
                <p className="text-sm text-gray-500 py-8 text-center">
                  Aucune demande de maintenance.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentRequests.map((request) => (
                    <button
                      key={request.id}
                      type="button"
                      onClick={() =>
                        navigate(ADMIN_ROUTES.maintenanceDetail(request.id))
                      }
                      className="w-full flex justify-between items-center text-left hover:bg-gray-50 rounded-md p-2 -m-2"
                    >
                      <div className="flex items-start space-x-4">
                        <div className="bg-gray-100 p-2 rounded-full">
                          <List className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{request.title}</p>
                          <p className="text-xs text-gray-500">
                            {formatDate(request.createdAt)}
                          </p>
                        </div>
                      </div>
                      <Badge
                        className={
                          request.priority === "urgent"
                            ? "bg-red-100 text-red-800"
                            : "bg-blue-100 text-blue-800"
                        }
                      >
                        {request.priority}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Nouveaux clients</CardTitle>
              <CardDescription>Derniers clients enregistrés</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingClients ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                </div>
              ) : recentClients.length === 0 ? (
                <p className="text-sm text-gray-500 py-8 text-center">
                  Aucun client enregistré.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentClients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() =>
                        navigate(ADMIN_ROUTES.clientDetail(client.id))
                      }
                      className="w-full flex items-center space-x-3 text-left hover:bg-gray-50 rounded-md p-2 -m-2"
                    >
                      <Avatar>
                        <AvatarFallback>
                          {initials(client.firstName, client.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {client.firstName} {client.lastName}
                        </p>
                        <p className="text-xs text-gray-500">{client.status}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Encaissements</CardTitle>
              <CardDescription>
                Somme des {paidInvoices.length} factures réglées
                {invoices && invoices.total > paidInvoices.length
                  ? ` sur ${invoices.total} au total`
                  : ""}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingInvoices ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                </div>
              ) : (
                <div className="text-2xl font-bold">
                  {formatCurrency(collectedRevenue)}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Locataires récents</CardTitle>
              <CardDescription>Derniers baux enregistrés</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingTenants ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                </div>
              ) : recentTenants.length === 0 ? (
                <p className="text-sm text-gray-500 py-8 text-center">
                  Aucun locataire enregistré.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentTenants.map((tenant) => (
                    <button
                      key={tenant.id}
                      type="button"
                      onClick={() =>
                        navigate(ADMIN_ROUTES.tenantDetail(tenant.id))
                      }
                      className="w-full flex justify-between items-center text-left hover:bg-gray-50 rounded-md p-2 -m-2"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {tenant.firstName} {tenant.lastName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {tenant.property?.title ?? "Bien non spécifié"}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        {tenant.status}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;

// Referenced so the import of the envelope type is not dropped by tooling; the
// concrete slices above already narrow each response.
export type DashboardPageResponse<T> = PaginatedResponse<T>;
