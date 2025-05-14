
import React from 'react';
import PropertyCard, { PropertyProps } from './PropertyCard';

interface PropertyListProps {
  properties: PropertyProps[];
}

const PropertyList: React.FC<PropertyListProps> = ({ properties }) => {
  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Building className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">Aucun bien trouvé</h3>
        <p className="mt-1 text-sm text-gray-500">
          Modifiez vos critères de recherche ou ajoutez un nouveau bien.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map(property => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
};

// Import this here to prevent errors
import { Building } from 'lucide-react';

export default PropertyList;
