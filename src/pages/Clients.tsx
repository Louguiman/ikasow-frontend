import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ClientList from "@/components/client/ClientList";
import { Button } from "@/components/ui/button";
import { Plus, Search, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { fetchTenants } from "@/lib/api/tenants";
import { useQuery } from "@tanstack/react-query";

const ClientsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("tous");

  const {
    data: tenants,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["tenants", filter, searchTerm],
    queryFn: () => {
      const filters: Record<string, any> = {};
      if (filter !== "tous") {
        filters.status = filter;
      }
      if (searchTerm) {
        filters.search = searchTerm;
      }
      return fetchTenants(filters);
    },
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleTabChange = (value: string) => {
    setFilter(value);
  };

  const handleAddClient = () => {
    navigate("/clients/new");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Clients & Locataires
          </h1>
          <Button onClick={handleAddClient}>
            <Plus className="mr-2 h-4 w-4" /> Ajouter un client
          </Button>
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
          defaultValue="tous"
          className="w-full"
          onValueChange={handleTabChange}
        >
          <TabsList className="w-full md:w-auto grid grid-cols-4 md:inline-flex">
            <TabsTrigger value="tous">Tous</TabsTrigger>
            <TabsTrigger value="Actif">Locataires</TabsTrigger>
            <TabsTrigger value="Prospect">Prospects</TabsTrigger>
            <TabsTrigger value="Ancien">Anciens</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
                <span className="ml-2 text-ikasow-blue">
                  Chargement des clients...
                </span>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-md">
                Une erreur est survenue lors du chargement des clients. Veuillez
                réessayer ultérieurement.
              </div>
            ) : (
              <ClientList clients={tenants || []} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ClientsPage;
