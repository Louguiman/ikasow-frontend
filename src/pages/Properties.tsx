
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PropertyList from '@/components/property/PropertyList';
import PropertyFilters from '@/components/property/PropertyFilters';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { PropertyProps } from '@/components/property/PropertyCard';

const PropertiesPage: React.FC = () => {
  const [filters, setFilters] = useState({});

  // Mock data for properties
  const mockProperties: PropertyProps[] = [
    {
      id: '1',
      title: 'Appartement Lumineux avec Vue',
      address: '123 Avenue des Champs',
      city: 'Paris',
      price: 250000,
      type: 'Appartement',
      status: 'À Vendre',
      area: 75,
      bedrooms: 2,
      bathrooms: 1,
      imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '2',
      title: 'Maison Familiale avec Jardin',
      address: '45 Rue du Commerce',
      city: 'Lyon',
      price: 450000,
      type: 'Maison',
      status: 'À Vendre',
      area: 120,
      bedrooms: 4,
      bathrooms: 2,
      imageUrl: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '3',
      title: 'Studio Centre-Ville',
      address: '8 Place de la République',
      city: 'Bordeaux',
      price: 850,
      type: 'Studio',
      status: 'À Louer',
      area: 35,
      bedrooms: 0,
      bathrooms: 1,
      imageUrl: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '4',
      title: 'Loft Design Industriel',
      address: '17 Quai des Arts',
      city: 'Marseille',
      price: 1200,
      type: 'Loft',
      status: 'À Louer',
      area: 90,
      bedrooms: 1,
      bathrooms: 1,
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '5',
      title: 'Villa avec Piscine',
      address: '28 Avenue du Soleil',
      city: 'Nice',
      price: 780000,
      type: 'Villa',
      status: 'À Vendre',
      area: 220,
      bedrooms: 5,
      bathrooms: 3,
      imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '6',
      title: 'Bureau Moderne Centre d\'Affaires',
      address: '123 Boulevard des Entreprises',
      city: 'Nantes',
      price: 1800,
      type: 'Bureau',
      status: 'À Louer',
      area: 150,
      bedrooms: 0,
      bathrooms: 2,
      imageUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
    console.log('Filters applied:', newFilters);
    // In a real app, this would filter the properties
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Biens Immobiliers</h1>
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Ajouter un bien
          </Button>
        </div>
        
        <PropertyFilters onFilterChange={handleFilterChange} />
        
        <PropertyList properties={mockProperties} />
      </div>
    </DashboardLayout>
  );
};

export default PropertiesPage;
