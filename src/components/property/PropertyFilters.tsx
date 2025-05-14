
import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface PropertyFiltersProps {
  onFilterChange: (filters: any) => void;
}

const PropertyFilters: React.FC<PropertyFiltersProps> = ({ onFilterChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [filters, setFilters] = React.useState({
    type: '',
    status: '',
    minPrice: 0,
    maxPrice: 2000000,
    minArea: 0,
    maxArea: 500,
    bedrooms: '',
    bathrooms: ''
  });

  const handleChange = (key: string, value: any) => {
    const updatedFilters = { ...filters, [key]: value };
    setFilters(updatedFilters);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange(filters);
  };

  const handleReset = () => {
    setFilters({
      type: '',
      status: '',
      minPrice: 0,
      maxPrice: 2000000,
      minArea: 0,
      maxArea: 500,
      bedrooms: '',
      bathrooms: ''
    });
    onFilterChange({});
  };

  return (
    <div className="mb-6 bg-white rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <SlidersHorizontal className="mr-2 h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-medium">Filtres</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
        >
          {isOpen ? 'Masquer' : 'Afficher'}
        </Button>
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type de bien</Label>
              <Select 
                onValueChange={(value) => handleChange('type', value)}
                value={filters.type}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les types</SelectItem>
                  <SelectItem value="apartment">Appartement</SelectItem>
                  <SelectItem value="house">Maison</SelectItem>
                  <SelectItem value="office">Bureau</SelectItem>
                  <SelectItem value="land">Terrain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select 
                onValueChange={(value) => handleChange('status', value)}
                value={filters.status}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les statuts</SelectItem>
                  <SelectItem value="for-sale">À Vendre</SelectItem>
                  <SelectItem value="for-rent">À Louer</SelectItem>
                  <SelectItem value="sold">Vendu</SelectItem>
                  <SelectItem value="rented">Loué</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Chambres</Label>
              <Select 
                onValueChange={(value) => handleChange('bedrooms', value)}
                value={filters.bedrooms}
              >
                <SelectTrigger id="bedrooms">
                  <SelectValue placeholder="Indifférent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Indifférent</SelectItem>
                  <SelectItem value="1">1+</SelectItem>
                  <SelectItem value="2">2+</SelectItem>
                  <SelectItem value="3">3+</SelectItem>
                  <SelectItem value="4">4+</SelectItem>
                  <SelectItem value="5">5+</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Salles de bain</Label>
              <Select 
                onValueChange={(value) => handleChange('bathrooms', value)}
                value={filters.bathrooms}
              >
                <SelectTrigger id="bathrooms">
                  <SelectValue placeholder="Indifférent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Indifférent</SelectItem>
                  <SelectItem value="1">1+</SelectItem>
                  <SelectItem value="2">2+</SelectItem>
                  <SelectItem value="3">3+</SelectItem>
                  <SelectItem value="4">4+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Prix (€)</Label>
                <span className="text-sm text-gray-500">
                  {filters.minPrice.toLocaleString()} € - {filters.maxPrice.toLocaleString()} €
                </span>
              </div>
              <Slider
                defaultValue={[filters.minPrice, filters.maxPrice]}
                max={2000000}
                step={10000}
                onValueChange={([min, max]) => {
                  handleChange('minPrice', min);
                  handleChange('maxPrice', max);
                }}
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Surface (m²)</Label>
                <span className="text-sm text-gray-500">
                  {filters.minArea} - {filters.maxArea} m²
                </span>
              </div>
              <Slider
                defaultValue={[filters.minArea, filters.maxArea]}
                max={500}
                step={5}
                onValueChange={([min, max]) => {
                  handleChange('minArea', min);
                  handleChange('maxArea', max);
                }}
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              <X className="mr-2 h-4 w-4" /> Réinitialiser
            </Button>
            <Button type="submit">
              <Search className="mr-2 h-4 w-4" /> Appliquer
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default PropertyFilters;
