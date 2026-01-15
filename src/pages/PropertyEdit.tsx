import React from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PropertyForm from "@/components/property/PropertyForm";
import { Loader2 } from "lucide-react";
import { useGetPropertyByIdQuery } from "@/store/api/propertiesApi";

const PropertyEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Use RTK Query to fetch property
  const {
    data: property,
    isLoading,
    error,
  } = useGetPropertyByIdQuery(id || '', {
    skip: !id,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement du bien immobilier...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !property) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce bien immobilier n'a pas pu être trouvé ou vous n'êtes pas autorisé
          à le modifier.
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PropertyForm initialData={property} isEditing={true} />
      </div>
    </DashboardLayout>
  );
};

export default PropertyEdit;
