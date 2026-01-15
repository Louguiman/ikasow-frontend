import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building,
  MapPin,
  Bed,
  Bath,
  Square,
  Heart,
  Camera,
  Video,
  Star,
} from "lucide-react";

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
  hasVideo?: boolean;
  amenities?: string[];
  rating?: number;
  reviewCount?: number;
}

const PropertyCard: React.FC<{ property: PropertyProps }> = ({ property }) => {
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return (
      price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") +
      (property.status.includes("Louer") ? " €/mois" : " €")
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "À Louer":
        return "bg-blue-100 text-blue-800";
      case "À Vendre":
        return "bg-green-100 text-green-800";
      case "Loué":
        return "bg-purple-100 text-purple-800";
      case "Vendu":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg group">
      <div className="relative h-48 overflow-hidden">
        <img
          src={
            property.imageUrl ||
            "https://via.placeholder.com/400x200?text=Immobilier"
          }
          alt={property.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
        />
        <Badge
          className={`absolute top-3 right-3 ${getStatusColor(
            property.status
          )}`}
        >
          {property.status}
        </Badge>

        {/* Media indicators */}
        <div className="absolute bottom-3 left-3 flex space-x-2">
          <Badge className="bg-black/70 text-white hover:bg-black/80">
            <Camera className="h-3.5 w-3.5 mr-1" /> 8
          </Badge>

          {property.hasVideo && (
            <Badge className="bg-ikasow-blue/80 text-white hover:bg-ikasow-blue">
              <Video className="h-3.5 w-3.5 mr-1" /> Vidéo
            </Badge>
          )}
        </div>

        {/* Favorite button */}
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-3 left-3 h-8 w-8 rounded-full bg-white/80 hover:bg-white text-gray-700 hover:text-red-500"
        >
          <Heart className="h-4 w-4" />
        </Button>
      </div>

      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <h3
              className="text-lg font-semibold truncate cursor-pointer hover:text-ikasow-blue transition-colors"
              onClick={() => navigate(`/admin/properties/${property.id}`)}
            >
              {property.title}
            </h3>
            <p className="text-muted-foreground text-sm flex items-center mt-1">
              <MapPin className="h-3.5 w-3.5 mr-1" /> {property.city}
            </p>
          </div>
          {property.rating && (
            <div className="flex items-center bg-amber-50 px-2 py-1 rounded">
              <Star className="h-3.5 w-3.5 mr-1 text-amber-500 fill-amber-500" />
              <span className="text-sm font-medium text-amber-700">
                {property.rating}
              </span>
            </div>
          )}
        </div>
        <p className="text-lg font-bold text-ikasow-blue mt-2">
          {formatPrice(property.price)}
        </p>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded">
            <Square className="h-4 w-4 mb-1 text-gray-500" />
            <span className="text-gray-500">Surface</span>
            <span className="font-medium">{property.area} m²</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded">
            <Bed className="h-4 w-4 mb-1 text-gray-500" />
            <span className="text-gray-500">Chambres</span>
            <span className="font-medium">{property.bedrooms}</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded">
            <Bath className="h-4 w-4 mb-1 text-gray-500" />
            <span className="text-gray-500">SDB</span>
            <span className="font-medium">{property.bathrooms}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center">
          <Building className="h-4 w-4 mr-1 text-gray-500" />
          <span className="text-sm text-gray-500">{property.type}</span>
        </div>

        {/* Amenities */}
        {property.amenities && property.amenities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {property.amenities.slice(0, 3).map((amenity, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-gray-100 text-gray-700"
              >
                {amenity}
              </Badge>
            ))}
            {property.amenities.length > 3 && (
              <Badge variant="outline" className="text-gray-500">
                +{property.amenities.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Reviews indicator */}
        {property.reviewCount && (
          <div className="mt-3 text-sm text-gray-500">
            <span className="text-ikasow-blue font-medium">
              {property.reviewCount}
            </span>{" "}
            avis
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/admin/properties/${property.id}`)}
        >
          Détails
        </Button>
        <Button size="sm" className="bg-ikasow-blue hover:bg-ikasow-navy">
          Contacter
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PropertyCard;
