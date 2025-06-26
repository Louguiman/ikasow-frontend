import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PropertyList from "@/components/property/PropertyList";
import PropertyFilters from "@/components/property/PropertyFilters";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { PropertyProps } from "@/components/property/PropertyCard";
import { fetchProperties } from "@/lib/api/properties";
import { useQuery } from "@tanstack/react-query";

const PropertiesPage: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({});

  // Use React Query to fetch properties
  const {
    data: properties,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["properties", filters],
    queryFn: () => fetchProperties(filters),
  });

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  const handleAddProperty = () => {
    navigate("/properties/new");
  };

  return (
    <>
      <Helmet>
        <title>Biens Immobiliers à louer & vendre - IKASOW</title>
        <meta
          name="description"
          content="Découvrez tous les biens immobiliers disponibles à la location et à la vente sur IKASOW. Filtrez par type, emplacement, prix et plus encore."
        />
        <meta
          property="og:title"
          content="Biens Immobiliers à louer & vendre - IKASOW"
        />
        <meta
          property="og:description"
          content="Découvrez tous les biens immobiliers disponibles à la location et à la vente sur IKASOW. Filtrez par type, emplacement, prix et plus encore."
        />
        <meta property="og:url" content="https://ikasow.com/properties" />
      </Helmet>
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">
              Biens Immobiliers
            </h1>
            <Button onClick={handleAddProperty}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter un bien
            </Button>
          </div>

          <PropertyFilters onFilterChange={handleFilterChange} />

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
              <span className="ml-2 text-ikasow-blue">
                Chargement des biens...
              </span>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-700 p-4 rounded-md">
              Une erreur est survenue lors du chargement des biens immobiliers.
              Veuillez réessayer ultérieurement.
            </div>
          ) : (
            <PropertyList properties={properties || []} />
          )}
        </div>
      </DashboardLayout>
    </>
  );
};

export default PropertiesPage;
