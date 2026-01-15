import { Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  useGetTrendingPropertiesQuery,
  useGetRentalsQuery,
  useGetSalesQuery
} from "@/store/api/publicApi";
import PublicPropertyCard from "./PublicPropertyCard";

interface FeaturedPropertiesProps {
  limit?: number;
  title?: string;
  subtitle?: string;
  showViewAll?: boolean;
  type?: 'trending' | 'rentals' | 'sales';
}

const FeaturedProperties = ({
  limit = 6,
  title = "Propriétés en Vedette",
  subtitle = "Découvrez nos dernières annonces immobilières",
  showViewAll = true,
  type = 'trending',
}: FeaturedPropertiesProps) => {

  // Choose the appropriate hook based on type
  const trendingQuery = useGetTrendingPropertiesQuery(limit, { skip: type !== 'trending' });
  const rentalsQuery = useGetRentalsQuery({ limit }, { skip: type !== 'rentals' });
  const salesQuery = useGetSalesQuery({ limit }, { skip: type !== 'sales' });

  const { data, isLoading, error } =
    type === 'rentals' ? rentalsQuery :
      type === 'sales' ? salesQuery :
        trendingQuery;

  const viewAllLink =
    type === 'rentals' ? "/properties?operation=rent" :
      type === 'sales' ? "/properties?operation=sale" :
        "/properties";

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-ikasow-blue mb-3">{title}</h2>
            <p className="text-gray-600 max-w-2xl">{subtitle}</p>
          </div>
          {showViewAll && data && data.total > 0 && (
            <Link to={viewAllLink}>
              <Button variant="outline" className="gap-2 border-ikasow-blue text-ikasow-blue hover:bg-ikasow-blue/5 rounded-xl px-6">
                Voir tout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] shadow-sm border border-gray-100">
            <Loader2 className="h-10 w-10 animate-spin text-ikasow-blue mb-4" />
            <p className="text-gray-500 font-medium">Chargement des biens...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive" className="rounded-2xl border-2">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle>Erreur</AlertTitle>
            <AlertDescription>
              Impossible de charger les propriétés. Veuillez réessayer plus tard.
            </AlertDescription>
          </Alert>
        )}

        {/* Empty State */}
        {data && data.total === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
            <p className="text-gray-500 font-medium text-center max-w-xs">
              Aucune propriété disponible dans cette catégorie pour le moment.
            </p>
          </div>
        )}

        {/* Property Grid */}
        {data && data.data.length > 0 && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.data.map((property) => (
              <PublicPropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProperties;
