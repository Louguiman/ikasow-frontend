import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import PublicLayout from "@/components/layout/PublicLayout";
import PropertyImageGallery from "@/components/property/PropertyImageGallery";
import PropertyDetails from "@/components/property/PropertyDetails";
import PropertyContactForm from "@/components/property/PropertyContactForm";
import { useGetPublicPropertyBySlugQuery, useGetAgencyInfoQuery } from "@/store/api/publicApi";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

const PublicPropertyDetail = () => {
  const { slug } = useParams<{ slug: string }>();

  // Fetch property data
  const {
    data: property,
    isLoading: isLoadingProperty,
    error: propertyError
  } = useGetPublicPropertyBySlugQuery(slug || "", {
    skip: !slug,
  });

  // Fetch agency data
  const { data: agency } = useGetAgencyInfoQuery();

  // Loading state
  if (isLoadingProperty) {
    return (
      <PublicLayout
        agencyName={agency?.name}
        agencyLogo={agency?.logo}
        agencyEmail={agency?.email}
        agencyPhone={agency?.phone}
        agencyAddress={agency?.address}
        primaryColor={agency?.primaryColor}
        secondaryColor={agency?.secondaryColor}
      >
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="w-full aspect-[16/9] rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-96 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  // Error state - 404 or other errors
  if (propertyError || !property) {
    const is404 = (propertyError as FetchBaseQueryError)?.status === 404;

    return (
      <PublicLayout
        agencyName={agency?.name}
        agencyLogo={agency?.logo}
        agencyEmail={agency?.email}
        agencyPhone={agency?.phone}
        agencyAddress={agency?.address}
        primaryColor={agency?.primaryColor}
        secondaryColor={agency?.secondaryColor}
      >
        <Helmet>
          <title>Propriété non trouvée - IKASOW</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <div className="container mx-auto px-4 py-12">
          <Alert variant="destructive" className="max-w-2xl mx-auto rounded-3xl border-2">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle className="text-lg font-bold">
              {is404 ? "Propriété non trouvée" : "Erreur de chargement"}
            </AlertTitle>
            <AlertDescription className="mt-2 font-medium">
              {is404
                ? "La propriété que vous recherchez n'existe pas ou n'est plus disponible."
                : "Nous avons rencontré une erreur lors du chargement de cette propriété. Veuillez réessayer plus tard."}
            </AlertDescription>
          </Alert>
          <div className="text-center mt-8">
            <Link to="/properties">
              <Button variant="outline" className="rounded-xl px-8 border-ikasow-blue text-ikasow-blue">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux propriétés
              </Button>
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  // Prepare SEO data
  const pageTitle = property.seoTitle || `${property.title} - ${property.city}`;
  const pageDescription = property.seoDescription || property.description.substring(0, 160);
  const pageUrl = `${window.location.origin}/properties/${property.slug}`;
  const primaryImage = property.images.find(img => img.isPrimary) || property.images[0];
  const imageUrl = primaryImage?.url || "";

  return (
    <PublicLayout
      agencyName={property.agency?.name || agency?.name}
      agencyLogo={property.agency?.logo || agency?.logo}
      agencyEmail={property.agency?.email || agency?.email}
      agencyPhone={property.agency?.phone || agency?.phone}
      agencyAddress={property.agency?.address || agency?.address}
      primaryColor={property.agency?.primaryColor || agency?.primaryColor}
      secondaryColor={property.agency?.secondaryColor || agency?.secondaryColor}
    >
      <Helmet>
        {/* Basic Meta Tags */}
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        {property.seoKeywords && property.seoKeywords.length > 0 && (
          <meta name="keywords" content={property.seoKeywords.join(", ")} />
        )}
        <link rel="canonical" href={pageUrl} />

        {/* Open Graph Meta Tags for Social Sharing */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={pageUrl} />
        {imageUrl && <meta property="og:image" content={imageUrl} />}
        {imageUrl && <meta property="og:image:alt" content={primaryImage?.altText || property.title} />}
        <meta property="og:site_name" content={property.agency?.name || "Property Portal"} />
        <meta property="og:locale" content="en_US" />

        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        {imageUrl && <meta name="twitter:image" content={imageUrl} />}

        {/* JSON-LD Structured Data */}
        {property.structuredData && (
          <script type="application/ld+json">
            {JSON.stringify(property.structuredData)}
          </script>
        )}
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link to="/properties" className="inline-block mb-6">
          <Button variant="ghost" size="sm" className="hover:bg-ikasow-blue/5 text-ikasow-blue">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux propriétés
          </Button>
        </Link>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images and Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <PropertyImageGallery
              images={property.images}
              propertyTitle={property.title}
            />

            {/* Property Details */}
            <PropertyDetails property={property} />
          </div>

          {/* Right Column - Contact Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <PropertyContactForm
                propertyId={property.id}
                propertyTitle={property.title}
              />
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicPropertyDetail;
