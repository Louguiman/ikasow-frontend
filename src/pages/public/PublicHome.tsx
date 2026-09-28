import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { PUBLIC_ROUTES } from "@/lib/routes";
import {
  Search,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Star,
  Users,
  Compass,
  Phone,
  Mail,
  ShieldCheck,
  Zap
} from "lucide-react";
import PublicLayout from "@/components/layout/PublicLayout";
import FeaturedProperties from "@/components/property/FeaturedProperties";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useGetAgencyInfoQuery,
  useGetPublicAgentsQuery,
  useGetTopCitiesQuery
} from "@/store/api/publicApi";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const CityGrid = () => {
  const navigate = useNavigate();
  const { data: cities, isLoading } = useGetTopCitiesQuery(4);

  const getCityImage = (cityName: string, index: number) => {
    const images = [
      "https://images.unsplash.com/photo-1541339907198-e08756eaa150?auto=format&fit=crop&q=80&w=800", // Large
      "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&q=80&w=800", // Wide
      "https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&q=80&w=600", // Small 1
      "https://images.unsplash.com/photo-1449156006000-d2c048e74c67?auto=format&fit=crop&q=80&w=600", // Small 2
    ];
    return images[index] || images[0];
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-[600px]">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`bg-gray-100 animate-pulse rounded-[2rem] ${i === 1 ? "md:col-span-2 md:row-span-2" :
            i === 2 ? "md:col-span-2 md:row-span-1" :
              "md:col-span-1 md:row-span-1"
            }`} />
        ))}
      </div>
    );
  }

  if (!cities || cities.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-[600px]">
      {cities.map((city, index) => {
        const isMain = index === 0;
        const isWide = index === 1;

        return (
          <div
            key={city.name}
            onClick={() => navigate(`/properties?city=${encodeURIComponent(city.name)}`)}
            className={`relative rounded-[2rem] overflow-hidden group cursor-pointer transition-all duration-500 hover:shadow-2xl ${isMain ? "md:col-span-2 md:row-span-2" :
              isWide ? "md:col-span-2 md:row-span-1" :
                "md:col-span-1 md:row-span-1"
              }`}
          >
            <img
              src={getCityImage(city.name, index)}
              alt={city.name}
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:via-black/40 transition-all duration-500"></div>
            <div className={`${isMain ? 'bottom-10 left-10' : 'bottom-6 left-6'} absolute text-white transition-all duration-500 group-hover:translate-x-2`}>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-ikasow-gold" />
                <span className="text-sm font-bold uppercase tracking-widest text-ikasow-gold/80">Explorer</span>
              </div>
              <h3 className={`${isMain ? 'text-4xl' : 'text-2xl'} font-bold mb-1`}>{city.name}</h3>
              <p className="text-white/80 font-medium">
                <span className="text-ikasow-gold font-bold">{city.count}</span> Propriétés
              </p>
            </div>

            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="bg-white/20 backdrop-blur-md p-3 rounded-2xl border border-white/30">
                <ArrowRight className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const PublicHome = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { data: agencyInfo } = useGetAgencyInfoQuery();
  const { data: agents } = useGetPublicAgentsQuery();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/properties?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate(PUBLIC_ROUTES.properties);
    }
  };

  // Generate SEO metadata
  const agencyName = agencyInfo?.name || "IKASOW Real Estate";
  const seoTitle = `${agencyName} - Immobilier de Prestige & Gestion Locative`;
  const seoDescription = `Découvrez notre collection exclusive de biens immobiliers. Trouvez votre prochain foyer avec ${agencyName}. Expertise, transparence et accompagnement personnalisé.`;

  return (
    <PublicLayout
      agencyName={agencyInfo?.name}
      agencyLogo={agencyInfo?.logo}
      agencyEmail={agencyInfo?.email}
      agencyPhone={agencyInfo?.phone}
      agencyAddress={agencyInfo?.address}
      primaryColor={agencyInfo?.primaryColor}
      secondaryColor={agencyInfo?.secondaryColor}
    >
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content="immobilier, achat maison, location appartement, agence immobilière, prestige, gestion locative" />
      </Helmet>

      {/* Modern Hero Section */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/modern_luxury_property_hero_1768316909148.png"
            alt="Luxury Villa"
            className="w-full h-full object-cover scale-105 animate-slow-zoom"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 text-white">
          <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-left duration-1000">
            <Badge className="bg-ikasow-gold text-ikasow-blue px-4 py-1.5 text-sm font-semibold mb-4 border-none hover:bg-ikasow-gold/90">
              L'immobilier redéfini
            </Badge>

            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Trouvez le bien qui <br />
              <span className="text-ikasow-gold">vous ressemble</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-200 max-w-xl leading-relaxed">
              IKASOW vous accompagne dans chaque étape de votre projet immobilier.
              De la recherche à la signature, vivez une expérience d'exception.
            </p>

            {/* Premium Search Box */}
            <div className="pt-4 max-w-2xl">
              <form
                onSubmit={handleSearch}
                className="bg-white/10 backdrop-blur-xl p-2 rounded-2xl border border-white/20 shadow-2xl"
              >
                <div className="flex flex-col md:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-3 px-4 bg-white rounded-xl py-3">
                    <Search className="h-5 w-5 text-ikasow-blue" />
                    <Input
                      type="text"
                      placeholder="Où souhaitez-vous habiter ?"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-ikasow-blue placeholder:text-gray-400"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-ikasow-blue hover:bg-ikasow-navy text-white px-8 rounded-xl font-bold h-full h-[54px] transition-all hover:scale-[1.02]"
                  >
                    Rechercher
                  </Button>
                </div>
              </form>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-300">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-ikasow-gold" /> Villas de luxe</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-ikasow-gold" /> Appartements design</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-ikasow-gold" /> Terrains</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Stats Card (Desktop Only) */}
        <div className="hidden lg:block absolute bottom-12 right-12 z-20 animate-in fade-in slide-in-from-bottom duration-1000 delay-500">
          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white w-64 overflow-hidden shadow-2xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-ikasow-gold/20 p-2 rounded-lg">
                  <Star className="h-6 w-6 text-ikasow-gold fill-ikasow-gold" />
                </div>
                <div>
                  <p className="text-2xl font-bold">4.9/5</p>
                  <p className="text-xs text-gray-300">Satisfaction client</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-ikasow-gold w-[95%]"></div>
                </div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Excellence certifiée</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* City Mosaic Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="animate-in fade-in slide-in-from-bottom duration-700">
              <h2 className="text-3xl md:text-4xl font-bold text-ikasow-blue mb-3">Explorez par Ville</h2>
              <p className="text-gray-600 max-w-2xl text-lg">
                Découvrez nos propriétés d'exception dans les quartiers les plus prisés du Mali.
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate(PUBLIC_ROUTES.properties)}
              className="text-ikasow-blue font-bold gap-2 group"
            >
              Voir toutes les villes <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <CityGrid />
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-24 bg-white relative">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-ikasow-blue/5 rounded-2xl flex items-center justify-center">
                <Compass className="h-6 w-6 text-ikasow-blue" />
              </div>
              <h3 className="text-xl font-bold text-ikasow-blue">Expertise Locale</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Une connaissance approfondie du marché pour vous offrir les meilleures opportunités.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-ikasow-blue/5 rounded-2xl flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-ikasow-blue" />
              </div>
              <h3 className="text-xl font-bold text-ikasow-blue">Transaction Sécurisée</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Un accompagnement juridique et financier pour une sérénité totale durant vos achats.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-ikasow-blue/5 rounded-2xl flex items-center justify-center">
                <Users className="h-6 w-6 text-ikasow-blue" />
              </div>
              <h3 className="text-xl font-bold text-ikasow-blue">Suivi Personnalisé</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Un conseiller unique dédié à votre projet, disponible et à votre écoute 7j/7.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-ikasow-blue/5 rounded-2xl flex items-center justify-center">
                <Zap className="h-6 w-6 text-ikasow-blue" />
              </div>
              <h3 className="text-xl font-bold text-ikasow-blue">Digitalisation</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Visites virtuelles, signature électronique et espace client moderne et intuitif.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending / Recent Section */}
      <div className="bg-gray-50 py-16">
        <FeaturedProperties
          type="trending"
          limit={6}
          title="Dernières Annonces"
          subtitle="Explorez nos biens les plus récents et trouvez la perle rare."
          showViewAll={true}
        />
      </div>

      {/* Rentals Section */}
      <div className="bg-white py-16">
        <FeaturedProperties
          type="rentals"
          limit={3}
          title="À Louer"
          subtitle="Découvrez notre sélection de maisons et appartements disponibles à la location."
          showViewAll={true}
        />
      </div>

      {/* Stats Section with Glassmorphism */}
      <section className="py-20 relative overflow-hidden bg-ikasow-blue">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-ikasow-gold via-transparent to-transparent"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-white">500+</p>
              <p className="text-ikasow-gold font-medium uppercase text-xs tracking-widest">Biens vendus</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-white">1200</p>
              <p className="text-ikasow-gold font-medium uppercase text-xs tracking-widest">Clients heureux</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-white">15+</p>
              <p className="text-ikasow-gold font-medium uppercase text-xs tracking-widest">Années d'expertise</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-white">24h</p>
              <p className="text-ikasow-gold font-medium uppercase text-xs tracking-widest">Réponse garantie</p>
            </div>
          </div>
        </div>
      </section>

      {/* Sales Section */}
      <div className="bg-white py-16">
        <FeaturedProperties
          type="sales"
          limit={3}
          title="À Vendre"
          subtitle="Investissez dans l'avenir avec nos propriétés d'exception à la vente."
          showViewAll={true}
        />
      </div>

      {/* Agents Section */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-ikasow-blue mb-4">Nos Experts à votre service</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Une équipe passionnée et expérimentée pour vous accompagner dans tous vos projets immobiliers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {agents?.map((agent) => (
              <Card key={agent.id} className="border-none shadow-lg hover:shadow-xl transition-shadow rounded-[2rem] overflow-hidden group">
                <CardContent className="p-8 text-center">
                  <div className="relative inline-block mb-6">
                    <Avatar className="h-24 w-24 border-4 border-ikasow-gold shadow-inner">
                      <AvatarFallback className="bg-ikasow-blue text-white text-2xl font-bold">
                        {agent.firstName[0]}{agent.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 bg-ikasow-gold p-1.5 rounded-full shadow-lg">
                      <ShieldCheck className="h-4 w-4 text-ikasow-blue" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-ikasow-blue group-hover:text-ikasow-gold transition-colors">
                    {agent.firstName} {agent.lastName}
                  </h3>
                  <p className="text-sm font-medium text-gray-400 uppercase tracking-widest mb-4">
                    {agent.role === 'admin' ? 'Directeur d\'Agence' : 'Conseiller Immobilier'}
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button size="icon" variant="ghost" className="rounded-xl hover:bg-ikasow-blue/5 text-ikasow-blue">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="rounded-xl hover:bg-ikasow-blue/5 text-ikasow-blue">
                      <Mail className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="relative py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="bg-ikasow-gold/10 rounded-[3rem] p-12 md:p-20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-ikasow-gold opacity-10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-125 transition-transform duration-1000"></div>

            <div className="max-w-3xl relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold text-ikasow-blue mb-6">Prêt à trouver votre futur chez-vous ?</h2>
              <p className="text-lg text-gray-700 mb-10 max-w-xl">
                Que vous cherchiez à acheter, louer ou confier la gestion de votre bien,
                nos experts sont là pour concrétiser vos ambitions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  onClick={() => navigate(PUBLIC_ROUTES.properties)}
                  className="bg-ikasow-blue text-white px-8 h-14 rounded-2xl font-bold transition-all hover:bg-ikasow-navy hover:shadow-xl hover:-translate-y-1"
                >
                  Découvrir les biens <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate(PUBLIC_ROUTES.contact)}
                  className="border-ikasow-blue text-ikasow-blue px-8 h-14 rounded-2xl font-bold hover:bg-ikasow-blue/5"
                >
                  Contactez-nous
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default PublicHome;
