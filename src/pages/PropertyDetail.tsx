import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  Building,
  Bed,
  Bath,
  Square,
  Heart,
  Share2,
  Video,
  Camera,
  Edit,
  Trash2,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { show403Toast, showErrorToast } from "@/lib/errorHandling";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useGetPropertyByIdQuery,
  useDeletePropertyMutation,
  usePublishPropertyMutation,
  useUnpublishPropertyMutation
} from "@/store/api/propertiesApi";
import { useCreateLeadMutation } from "@/store/api/leadsApi";
import { ADMIN_ROUTES } from "@/lib/routes";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";

const PropertyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emptyContactForm = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message:
      "Je suis intéressé(e) par cette propriété et je souhaiterais obtenir plus d'informations.",
  };
  const [contactForm, setContactForm] = useState({ ...emptyContactForm });

  const [createLead, { isLoading: isSendingLead }] = useCreateLeadMutation();

  // Use RTK Query hooks
  const {
    data: property,
    isLoading,
    error,
  } = useGetPropertyByIdQuery(id || '', {
    skip: !id,
  });

  const [deletePropertyMutation, { isLoading: isDeleting }] = useDeletePropertyMutation();
  const [publishPropertyMutation, { isLoading: isPublishing }] = usePublishPropertyMutation();
  const [unpublishPropertyMutation, { isLoading: isUnpublishing }] = useUnpublishPropertyMutation();

  const handleContactChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setContactForm({
      ...contactForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (contactForm.message.trim().length < 10) {
      toast.error("Merci de détailler votre demande (10 caractères minimum).");
      return;
    }

    try {
      await createLead({
        propertyId: property.id,
        firstName: contactForm.firstName.trim(),
        lastName: contactForm.lastName.trim(),
        email: contactForm.email.trim(),
        phone: contactForm.phone.trim(),
        message: contactForm.message.trim(),
      }).unwrap();
      toast.success(
        "Demande envoyée ! L'agent immobilier vous contactera prochainement."
      );
      setContactForm({ ...emptyContactForm });
    } catch (error: any) {
      toast.error(
        error?.data?.message || "Erreur lors de l'envoi de la demande."
      );
    }
  };

  const handleFavorite = () => {
    toast.success("Cette propriété a été ajoutée à vos favoris.");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success(
      "Le lien de cette propriété a été copié dans votre presse-papier."
    );
  };

  const handleEdit = () => {
    navigate(ADMIN_ROUTES.propertyEdit(id!));
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await deletePropertyMutation(id).unwrap();
      toast.success("Le bien immobilier a été supprimé avec succès.");
      navigate(ADMIN_ROUTES.properties);
    } catch (error: any) {
      // Check if it's a 403 error
      if (error?.status === 403) {
        show403Toast("supprimer ce bien immobilier");
      } else {
        showErrorToast(error, "Suppression du bien");
      }
    }
  };

  const handlePublish = async () => {
    if (!id) return;

    try {
      await publishPropertyMutation(id).unwrap();
      toast.success("Le bien immobilier a été publié avec succès.");
    } catch (error: any) {
      // Check if it's a 403 error
      if (error?.status === 403) {
        show403Toast("publier ce bien immobilier");
      } else {
        showErrorToast(error, "Publication du bien");
      }
    }
  };

  const handleUnpublish = async () => {
    if (!id) return;

    try {
      await unpublishPropertyMutation(id).unwrap();
      toast.success("Le bien immobilier a été dépublié avec succès.");
    } catch (error: any) {
      // Check if it's a 403 error
      if (error?.status === 403) {
        show403Toast("dépublier ce bien immobilier");
      } else {
        showErrorToast(error, "Dépublication du bien");
      }
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement du bien immobilier...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !property) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce bien immobilier n'a pas pu être trouvé.
        </div>
      </DashboardLayout>
    );
  }

  /**
   * Only real API data is rendered here.
   *
   * This used to spread a hand-written blob over the response: a fictional
   * agent ("Sophie Martin", with a phone number and email), a 4.8 rating, three
   * invented testimonials, a YouTube embed, `yearBuilt: 2005`,
   * `parkingSpaces: 1` and hardcoded amenity/feature lists. None of it is a
   * column on `Property`, and the agency is not even loaded, so a real listing
   * displayed a made-up agent a client could call and fake reviews. The
   * sections that consumed it have been removed rather than relabelled.
   */
  const propertyWithFullDetails = {
    ...property,
    area: property.size, // The entity calls it `size`; the UI says "surface".
    fullAddress: `${property.address}, ${property.postalCode || ""} ${
      property.city
    }`,
    images:
      property.images && property.images.length > 0
        ? property.images.map((img) => ({
            url: img.url,
            alt: img.altText || `Image de ${property.title}`,
          }))
        : [],
  };

  // Store the enhanced property in a variable
  const enhancedProperty = propertyWithFullDetails;

  return (
    <>
      <Helmet>
        <title>
          {property ? `${property.title} - IKASOW` : "Détail du bien - IKASOW"}
        </title>
        <meta
          name="description"
          content={
            property
              ? property.description?.slice(0, 160)
              : "Détail du bien immobilier sur IKASOW"
          }
        />
        {property && (
          <>
            <meta property="og:title" content={property.title} />
            <meta
              property="og:description"
              content={property.description?.slice(0, 160)}
            />
            {property.images && property.images.length > 0 && (
              <meta property="og:image" content={property.images[0].url} />
            )}
            <meta
              property="og:url"
              content={`https://ikasow.com/properties/${property.id}`}
            />
            <script type="application/ld+json">
              {JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Residence",
                name: property.title,
                description: property.description,
                address: property.address,
                offers: {
                  "@type": "Offer",
                  price: property.price,
                  priceCurrency: "EUR",
                },
              })}
            </script>
          </>
        )}
      </Helmet>
      <DashboardLayout>
        <div className="space-y-8">
          {/* Breadcrumbs & Actions */}
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={() => navigate(ADMIN_ROUTES.properties)}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div className="text-sm text-gray-500">
                <span>Propriétés</span> {" > "} <span>France</span> {" > "}{" "}
                <span>{property.city}</span> {" > "}{" "}
                <span className="text-ikasow-blue">{property.title}</span>
              </div>
            </div>
            <div className="flex space-x-2">
              <PermissionGate
                route="PATCH /properties/:id/unpublish"
              >
                {property.status === 'published' ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUnpublish}
                    disabled={isUnpublishing}
                    className="text-orange-600 border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                  >
                    {isUnpublishing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Dépublication...
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-4 w-4 mr-2" /> Dépublier
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePublish}
                    disabled={isPublishing}
                    className="text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700"
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Publication...
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-2" /> Publier
                      </>
                    )}
                  </Button>
                )}
              </PermissionGate>
              <PermissionGate
                route="PATCH /properties/:id"
              >
                <Button variant="outline" size="sm" onClick={handleEdit}>
                  <Edit className="h-4 w-4 mr-2" /> Modifier
                </Button>
              </PermissionGate>
              <PermissionGate
                route="DELETE /properties/:id"
              >
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Supprimer
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Êtes-vous sûr de vouloir supprimer ce bien ?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Cette action est irréversible. Le bien immobilier sera
                        définitivement supprimé de la base de données.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-red-600 hover:bg-red-700"
                        disabled={isDeleting}
                      >
                        {isDeleting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Suppression...
                          </>
                        ) : (
                          "Supprimer"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </PermissionGate>
              <Button variant="outline" size="sm" onClick={handleFavorite}>
                <Heart className="h-4 w-4 mr-2" /> Favoris
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" /> Partager
              </Button>
            </div>
          </div>

          {/* Title & Main Info */}
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {enhancedProperty.title}
            </h1>
            <div className="flex items-center text-gray-500 mb-4">
              <MapPin className="h-4 w-4 mr-1" />
              <span>{enhancedProperty.fullAddress}</span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-2xl font-bold text-ikasow-blue">
                {enhancedProperty.price
                  .toString()
                  .replace(/\B(?=(\d{3})+(?!\d))/g, " ")}{" "}
                €
              </div>
              <Badge
                className={`${property.status === "published"
                    ? "bg-green-100 text-green-800"
                    : property.status === "draft"
                      ? "bg-gray-100 text-gray-800"
                      : property.status === "rented"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-purple-100 text-purple-800"
                  }`}
              >
                {property.status === "published" ? "Publié" :
                  property.status === "draft" ? "Brouillon" :
                    property.status === "rented" ? "Loué" : "Vendu"}
              </Badge>
              {property.slug && property.status === "published" && (
                <div className="text-sm text-gray-500">
                  <span className="font-medium">Slug:</span> {property.slug}
                </div>
              )}
            </div>
          </div>

          {/* Image Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <AspectRatio
                ratio={16 / 9}
                className="bg-gray-100 rounded-lg overflow-hidden"
              >
                <img
                  src={enhancedProperty.images[0].url}
                  alt={enhancedProperty.images[0].alt || "Image principale"}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://via.placeholder.com/800x450?text=Image+non+disponible";
                  }}
                />
              </AspectRatio>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {enhancedProperty.images.slice(1, 5).map((image, index) => (
                <div
                  key={index}
                  className="relative rounded-lg overflow-hidden group"
                >
                  <AspectRatio ratio={1 / 1} className="bg-gray-100">
                    <img
                      src={image.url}
                      alt={image.alt || `Image ${index + 2}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://via.placeholder.com/400x400?text=Image+non+disponible";
                      }}
                    />
                  </AspectRatio>
                  {index === 3 && enhancedProperty.images.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center group-hover:bg-black/60">
                      <div className="text-white text-center">
                        <Camera className="h-8 w-8 mx-auto mb-2" />
                        <p className="font-medium">
                          +{enhancedProperty.images.length - 4} photos
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Property Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Aperçu</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Bed className="h-6 w-6 text-ikasow-blue mb-2" />
                    <span className="text-gray-500 text-sm">Chambres</span>
                    <span className="font-medium text-lg">
                      {enhancedProperty.bedrooms}
                    </span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Bath className="h-6 w-6 text-ikasow-blue mb-2" />
                    <span className="text-gray-500 text-sm">
                      Salles de bain
                    </span>
                    <span className="font-medium text-lg">
                      {enhancedProperty.bathrooms}
                    </span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Square className="h-6 w-6 text-ikasow-blue mb-2" />
                    <span className="text-gray-500 text-sm">Surface</span>
                    <span className="font-medium text-lg">
                      {enhancedProperty.area} m²
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Tabs for different sections */}
              <Tabs defaultValue="description">
                <TabsList className="w-full">
                  <TabsTrigger value="description" className="flex-1">
                    Description
                  </TabsTrigger>
                  <TabsTrigger value="features" className="flex-1">
                    Caractéristiques
                  </TabsTrigger>
                  <TabsTrigger value="video" className="flex-1">
                    Vidéo
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="description"
                  className="p-4 bg-white rounded-lg border mt-4"
                >
                  <h3 className="text-lg font-semibold mb-4">
                    Description détaillée
                  </h3>
                  <div className="whitespace-pre-line text-gray-700">
                    {enhancedProperty.description ||
                      "Aucune description disponible pour ce bien."}
                  </div>
                </TabsContent>

                <TabsContent
                  value="features"
                  className="p-4 bg-white rounded-lg border mt-4"
                >
                  <h3 className="text-lg font-semibold mb-4">
                    Caractéristiques et équipements
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Détails du bien</h4>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium">
                              Type de bien
                            </TableCell>
                            <TableCell>{enhancedProperty.type}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium">
                              Surface
                            </TableCell>
                            <TableCell>{enhancedProperty.area} m²</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium">
                              Chambres
                            </TableCell>
                            <TableCell>{enhancedProperty.bedrooms}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium">
                              Salles de bain
                            </TableCell>
                            <TableCell>{enhancedProperty.bathrooms}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>

                  </div>
                </TabsContent>

                <TabsContent
                  value="video"
                  className="p-4 bg-white rounded-lg border mt-4"
                >
                  <h3 className="text-lg font-semibold mb-4">
                    Visite virtuelle
                  </h3>
                  {/* There is no video column on Property. This used to embed a
                      hardcoded YouTube id, so the tab always showed the same
                      unrelated clip. */}
                  <div className="text-center p-12 bg-gray-50 rounded-lg">
                    <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">
                      Aucune vidéo disponible pour ce bien
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Right Column - Contact Form */}
            <div className="space-y-6">
              {/* No agent card: `Property` has no agent relation and the API
                  does not load the agency, so the only thing available to
                  render was a hardcoded person. The contact form below files a
                  real lead instead. */}

              {/* Contact Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Demander plus d'informations</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="firstName"
                          className="block text-sm font-medium mb-1"
                        >
                          Prénom
                        </label>
                        <Input
                          id="firstName"
                          name="firstName"
                          value={contactForm.firstName}
                          onChange={handleContactChange}
                          placeholder="Prénom"
                          minLength={2}
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="lastName"
                          className="block text-sm font-medium mb-1"
                        >
                          Nom
                        </label>
                        <Input
                          id="lastName"
                          name="lastName"
                          value={contactForm.lastName}
                          onChange={handleContactChange}
                          placeholder="Nom"
                          minLength={2}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium mb-1"
                      >
                        Email
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={contactForm.email}
                        onChange={handleContactChange}
                        placeholder="Votre email"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-medium mb-1"
                      >
                        Téléphone
                      </label>
                      <Input
                        id="phone"
                        name="phone"
                        value={contactForm.phone}
                        onChange={handleContactChange}
                        placeholder="Votre numéro de téléphone"
                        minLength={5}
                        maxLength={20}
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-sm font-medium mb-1"
                      >
                        Message
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        value={contactForm.message}
                        onChange={handleContactChange}
                        placeholder="Votre message"
                        rows={4}
                        minLength={10}
                        maxLength={1000}
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-ikasow-blue"
                      disabled={isSendingLead}
                    >
                      {isSendingLead ? "Envoi en cours..." : "Envoyer ma demande"}
                    </Button>

                    <p className="text-xs text-gray-500 text-center mt-3">
                      En soumettant ce formulaire, vous acceptez que vos
                      informations soient utilisées pour vous contacter au sujet
                      de cette propriété.
                    </p>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </>
  );
};

export default PropertyDetail;
