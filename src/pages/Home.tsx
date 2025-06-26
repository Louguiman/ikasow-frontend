import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PropertyCard from "@/components/property/PropertyCard";
import {
  Search,
  MapPin,
  TrendingUp,
  Home as HomeIcon,
  Heart,
  Building,
  User,
  Star,
  Phone,
  ArrowRight,
  Camera,
  Video,
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";

// Mock data
import { PropertyProps } from "@/components/property/PropertyCard";

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [priceRange, setPriceRange] = useState("all");

  // Mock data for properties
  const mockProperties: PropertyProps[] = [
    {
      id: "1",
      title: "Appartement Lumineux avec Vue",
      address: "123 Avenue des Champs",
      city: "Paris",
      price: 250000,
      type: "Appartement",
      status: "À Vendre",
      area: 75,
      bedrooms: 2,
      bathrooms: 1,
      imageUrl:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "2",
      title: "Maison Familiale avec Jardin",
      address: "45 Rue du Commerce",
      city: "Lyon",
      price: 450000,
      type: "Maison",
      status: "À Vendre",
      area: 120,
      bedrooms: 4,
      bathrooms: 2,
      imageUrl:
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "3",
      title: "Studio Centre-Ville",
      address: "8 Place de la République",
      city: "Bordeaux",
      price: 850,
      type: "Studio",
      status: "À Louer",
      area: 35,
      bedrooms: 0,
      bathrooms: 1,
      imageUrl:
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "4",
      title: "Loft Design Industriel",
      address: "17 Quai des Arts",
      city: "Marseille",
      price: 1200,
      type: "Loft",
      status: "À Louer",
      area: 90,
      bedrooms: 1,
      bathrooms: 1,
      imageUrl:
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "5",
      title: "Villa avec Piscine",
      address: "28 Avenue du Soleil",
      city: "Nice",
      price: 780000,
      type: "Villa",
      status: "À Vendre",
      area: 220,
      bedrooms: 5,
      bathrooms: 3,
      imageUrl:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "6",
      title: "Bureau Moderne Centre d'Affaires",
      address: "123 Boulevard des Entreprises",
      city: "Nantes",
      price: 1800,
      type: "Bureau",
      status: "À Louer",
      area: 150,
      bedrooms: 0,
      bathrooms: 2,
      imageUrl:
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
    },
  ];

  // Trending properties (first 3)
  const trendingProperties = mockProperties.slice(0, 3);

  // For Sale properties
  const forSaleProperties = mockProperties.filter(
    (p) => p.status === "À Vendre"
  );

  // For Rent properties
  const forRentProperties = mockProperties.filter(
    (p) => p.status === "À Louer"
  );

  // Most viewed properties (we'll use the last 3 for this mock)
  const mostViewedProperties = mockProperties.slice(3, 6);

  // Mock data for agencies
  const topAgencies = [
    {
      id: "1",
      name: "Immobilier Prestige",
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=300&q=80",
      city: "Paris",
      rating: 4.8,
      propertiesCount: 145,
    },
    {
      id: "2",
      name: "Lyon Habitat",
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=300&q=80",
      city: "Lyon",
      rating: 4.7,
      propertiesCount: 98,
    },
    {
      id: "3",
      name: "Côte d'Azur Properties",
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=300&q=80",
      city: "Nice",
      rating: 4.9,
      propertiesCount: 116,
    },
  ];

  // Mock data for agents
  const topAgents = [
    {
      id: "1",
      name: "Sophie Martin",
      photo:
        "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=300&q=80",
      agency: "Immobilier Prestige",
      city: "Paris",
      rating: 4.9,
      salesCount: 32,
    },
    {
      id: "2",
      name: "Thomas Dubois",
      photo:
        "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=300&q=80",
      agency: "Lyon Habitat",
      city: "Lyon",
      rating: 4.8,
      salesCount: 27,
    },
    {
      id: "3",
      name: "Claire Leroy",
      photo:
        "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=300&q=80",
      agency: "Côte d'Azur Properties",
      city: "Nice",
      rating: 4.7,
      salesCount: 24,
    },
  ];

  // Popular cities
  const popularCities = [
    {
      name: "Paris",
      image:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
      propertiesCount: 256,
    },
    {
      name: "Lyon",
      image:
        "https://images.unsplash.com/photo-1529333166437-7cea30f20a5d?auto=format&fit=crop&w=600&q=80",
      propertiesCount: 183,
    },
    {
      name: "Marseille",
      image:
        "https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?auto=format&fit=crop&w=600&q=80",
      propertiesCount: 147,
    },
    {
      name: "Bordeaux",
      image:
        "https://images.unsplash.com/photo-1589122758399-7e3a95718d1c?auto=format&fit=crop&w=600&q=80",
      propertiesCount: 125,
    },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/properties");
  };

  return (
    <DashboardLayout>
      <div className="space-y-10">
        {/* Search Banner */}
        <section className="relative rounded-xl overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80"
              alt="Real Estate"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>
          </div>

          <div className="relative p-8 md:p-12 lg:p-16">
            <div className="max-w-3xl">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Trouvez la propriété idéale
              </h1>
              <p className="text-lg text-white/90 mb-8">
                Parcourez notre large sélection de propriétés à vendre et à
                louer dans toute la France
              </p>

              <div className="bg-white p-4 rounded-lg shadow-lg">
                <form
                  onSubmit={handleSearch}
                  className="grid grid-cols-1 md:grid-cols-4 gap-4"
                >
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Ville, région ou code postal"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  </div>

                  <div>
                    <select
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                    >
                      <option value="all">Type de bien</option>
                      <option value="apartment">Appartement</option>
                      <option value="house">Maison</option>
                      <option value="villa">Villa</option>
                      <option value="office">Bureau</option>
                      <option value="land">Terrain</option>
                    </select>
                  </div>

                  <div>
                    <select
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                    >
                      <option value="all">Prix</option>
                      <option value="0-100000">Moins de 100 000 €</option>
                      <option value="100000-200000">
                        100 000 € - 200 000 €
                      </option>
                      <option value="200000-500000">
                        200 000 € - 500 000 €
                      </option>
                      <option value="500000-1000000">
                        500 000 € - 1 000 000 €
                      </option>
                      <option value="1000000+">Plus de 1 000 000 €</option>
                    </select>
                  </div>

                  <Button type="submit" className="bg-ikasow-blue">
                    <Search className="h-4 w-4 mr-2" /> Rechercher
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Trending Properties */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <TrendingUp className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">Biens en Tendance</h2>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/properties")}
              className="text-ikasow-blue"
            >
              Voir tout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {trendingProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </section>

        {/* Popular Cities */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <MapPin className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">Découvrez par ville</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {popularCities.map((city, index) => (
              <div
                key={index}
                className="relative rounded-lg overflow-hidden group cursor-pointer"
                onClick={() => navigate("/properties")}
              >
                <div className="aspect-w-4 aspect-h-3">
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-4">
                  <h3 className="text-xl font-bold text-white">{city.name}</h3>
                  <p className="text-white/80">
                    {city.propertiesCount} propriétés
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* For Sale */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <HomeIcon className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">À Vendre</h2>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/properties")}
              className="text-ikasow-blue"
            >
              Voir tout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <Carousel className="w-full">
            <CarouselContent>
              {forSaleProperties.map((property) => (
                <CarouselItem
                  key={property.id}
                  className="md:basis-1/2 lg:basis-1/3 pl-4"
                >
                  <PropertyCard property={property} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="hidden md:flex">
              <CarouselPrevious className="left-0" />
              <CarouselNext className="right-0" />
            </div>
          </Carousel>
        </section>

        {/* For Rent */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <HomeIcon className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">À Louer</h2>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/properties")}
              className="text-ikasow-blue"
            >
              Voir tout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <Carousel className="w-full">
            <CarouselContent>
              {forRentProperties.map((property) => (
                <CarouselItem
                  key={property.id}
                  className="md:basis-1/2 lg:basis-1/3 pl-4"
                >
                  <PropertyCard property={property} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="hidden md:flex">
              <CarouselPrevious className="left-0" />
              <CarouselNext className="right-0" />
            </div>
          </Carousel>
        </section>

        {/* Most Viewed */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Heart className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">Les Plus Consultés</h2>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/properties")}
              className="text-ikasow-blue"
            >
              Voir tout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {mostViewedProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </section>

        {/* Top Agencies */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Building className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">Top Agences</h2>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/agencies")}
              className="text-ikasow-blue"
            >
              Voir tout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {topAgencies.map((agency) => (
              <Card
                key={agency.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
              >
                <CardContent className="p-0">
                  <div className="flex items-center p-6">
                    <div className="w-16 h-16 rounded-full overflow-hidden mr-4 border">
                      <img
                        src={agency.logo}
                        alt={agency.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{agency.name}</h3>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <MapPin className="h-3.5 w-3.5 mr-1" />
                        <span>{agency.city}</span>
                      </div>
                      <div className="flex items-center mt-2">
                        <div className="flex items-center text-amber-400 mr-3">
                          <Star className="h-4 w-4 mr-1 fill-current" />
                          <span className="text-gray-700">{agency.rating}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {agency.propertiesCount} propriétés
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t p-4 flex justify-between items-center bg-gray-50">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-ikasow-blue"
                    >
                      Voir le profil
                    </Button>
                    <Button size="sm" className="bg-ikasow-blue">
                      <Phone className="h-4 w-4 mr-1" /> Contacter
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Top Agents */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <User className="h-6 w-6 text-ikasow-gold mr-2" />
              <h2 className="text-2xl font-bold">Top Agents</h2>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/agents")}
              className="text-ikasow-blue"
            >
              Voir tout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {topAgents.map((agent) => (
              <Card
                key={agent.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
              >
                <CardContent className="p-0">
                  <div className="flex items-center p-6">
                    <div className="w-16 h-16 rounded-full overflow-hidden mr-4 border">
                      <img
                        src={agent.photo}
                        alt={agent.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{agent.name}</h3>
                      <p className="text-sm text-gray-500">{agent.agency}</p>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <MapPin className="h-3.5 w-3.5 mr-1" />
                        <span>{agent.city}</span>
                      </div>
                      <div className="flex items-center mt-2">
                        <div className="flex items-center text-amber-400 mr-3">
                          <Star className="h-4 w-4 mr-1 fill-current" />
                          <span className="text-gray-700">{agent.rating}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {agent.salesCount} ventes
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t p-4 flex justify-between items-center bg-gray-50">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-ikasow-blue"
                    >
                      Voir le profil
                    </Button>
                    <Button size="sm" className="bg-ikasow-blue">
                      <Phone className="h-4 w-4 mr-1" /> Contacter
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default HomePage;
