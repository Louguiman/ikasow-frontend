import { MapPin, Home, Bed, Bath, Maximize, Mail, Phone, Building } from "lucide-react";
import { PublicPropertyDetail } from "@/store/api/publicApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface PropertyDetailsProps {
  property: PublicPropertyDetail;
}

const PropertyDetails = ({ property }: PropertyDetailsProps) => {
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
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <Badge variant="secondary" className="text-base px-3 py-1">
            {propertyType}
          </Badge>
          <div className="text-3xl md:text-4xl font-bold text-primary">
            {formattedPrice}
          </div>
        </div>
        
        <h1 className="text-2xl md:text-3xl font-bold mb-3">{property.title}</h1>
        
        <div className="flex items-center text-gray-600">
          <MapPin className="h-5 w-5 mr-2 flex-shrink-0" />
          <span className="text-lg">
            {property.address}, {property.city} {property.postalCode}
          </span>
        </div>
      </div>

      <Separator />

      {/* Key Features */}
      <Card>
        <CardHeader>
          <CardTitle>Key Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {property.rooms > 0 && (
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                <Home className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">{property.rooms}</span>
                <span className="text-sm text-gray-600">Rooms</span>
              </div>
            )}
            {property.bedrooms > 0 && (
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                <Bed className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">{property.bedrooms}</span>
                <span className="text-sm text-gray-600">Bedrooms</span>
              </div>
            )}
            {property.bathrooms > 0 && (
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                <Bath className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">{property.bathrooms}</span>
                <span className="text-sm text-gray-600">Bathrooms</span>
              </div>
            )}
            {property.size > 0 && (
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                <Maximize className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">{property.size}</span>
                <span className="text-sm text-gray-600">m²</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 whitespace-pre-line leading-relaxed">
            {property.description}
          </p>
        </CardContent>
      </Card>

      {/* Agency Information */}
      {property.agency && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Listed by {property.agency.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {property.agency.logo && (
                <div className="mb-4">
                  <img
                    src={property.agency.logo}
                    alt={`${property.agency.name} logo`}
                    className="h-16 object-contain"
                  />
                </div>
              )}
              
              {property.agency.email && (
                <div className="flex items-center gap-3 text-gray-700">
                  <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                  <a 
                    href={`mailto:${property.agency.email}`}
                    className="hover:text-primary transition-colors"
                  >
                    {property.agency.email}
                  </a>
                </div>
              )}
              
              {property.agency.phone && (
                <div className="flex items-center gap-3 text-gray-700">
                  <Phone className="h-5 w-5 text-primary flex-shrink-0" />
                  <a 
                    href={`tel:${property.agency.phone}`}
                    className="hover:text-primary transition-colors"
                  >
                    {property.agency.phone}
                  </a>
                </div>
              )}
              
              {property.agency.address && (
                <div className="flex items-center gap-3 text-gray-700">
                  <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>{property.agency.address}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PropertyDetails;
