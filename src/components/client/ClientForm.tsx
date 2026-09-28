import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/lib/routes';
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
        status: 'prospect',
        budgetMin: 0,
        budgetMax: 0,
        preferredPropertyType: [],
        preferredLocation: [],
        notes: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                firstName: initialData.firstName || '',
                lastName: initialData.lastName || '',
                email: initialData.email || '',
                phone: initialData.phone || '',
                status: initialData.status || 'prospect',
                budgetMin: initialData.budgetMin || 0,
                budgetMax: initialData.budgetMax || 0,
                preferredPropertyType: initialData.preferredPropertyType || [],
                preferredLocation: initialData.preferredLocation || [],
                notes: initialData.notes || ''
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]:
                name === 'budgetMin' || name === 'budgetMax'
                    ? parseFloat(value) || 0
                    : value
        }));
    };

    // preferredPropertyType / preferredLocation are `simple-array` columns, so
    // the DTO takes string[]. The form edits them as a comma separated line.
    const handleListChange = (field: 'preferredPropertyType' | 'preferredLocation') => (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setFormData(prev => ({
            ...prev,
            [field]: e.target.value
                .split(',')
                .map((entry) => entry.trim())
                .filter(Boolean)
        }));
    };

    const preferredPropertyTypeText = (formData.preferredPropertyType || []).join(', ');
    const preferredLocationText = (formData.preferredLocation || []).join(', ');

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (isEditing && initialData?.id) {
                await updateClient({ id: initialData.id, data: formData }).unwrap();
                toast.success("Client mis à jour avec succès");
                navigate(ADMIN_ROUTES.clientDetail(initialData.id));
            } else {
                const result = await createClient(formData).unwrap();
                toast.success("Client créé avec succès");
                navigate(ADMIN_ROUTES.clientDetail(result.id));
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
                            onClick={() => navigate(ADMIN_ROUTES.clients)}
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
                                    {/* Values are the ClientStatus enum; only the
                                        labels are French. "En attente" was never a
                                        ClientStatus value, so it is gone. */}
                                    <SelectItem value="prospect">Prospect</SelectItem>
                                    <SelectItem value="active">Actif</SelectItem>
                                    <SelectItem value="former">Ancien</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="preferredPropertyType">
                                Types de bien recherchés
                            </Label>
                            <Input
                                id="preferredPropertyType"
                                name="preferredPropertyTypeText"
                                value={preferredPropertyTypeText}
                                onChange={handleListChange('preferredPropertyType')}
                                placeholder="appartement, maison"
                            />
                            <p className="text-xs text-gray-500">
                                Séparez les types par des virgules
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="preferredLocation">
                                Localisations souhaitées
                            </Label>
                            <Input
                                id="preferredLocation"
                                name="preferredLocationText"
                                value={preferredLocationText}
                                onChange={handleListChange('preferredLocation')}
                                placeholder="Paris, Lyon"
                            />
                            <p className="text-xs text-gray-500">
                                Séparez les villes par des virgules
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="budgetMin">Budget minimum (€)</Label>
                            <Input
                                id="budgetMin"
                                name="budgetMin"
                                type="number"
                                value={formData.budgetMin}
                                onChange={handleChange}
                                placeholder="150000"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="budgetMax">Budget maximum (€)</Label>
                            <Input
                                id="budgetMax"
                                name="budgetMax"
                                type="number"
                                value={formData.budgetMax}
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
                            onClick={() => navigate(ADMIN_ROUTES.clients)}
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
