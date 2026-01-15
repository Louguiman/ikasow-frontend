import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ClientList from "@/components/client/ClientList";
import { Button } from "@/components/ui/button";
import { Plus, Search, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { useGetClientsQuery } from "@/store/api/clientsApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";

const ClientsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 20;

  // Build filters object for RTK Query
  const filters = {
    page,
    limit,
    ...(filter !== "all" && { status: filter }),
    ...(searchTerm && { search: searchTerm }),
  };

  // Use RTK Query to fetch clients
  const {
    data,
    isLoading,
    error,
  } = useGetClientsQuery(filters);

  // Transform API data to match ClientProps interface
  const clients = (data?.data || []).map(client => ({
    id: client.id,
    first_name: client.firstName,
    last_name: client.lastName,
    email: client.email,
    phone: client.phone,
    address: client.city ? `${client.city}${client.postalCode ? ', ' + client.postalCode : ''}` : undefined,
    status: client.status,
    created_at: client.createdAt,
  }));

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reset to first page
  };

  const handleTabChange = (value: string) => {
    setFilter(value);
    setPage(1); // Reset to first page
  };

  const handleAddClient = () => {
    navigate("/clients/new");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Gestion des Clients
          </h1>
          <PermissionGate
            allowedRoles={[
              UserRole.PLATFORM_ADMIN,
              UserRole.ADMIN,
              UserRole.AGENT,
            ]}
          >
            <Button onClick={handleAddClient}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter un client
            </Button>
          </PermissionGate>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher un client..."
              className="pl-10 w-full md:w-80"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        <Tabs
          defaultValue="all"
          className="w-full"
          onValueChange={handleTabChange}
          value={filter}
        >
          <TabsList className="w-full md:w-auto grid grid-cols-4 md:inline-flex">
            <TabsTrigger value="all">Tous</TabsTrigger>
            <TabsTrigger value="Actif">Actifs</TabsTrigger>
            <TabsTrigger value="Prospect">Prospects</TabsTrigger>
            <TabsTrigger value="Ancien">Anciens</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-6 space-y-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
                <span className="ml-2 text-ikasow-blue">
                  Chargement des clients...
                </span>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-md">
                {(() => {
                  if ('status' in error && error.status === 403) {
                    return "Vous n'avez pas les permissions nécessaires pour accéder aux clients.";
                  }
                  return "Une erreur est survenue lors du chargement des clients. Veuillez réessayer ultérieurement.";
                })()}
              </div>
            ) : (
              <>
                <ClientList clients={clients || []} />

                {/* Pagination */}
                {data && data.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-500">
                      Page {data.page} sur {data.totalPages} ({data.total} clients au total)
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
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ClientsPage;
