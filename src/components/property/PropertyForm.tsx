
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
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
  type CreatePropertyDto,
  type UpdatePropertyDto,
  type Property,
} from '@/store/api/propertiesApi';
import { ADMIN_ROUTES } from '@/lib/routes';
import { PROPERTY_TYPE_OPTIONS, PROPERTY_OPERATION_OPTIONS } from '@/lib/propertyOptions';
import { Building, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface PropertyFormProps {
  initialData?: Property;
  isEditing?: boolean;
}

const PropertyForm: React.FC<PropertyFormProps> = ({
  initialData,
  isEditing = false
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreatePropertyDto>({
    title: '',
    address: '',
    city: '',
    postalCode: '',
    price: 0,
    type: 'apartment',
    operationType: 'sale',
    size: 0,
    rooms: 0,
    bedrooms: 0,
    bathrooms: 0,
    description: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: []
  });

  // Initialize form data from props if available
  useEffect(() => {
    if (!initialData) return;
    setFormData({
      title: initialData.title ?? '',
      address: initialData.address ?? '',
      city: initialData.city ?? '',
      postalCode: initialData.postalCode ?? '',
      price: initialData.price ?? 0,
      type: initialData.type ?? 'apartment',
      operationType: (initialData as { operationType?: CreatePropertyDto['operationType'] })
        .operationType ?? 'sale',
      size: initialData.size ?? 0,
      rooms: initialData.rooms ?? 0,
      bedrooms: initialData.bedrooms ?? 0,
      bathrooms: initialData.bathrooms ?? 0,
      description: initialData.description ?? '',
      seoTitle: initialData.seoTitle ?? '',
      seoDescription: initialData.seoDescription ?? '',
      seoKeywords: initialData.seoKeywords ?? []
    });
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // seoKeywords is a string[] on the DTO but is edited as one comma
    // separated line, so it is split here rather than posted as a string.
    if (name === 'seoKeywordsText') {
      setFormData(prev => ({
        ...prev,
        seoKeywords: value
          .split(',')
          .map((keyword) => keyword.trim())
          .filter(Boolean)
      }));
      return;
    }

    if (name === 'price' || name === 'size') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else if (
      name === 'rooms' ||
      name === 'bedrooms' ||
      name === 'bathrooms'
    ) {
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

    // Send exactly the fields the DTO declares. It carries no `status`,
    // `imageUrl` or `area`: status moves through the publish/unpublish
    // endpoints and images through the upload endpoint, so posting them here
    // was rejected outright by forbidNonWhitelisted.
    const payload: CreatePropertyDto = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      operationType: formData.operationType,
      address: formData.address,
      city: formData.city,
      postalCode: formData.postalCode,
      price: formData.price,
      size: formData.size,
      rooms: formData.rooms,
      bedrooms: formData.bedrooms,
      bathrooms: formData.bathrooms,
      seoTitle: formData.seoTitle || undefined,
      seoDescription: formData.seoDescription || undefined,
      seoKeywords:
        formData.seoKeywords && formData.seoKeywords.length > 0
          ? formData.seoKeywords
          : undefined,
    };

    try {
      if (isEditing && initialData?.id) {
        await updateProperty({ id: initialData.id, data: payload as UpdatePropertyDto }).unwrap();
        toast.success('Le bien a été mis à jour.');
        navigate(ADMIN_ROUTES.propertyDetail(initialData.id));
      } else {
        const result = await createProperty(payload).unwrap();
        toast.success('Le bien a été créé.');
        navigate(ADMIN_ROUTES.propertyDetail(result.id));
      }
    } catch (error: any) {
      toast.error(
        error?.data?.message ||
          'Une erreur est survenue lors de l\'enregistrement du bien'
      );
    } finally {
      setLoading(false);
    }
  };

  // The DTO holds seoKeywords as string[]; the input edits it as one line.
  const seoKeywordsText = (formData.seoKeywords ?? []).join(', ');

  const [createProperty] = useCreatePropertyMutation();
  const [updateProperty] = useUpdatePropertyMutation();

  const typeOptions = PROPERTY_TYPE_OPTIONS;

  // The DTO requires all of these; a property missing one cannot be created,
  // let alone published.
  const isReadyForPublishing = Boolean(
    formData.title &&
      formData.description &&
      formData.price > 0 &&
      formData.address &&
      formData.city &&
      formData.postalCode &&
      formData.size > 0
  );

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
              <Label htmlFor="operationType">Type d'opération</Label>
              <Select
                value={formData.operationType}
                onValueChange={(value) =>
                  handleSelectChange('operationType', value)
                }
                required
              >
                <SelectTrigger id="operationType">
                  <SelectValue placeholder="Type d'opération" />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_OPERATION_OPTIONS.map((option) => (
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
              <Label htmlFor="postalCode">Code postal *</Label>
              <Input
                id="postalCode"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                placeholder="75008"
                required
              />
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
              <Label htmlFor="size">Surface (m²)</Label>
              <Input
                id="size"
                name="size"
                type="number"
                value={formData.size}
                onChange={handleChange}
                placeholder="75"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rooms">Pièces</Label>
              <Input
                id="rooms"
                name="rooms"
                type="number"
                value={formData.rooms}
                onChange={handleChange}
                placeholder="3"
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
                  <Label htmlFor="seoTitle">Titre SEO</Label>
                  <span className={`text-xs ${(formData.seoTitle?.length || 0) < 30 || (formData.seoTitle?.length || 0) > 60
                      ? 'text-orange-600'
                      : 'text-green-600'
                    }`}>
                    {formData.seoTitle?.length || 0} / 60 caractères (recommandé: 30-60)
                  </span>
                </div>
                <Input
                  id="seoTitle"
                  name="seoKeywordsText"
                  value={formData.seoTitle || ''}
                  onChange={handleChange}
                  placeholder="Ex: Appartement 3 pièces à Paris 8ème - 75m²"
                  maxLength={60}
                />
                {!formData.seoTitle && formData.title && formData.city && (
                  <p className="text-xs text-gray-500">
                    Par défaut: {formData.title} - {formData.city}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="seoDescription">Description SEO</Label>
                  <span className={`text-xs ${(formData.seoDescription?.length || 0) < 120 || (formData.seoDescription?.length || 0) > 160
                      ? 'text-orange-600'
                      : 'text-green-600'
                    }`}>
                    {formData.seoDescription?.length || 0} / 160 caractères (recommandé: 120-160)
                  </span>
                </div>
                <Textarea
                  id="seoDescription"
                  name="seoDescription"
                  value={formData.seoDescription || ''}
                  onChange={handleChange}
                  placeholder="Ex: Découvrez ce magnifique appartement de 75m² avec 3 pièces, situé dans le 8ème arrondissement de Paris. Idéal pour une famille."
                  rows={3}
                  maxLength={160}
                />
                {!formData.seoDescription && formData.description && (
                  <p className="text-xs text-gray-500">
                    Par défaut: {formData.description.substring(0, 150)}...
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="seoKeywords">Mots-clés SEO</Label>
                <Input
                  id="seoKeywords"
                  name="seoKeywordsText"
                  value={seoKeywordsText}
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
