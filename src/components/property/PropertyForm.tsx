
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  PropertyCreateInput,
  createProperty,
  updateProperty,
  getPropertyStatusOptions,
  getPropertyTypeOptions
} from '@/lib/api/properties';
import { Building, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface PropertyFormProps {
  initialData?: PropertyCreateInput & { id?: string };
  isEditing?: boolean;
}

const PropertyForm: React.FC<PropertyFormProps> = ({
  initialData,
  isEditing = false
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PropertyCreateInput>({
    title: '',
    address: '',
    city: '',
    postal_code: '',
    price: 0,
    type: 'Appartement',
    status: 'À Vendre',
    area: 0,
    bedrooms: 0,
    bathrooms: 0,
    description: '',
    imageUrl: '',
    seo_title: '',
    seo_description: '',
    seo_keywords: ''
  });

  // Initialize form data from props if available
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...formData,
        ...initialData
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // Handle numeric values
    if (name === 'price' || name === 'area') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else if (name === 'bedrooms' || name === 'bathrooms') {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditing && initialData?.id) {
        // Update existing property
        const result = await updateProperty(initialData.id, formData);
        if (result) {
          navigate(`/admin/properties/${initialData.id}`);
        }
      } else {
        // Create new property
        const result = await createProperty(formData);
        if (result) {
          navigate(`/admin/properties/${result.id}`);
        }
      }
    } catch (error) {
      console.error("Error submitting property form:", error);
      toast.error("Une erreur est survenue lors de l'enregistrement du bien");
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = getPropertyStatusOptions();
  const typeOptions = getPropertyTypeOptions();

  // Check if property is ready for publishing
  const isReadyForPublishing = formData.title &&
    formData.description &&
    formData.price > 0 &&
    formData.address &&
    formData.city &&
    formData.imageUrl;

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center mb-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/admin/properties')}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h2 className="text-xl font-semibold">
              {isEditing ? 'Modifier le bien' : 'Ajouter un nouveau bien'}
            </h2>
          </div>

          {!isReadyForPublishing && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Champs requis pour la publication</AlertTitle>
              <AlertDescription>
                Pour publier ce bien, assurez-vous de remplir tous les champs obligatoires :
                <ul className="list-disc list-inside mt-2 space-y-1">
                  {!formData.title && <li>Titre</li>}
                  {!formData.description && <li>Description</li>}
                  {!formData.price || formData.price <= 0 && <li>Prix (supérieur à 0)</li>}
                  {!formData.address && <li>Adresse</li>}
                  {!formData.city && <li>Ville</li>}
                  {!formData.imageUrl && <li>Au moins une image</li>}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Titre</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Appartement lumineux avec vue panoramique"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type de bien</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => handleSelectChange('type', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type de bien" />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Avenue des Champs"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Ville</Label>
              <Input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Paris"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="postal_code">Code postal</Label>
              <Input
                id="postal_code"
                name="postal_code"
                value={formData.postal_code || ''}
                onChange={handleChange}
                placeholder="75008"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleSelectChange('status', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Statut du bien" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Prix (€)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                placeholder="250000"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="area">Surface (m²)</Label>
              <Input
                id="area"
                name="area"
                type="number"
                value={formData.area}
                onChange={handleChange}
                placeholder="75"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bedrooms">Chambres</Label>
              <Input
                id="bedrooms"
                name="bedrooms"
                type="number"
                value={formData.bedrooms}
                onChange={handleChange}
                placeholder="2"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bathrooms">Salles de bains</Label>
              <Input
                id="bathrooms"
                name="bathrooms"
                type="number"
                value={formData.bathrooms}
                onChange={handleChange}
                placeholder="1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">URL de l'image</Label>
              <Input
                id="imageUrl"
                name="imageUrl"
                value={formData.imageUrl || ''}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            {formData.imageUrl && (
              <div className="space-y-2">
                <Label>Aperçu de l'image</Label>
                <div className="h-40 w-full overflow-hidden rounded-md border">
                  <img
                    src={formData.imageUrl}
                    alt="Aperçu"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x200?text=Image+invalide";
                      toast.error("L'URL de l'image semble invalide");
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 col-span-full">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              placeholder="Description détaillée du bien immobilier..."
              rows={5}
            />
          </div>

          {/* SEO Metadata Section */}
          <div className="col-span-full border-t pt-6 mt-6">
            <h3 className="text-lg font-semibold mb-4">Métadonnées SEO</h3>
            <p className="text-sm text-gray-500 mb-4">
              Optimisez le référencement de votre bien sur les moteurs de recherche.
              Si vous laissez ces champs vides, des valeurs par défaut seront générées automatiquement.
            </p>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="seo_title">Titre SEO</Label>
                  <span className={`text-xs ${(formData.seo_title?.length || 0) < 30 || (formData.seo_title?.length || 0) > 60
                      ? 'text-orange-600'
                      : 'text-green-600'
                    }`}>
                    {formData.seo_title?.length || 0} / 60 caractères (recommandé: 30-60)
                  </span>
                </div>
                <Input
                  id="seo_title"
                  name="seo_title"
                  value={formData.seo_title || ''}
                  onChange={handleChange}
                  placeholder="Ex: Appartement 3 pièces à Paris 8ème - 75m²"
                  maxLength={60}
                />
                {!formData.seo_title && formData.title && formData.city && (
                  <p className="text-xs text-gray-500">
                    Par défaut: {formData.title} - {formData.city}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="seo_description">Description SEO</Label>
                  <span className={`text-xs ${(formData.seo_description?.length || 0) < 120 || (formData.seo_description?.length || 0) > 160
                      ? 'text-orange-600'
                      : 'text-green-600'
                    }`}>
                    {formData.seo_description?.length || 0} / 160 caractères (recommandé: 120-160)
                  </span>
                </div>
                <Textarea
                  id="seo_description"
                  name="seo_description"
                  value={formData.seo_description || ''}
                  onChange={handleChange}
                  placeholder="Ex: Découvrez ce magnifique appartement de 75m² avec 3 pièces, situé dans le 8ème arrondissement de Paris. Idéal pour une famille."
                  rows={3}
                  maxLength={160}
                />
                {!formData.seo_description && formData.description && (
                  <p className="text-xs text-gray-500">
                    Par défaut: {formData.description.substring(0, 150)}...
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="seo_keywords">Mots-clés SEO</Label>
                <Input
                  id="seo_keywords"
                  name="seo_keywords"
                  value={formData.seo_keywords || ''}
                  onChange={handleChange}
                  placeholder="Ex: appartement paris, 3 pièces, 8ème arrondissement"
                />
                <p className="text-xs text-gray-500">
                  Séparez les mots-clés par des virgules
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/properties')}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Building className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? 'Mise à jour...' : 'Création...'}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isEditing ? 'Mettre à jour' : 'Créer le bien'}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default PropertyForm;
