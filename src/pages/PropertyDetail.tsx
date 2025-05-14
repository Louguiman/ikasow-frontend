
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  MapPin,
  Building,
  Bed,
  Bath,
  Square,
  Calendar,
  Check,
  X,
  Heart,
  Share2,
  Phone,
  Mail,
  Star,
  Video,
  Camera,
  User
} from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { PropertyProps } from '@/components/property/PropertyCard';

const PropertyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: 'Je suis intéressé(e) par cette propriété et je souhaiterais obtenir plus d\'informations.'
  });
  
  // Mock property data
  const property: PropertyProps & {
    description: string;
    fullAddress: string;
    yearBuilt: number;
    parkingSpaces: number;
    amenities: string[];
    features: { name: string; available: boolean }[];
    images: { url: string; alt: string }[];
    video?: string;
    agent: {
      id: string;
      name: string;
      photo: string;
      agency: string;
      phone: string;
      email: string;
    };
    reviews: {
      id: string;
      user: string;
      rating: number;
      date: string;
      comment: string;
    }[];
  } = {
    id: '1',
    title: 'Appartement Lumineux avec Vue Panoramique',
    description: `
      Magnifique appartement de 3 pièces situé au 7ème étage avec vue dégagée sur la ville. 
      Entièrement rénové avec des matériaux de qualité, cet appartement lumineux offre un espace de vie confortable et moderne.
      
      Le salon spacieux donne accès à un balcon offrant une vue imprenable. La cuisine équipée est ouverte sur le séjour, créant un espace de vie convivial.
      
      Les deux chambres disposent de rangements intégrés et la salle de bain a été entièrement repensée avec des équipements contemporains.
      
      L'appartement bénéficie d'un emplacement idéal, à proximité des commerces, écoles et transports en commun.
    `,
    address: '123 Avenue des Champs',
    fullAddress: '123 Avenue des Champs, 75008 Paris, France',
    city: 'Paris',
    price: 550000,
    type: 'Appartement',
    status: 'À Vendre',
    area: 85,
    bedrooms: 2,
    bathrooms: 1,
    yearBuilt: 2005,
    parkingSpaces: 1,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    hasVideo: true,
    amenities: ['Ascenseur', 'Balcon', 'Chauffage central', 'Double vitrage', 'Cave', 'Interphone', 'Fibre optique'],
    features: [
      { name: 'Climatisation', available: true },
      { name: 'Piscine', available: false },
      { name: 'Jardin', available: false },
      { name: 'Sécurité 24/7', available: true },
      { name: 'Parking', available: true },
      { name: 'Terrasse', available: false },
      { name: 'Accès PMR', available: true },
      { name: 'Domotique', available: true }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', alt: 'Salon' },
      { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', alt: 'Cuisine' },
      { url: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=800&q=80', alt: 'Chambre principale' },
      { url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80', alt: 'Salle de bain' },
      { url: 'https://images.unsplash.com/photo-1560185008-a33f5c736b35?auto=format&fit=crop&w=800&q=80', alt: 'Deuxième chambre' },
      { url: 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=80', alt: 'Vue du balcon' }
    ],
    video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    agent: {
      id: '1',
      name: 'Sophie Martin',
      photo: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=300&q=80',
      agency: 'Immobilier Prestige',
      phone: '01 23 45 67 89',
      email: 'sophie.martin@immoprestige.fr'
    },
    rating: 4.8,
    reviewCount: 12,
    reviews: [
      {
        id: '1',
        user: 'Jean Dupont',
        rating: 5,
        date: '15/03/2025',
        comment: 'Appartement conforme à la description. Visite très professionnelle et agent immobilier à l\'écoute.'
      },
      {
        id: '2',
        user: 'Marie Lambert',
        rating: 4,
        date: '02/03/2025',
        comment: 'Bel appartement, lumineux comme annoncé. Seul bémol : un peu de bruit de la rue.'
      },
      {
        id: '3',
        user: 'Thomas Petit',
        rating: 5,
        date: '18/02/2025',
        comment: 'Je recommande vivement cet agent immobilier qui a été très efficace pour organiser les visites et répondre à mes questions.'
      }
    ]
  };
  
  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setContactForm({
      ...contactForm,
      [e.target.name]: e.target.value
    });
  };
  
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Demande envoyée !",
      description: "L'agent immobilier vous contactera prochainement.",
    });
  };
  
  const handleFavorite = () => {
    toast({
      title: "Ajouté aux favoris",
      description: "Cette propriété a été ajoutée à vos favoris.",
    });
  };
  
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Lien copié !",
      description: "Le lien de cette propriété a été copié dans votre presse-papier.",
    });
  };

  if (!property) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <p>Propriété non trouvée</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Breadcrumbs & Actions */}
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-500">
            <span>Propriétés</span> {' > '} <span>France</span> {' > '} <span>{property.city}</span> {' > '} <span className="text-immomali-blue">{property.title}</span>
          </div>
          <div className="flex space-x-2">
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
          <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
          <div className="flex items-center text-gray-500 mb-4">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{property.fullAddress}</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-2xl font-bold text-immomali-blue">
              {property.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} €
            </div>
            <Badge className={`${property.status === 'À Vendre' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
              {property.status}
            </Badge>
            {property.rating && (
              <div className="flex items-center">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500 mr-1" />
                <span className="font-medium">{property.rating}</span>
                <span className="text-gray-500 ml-1">({property.reviewCount} avis)</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <AspectRatio ratio={16 / 9} className="bg-gray-100 rounded-lg overflow-hidden">
              <img 
                src={property.images[0].url} 
                alt={property.images[0].alt}
                className="w-full h-full object-cover"
              />
            </AspectRatio>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {property.images.slice(1, 5).map((image, index) => (
              <div key={index} className="relative rounded-lg overflow-hidden group">
                <AspectRatio ratio={1 / 1} className="bg-gray-100">
                  <img 
                    src={image.url} 
                    alt={image.alt}
                    className="w-full h-full object-cover"
                  />
                </AspectRatio>
                {index === 3 && property.images.length > 5 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center group-hover:bg-black/60">
                    <div className="text-white text-center">
                      <Camera className="h-8 w-8 mx-auto mb-2" />
                      <p className="font-medium">+{property.images.length - 4} photos</p>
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
                  <Bed className="h-6 w-6 text-immomali-blue mb-2" />
                  <span className="text-gray-500 text-sm">Chambres</span>
                  <span className="font-medium text-lg">{property.bedrooms}</span>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <Bath className="h-6 w-6 text-immomali-blue mb-2" />
                  <span className="text-gray-500 text-sm">Salles de bain</span>
                  <span className="font-medium text-lg">{property.bathrooms}</span>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <Square className="h-6 w-6 text-immomali-blue mb-2" />
                  <span className="text-gray-500 text-sm">Surface</span>
                  <span className="font-medium text-lg">{property.area} m²</span>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <Calendar className="h-6 w-6 text-immomali-blue mb-2" />
                  <span className="text-gray-500 text-sm">Année de construction</span>
                  <span className="font-medium text-lg">{property.yearBuilt}</span>
                </div>
              </CardContent>
            </Card>
            
            {/* Tabs for different sections */}
            <Tabs defaultValue="description">
              <TabsList className="w-full">
                <TabsTrigger value="description" className="flex-1">Description</TabsTrigger>
                <TabsTrigger value="features" className="flex-1">Caractéristiques</TabsTrigger>
                <TabsTrigger value="video" className="flex-1">Vidéo</TabsTrigger>
                <TabsTrigger value="reviews" className="flex-1">Avis ({property.reviews.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="description" className="p-4 bg-white rounded-lg border mt-4">
                <h3 className="text-lg font-semibold mb-4">Description détaillée</h3>
                <div className="whitespace-pre-line text-gray-700">
                  {property.description}
                </div>
              </TabsContent>
              
              <TabsContent value="features" className="p-4 bg-white rounded-lg border mt-4">
                <h3 className="text-lg font-semibold mb-4">Caractéristiques et équipements</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-2">Détails du bien</h4>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Type de bien</TableCell>
                          <TableCell>{property.type}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Surface</TableCell>
                          <TableCell>{property.area} m²</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Chambres</TableCell>
                          <TableCell>{property.bedrooms}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Salles de bain</TableCell>
                          <TableCell>{property.bathrooms}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Année de construction</TableCell>
                          <TableCell>{property.yearBuilt}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Places de parking</TableCell>
                          <TableCell>{property.parkingSpaces}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Équipements</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {property.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          {feature.available ? (
                            <Check className="h-5 w-5 text-green-500 mr-2" />
                          ) : (
                            <X className="h-5 w-5 text-red-500 mr-2" />
                          )}
                          <span className={feature.available ? '' : 'text-gray-400 line-through'}>
                            {feature.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                    
                    <h4 className="font-medium mb-2 mt-6">Commodités</h4>
                    <div className="flex flex-wrap gap-2">
                      {property.amenities.map((amenity, index) => (
                        <Badge key={index} variant="secondary" className="bg-gray-100">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="video" className="p-4 bg-white rounded-lg border mt-4">
                <h3 className="text-lg font-semibold mb-4">Visite virtuelle</h3>
                {property.video ? (
                  <div className="aspect-w-16 aspect-h-9">
                    <iframe 
                      src={property.video} 
                      title="Property Video Tour"
                      className="w-full h-96 rounded-lg"
                      allowFullScreen
                    ></iframe>
                  </div>
                ) : (
                  <div className="text-center p-12 bg-gray-50 rounded-lg">
                    <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">Aucune vidéo disponible pour ce bien</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="reviews" className="p-4 bg-white rounded-lg border mt-4">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">Avis et commentaires</h3>
                  <div className="flex items-center">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`h-5 w-5 ${star <= Math.floor(property.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="ml-2 font-medium">{property.rating}</span>
                    <span className="text-gray-500 ml-1">({property.reviewCount} avis)</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {property.reviews.map((review) => (
                    <div key={review.id} className="border-b pb-4">
                      <div className="flex justify-between mb-2">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                            <User className="h-6 w-6 text-gray-500" />
                          </div>
                          <div>
                            <div className="font-medium">{review.user}</div>
                            <div className="text-sm text-gray-500">{review.date}</div>
                          </div>
                        </div>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`h-4 w-4 ${star <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          {/* Right Column - Agent Info & Contact Form */}
          <div className="space-y-6">
            {/* Agent Info */}
            <Card>
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-center">
                    <div className="w-16 h-16 rounded-full overflow-hidden mr-4 border">
                      <img 
                        src={property.agent.photo} 
                        alt={property.agent.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{property.agent.name}</h3>
                      <p className="text-sm text-gray-500">{property.agent.agency}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-3 mt-6">
                    <a href={`tel:${property.agent.phone}`} className="flex items-center text-gray-700 hover:text-immomali-blue">
                      <Phone className="h-5 w-5 mr-3 text-immomali-blue" />
                      {property.agent.phone}
                    </a>
                    <a href={`mailto:${property.agent.email}`} className="flex items-center text-gray-700 hover:text-immomali-blue">
                      <Mail className="h-5 w-5 mr-3 text-immomali-blue" />
                      {property.agent.email}
                    </a>
                  </div>
                </div>
                
                <div className="border-t p-4 flex justify-center">
                  <Button className="w-full bg-immomali-blue">
                    Voir tous les biens de cet agent
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle>Demander plus d'informations</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-1">Nom complet</label>
                    <Input 
                      id="name" 
                      name="name" 
                      value={contactForm.name} 
                      onChange={handleContactChange} 
                      placeholder="Votre nom" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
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
                    <label htmlFor="phone" className="block text-sm font-medium mb-1">Téléphone</label>
                    <Input 
                      id="phone" 
                      name="phone" 
                      value={contactForm.phone} 
                      onChange={handleContactChange} 
                      placeholder="Votre numéro de téléphone" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
                    <Textarea 
                      id="message" 
                      name="message" 
                      value={contactForm.message} 
                      onChange={handleContactChange} 
                      placeholder="Votre message" 
                      rows={4} 
                      required 
                    />
                  </div>
                  
                  <Button type="submit" className="w-full bg-immomali-blue">
                    Envoyer ma demande
                  </Button>
                  
                  <p className="text-xs text-gray-500 text-center mt-3">
                    En soumettant ce formulaire, vous acceptez que vos informations soient utilisées pour vous contacter au sujet de cette propriété.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PropertyDetail;
