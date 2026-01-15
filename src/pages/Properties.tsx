import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PropertyList from "@/components/property/PropertyList";
import PropertyFilters from "@/components/property/PropertyFilters";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { show403Toast, showErrorToast } from "@/lib/errorHandling";

const PropertiesPage: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
  });

  // Use RTK Query to fetch properties
  const {
    data,
    isLoading,
    error,
  } = useGetPropertiesQuery(filters);

  // Transform API data to match PropertyProps interface
  const properties = (data?.data || []).map(property => ({
    id: property.id,
    title: property.title,
    address: property.address,
    city: property.city,
    price: property.price,
    type: property.type,
    status: property.status,
    area: property.size, // Map size to area
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    imageUrl: '', // Will be handled by PropertyCard with placeholder
    hasVideo: false,
    amenities: [],
    rating: undefined,
    reviewCount: undefined,
  }));

  const handleFilterChange = (newFilters: any) => {
    setFilters({
      ...filters,
      ...newFilters,
      page: 1, // Reset to first page when filters change
    });
  };

  const handleAddProperty = () => {
    navigate("/admin/properties/new");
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
            <PermissionGate
              allowedRoles={[
                UserRole.PLATFORM_ADMIN,
                UserRole.ADMIN,
                UserRole.AGENT,
              ]}
            >
              <Button onClick={handleAddProperty}>
                <Plus className="mr-2 h-4 w-4" /> Ajouter un bien
              </Button>
            </PermissionGate>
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
              {(() => {
                // Handle 403 errors specifically
                if ('status' in error && error.status === 403) {
                  return "Vous n'avez pas les permissions nécessaires pour accéder aux biens immobiliers.";
                }
                return "Une erreur est survenue lors du chargement des biens immobiliers. Veuillez réessayer ultérieurement.";
              })()}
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
