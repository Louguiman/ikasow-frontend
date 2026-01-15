import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useCreateClientMutation, useUpdateClientMutation, CreateClientDto } from '@/store/api/clientsApi';
import { Save, ArrowLeft, UserPlus, Loader2 } from 'lucide-react';

interface ClientFormProps {
    initialData?: any;
    isEditing?: boolean;
}

const ClientForm: React.FC<ClientFormProps> = ({
    initialData,
    isEditing = false
}) => {
    const navigate = useNavigate();
    const [createClient, { isLoading: isCreating }] = useCreateClientMutation();
    const [updateClient, { isLoading: isUpdating }] = useUpdateClientMutation();

    const [formData, setFormData] = useState<CreateClientDto>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        city: '',
        postalCode: '',
        status: 'Prospect',
        budget: 0,
        propertyType: '',
        notes: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                firstName: initialData.firstName || '',
                lastName: initialData.lastName || '',
                email: initialData.email || '',
                phone: initialData.phone || '',
                city: initialData.city || '',
                postalCode: initialData.postalCode || '',
                status: initialData.status || 'Prospect',
                budget: initialData.budget || 0,
                propertyType: initialData.propertyType || '',
                notes: initialData.notes || ''
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'budget' ? parseFloat(value) || 0 : value
        }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (isEditing && initialData?.id) {
                await updateClient({ id: initialData.id, data: formData }).unwrap();
                toast.success("Client mis à jour avec succès");
                navigate(`/clients/${initialData.id}`);
            } else {
                const result = await createClient(formData).unwrap();
                toast.success("Client créé avec succès");
                navigate(`/clients/${result.id}`);
            }
        } catch (error: any) {
            console.error("Error submitting client form:", error);
            toast.error(error?.data?.message || "Une erreur est survenue lors de l'enregistrement du client");
        }
    };

    const isLoading = isCreating || isUpdating;

    return (
        <Card>
            <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center mb-6">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => navigate('/clients')}
                            className="mr-2"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Retour
                        </Button>
                        <h2 className="text-xl font-semibold">
                            {isEditing ? 'Modifier le client' : 'Ajouter un nouveau client'}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">Prénom *</Label>
                            <Input
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="Jean"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="lastName">Nom *</Label>
                            <Input
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Dupont"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="jean.dupont@exemple.com"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Téléphone</Label>
                            <Input
                                id="phone"
                                name="phone"
                                value={formData.phone || ''}
                                onChange={handleChange}
                                placeholder="+33 6 12 34 56 78"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="city">Ville</Label>
                            <Input
                                id="city"
                                name="city"
                                value={formData.city || ''}
                                onChange={handleChange}
                                placeholder="Paris"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="postalCode">Code Postal</Label>
                            <Input
                                id="postalCode"
                                name="postalCode"
                                value={formData.postalCode || ''}
                                onChange={handleChange}
                                placeholder="75001"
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
                                    <SelectValue placeholder="Statut du client" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Prospect">Prospect</SelectItem>
                                    <SelectItem value="En attente">En attente</SelectItem>
                                    <SelectItem value="Actif">Actif</SelectItem>
                                    <SelectItem value="Ancien">Ancien</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="propertyType">Type de bien recherché</Label>
                            <Select
                                value={formData.propertyType}
                                onValueChange={(value) => handleSelectChange('propertyType', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner un type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="appartement">Appartement</SelectItem>
                                    <SelectItem value="maison">Maison</SelectItem>
                                    <SelectItem value="terrain">Terrain</SelectItem>
                                    <SelectItem value="bureau">Bureau</SelectItem>
                                    <SelectItem value="commerce">Commerce</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="budget">Budget Maximum (€)</Label>
                            <Input
                                id="budget"
                                name="budget"
                                type="number"
                                value={formData.budget}
                                onChange={handleChange}
                                placeholder="250000"
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="notes">Notes & Préférences</Label>
                            <Textarea
                                id="notes"
                                name="notes"
                                value={formData.notes || ''}
                                onChange={handleChange}
                                placeholder="Détails supplémentaires sur la recherche..."
                                rows={4}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate('/clients')}
                            disabled={isLoading}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Enregistrement...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />
                                    {isEditing ? 'Mettre à jour' : 'Créer le client'}
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

export default ClientForm;
