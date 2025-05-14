
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building, MapPin } from 'lucide-react';

export interface PropertyProps {
  id: string;
  title: string;
  address: string;
  city: string;
  price: number;
  type: string;
  status: string;
  area: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
}

const PropertyCard: React.FC<{ property: PropertyProps }> = ({ property }) => {
  const formatPrice = (price: number) => {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'À Louer':
        return 'bg-blue-100 text-blue-800';
      case 'À Vendre':
        return 'bg-green-100 text-green-800';
      case 'Loué':
        return 'bg-purple-100 text-purple-800';
      case 'Vendu':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={property.imageUrl || "https://via.placeholder.com/400x200?text=Immobilier"} 
          alt={property.title}
          className="w-full h-full object-cover transition-transform hover:scale-105 duration-300"
        />
        <Badge 
          className={`absolute top-3 right-3 ${getStatusColor(property.status)}`}
        >
          {property.status}
        </Badge>
      </div>
      
      <CardHeader className="pb-2">
        <div>
          <h3 className="text-lg font-semibold truncate">{property.title}</h3>
          <p className="text-muted-foreground text-sm flex items-center mt-1">
            <MapPin className="h-3.5 w-3.5 mr-1" /> {property.city}
          </p>
        </div>
        <p className="text-lg font-bold text-immomali-blue mt-1">{formatPrice(property.price)}</p>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded">
            <span className="text-gray-500">Surface</span>
            <span className="font-medium">{property.area} m²</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded">
            <span className="text-gray-500">Chambres</span>
            <span className="font-medium">{property.bedrooms}</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded">
            <span className="text-gray-500">SDB</span>
            <span className="font-medium">{property.bathrooms}</span>
          </div>
        </div>
        
        <div className="mt-3 flex items-center">
          <Building className="h-4 w-4 mr-1 text-gray-500" />
          <span className="text-sm text-gray-500">{property.type}</span>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between">
        <Button variant="outline" size="sm">Détails</Button>
        <Button size="sm">Contacter</Button>
      </CardFooter>
    </Card>
  );
};

export default PropertyCard;
