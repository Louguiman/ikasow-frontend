import { Link } from "react-router-dom";
import { MapPin, Home, Bed, Bath, Maximize } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicProperty } from "@/store/api/publicApi";
import LazyImage from "@/components/ui/lazy-image";

interface PublicPropertyCardProps {
  property: PublicProperty;
}

const PublicPropertyCard = ({ property }: PublicPropertyCardProps) => {
  // Get primary image or first image
  const primaryImage = property.images.find((img) => img.isPrimary) || property.images[0];
  const imageUrl = primaryImage?.url || "/placeholder.svg";
  const imageAlt = primaryImage?.altText || `${property.title} - Property Image`;

  // Format price with currency
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(property.price);

  // Capitalize property type
  const propertyType = property.type.charAt(0).toUpperCase() + property.type.slice(1);

  return (
    <Link to={`/properties/${property.slug}`} className="block group">
      <Card className="overflow-hidden h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        {/* Property Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          <LazyImage
            src={imageUrl}
            alt={imageAlt}
            className="transition-transform duration-300 group-hover:scale-105"
          />
          {/* Property Type Badge */}
          <Badge className="absolute top-3 left-3 bg-white/90 text-gray-900 hover:bg-white z-10">
            {propertyType}
          </Badge>
        </div>

        <CardContent className="p-4">
          {/* Price */}
          <div className="text-2xl font-bold text-primary mb-2">{formattedPrice}</div>

          {/* Title */}
          <h3 className="text-lg font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {property.title}
          </h3>

          {/* Location */}
          <div className="flex items-center text-sm text-gray-600 mb-3">
            <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
            <span className="truncate">{property.city}</span>
          </div>

          {/* Property Details */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            {property.rooms > 0 && (
              <div className="flex items-center gap-1">
                <Home className="h-4 w-4" />
                <span>{property.rooms}</span>
              </div>
            )}
            {property.bedrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bed className="h-4 w-4" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.size > 0 && (
              <div className="flex items-center gap-1">
                <Maximize className="h-4 w-4" />
                <span>{property.size} m²</span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0">
          {/* Description Preview */}
          <p className="text-sm text-gray-600 line-clamp-2">{property.description}</p>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default PublicPropertyCard;
