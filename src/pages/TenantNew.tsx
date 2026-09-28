import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import {
  useCreateTenantMutation,
  CreateTenantDto,
  PaymentFrequency,
  TenantStatus,
} from "@/store/api/tenantsApi";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";

const TenantNewPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: propertiesData } = useGetPropertiesQuery({ page: 1, limit: 100 });
  const [createTenant, { isLoading: isCreating }] = useCreateTenantMutation();

  const [formData, setFormData] = useState<CreateTenantDto>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    propertyId: "",
    paymentFrequency: "monthly" as PaymentFrequency,
    status: "pending" as TenantStatus,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // These are all @IsNotEmpty on the DTO. Checking here turns an opaque 400
    // into a message that names the missing field.
    if (!formData.propertyId) {
      toast.error("Veuillez sélectionner une propriété.");
      return;
    }
    try {
      const result = await createTenant(formData).unwrap();
      toast.success("Le locataire a été créé avec succès.");
      // Straight to the lease form. The four contract fields left this form with
      // their columns, and sending them is now a 400, so the only way to record
      // terms for a brand new tenant is to ask for them next.
      navigate(ADMIN_ROUTES.leaseNew(result.id));
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error && error.status === 403) {
        toast.error("Vous n'avez pas les permissions nécessaires pour créer un locataire.");
      } else {
        toast.error("Erreur lors de la création du locataire.");
      }
    }
  };

  const handleBack = () => {
    navigate(ADMIN_ROUTES.tenants);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">
            Nouveau locataire
          </h1>
        </div>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Informations du locataire</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+33 6 12 34 56 78"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="propertyId">Propriété *</Label>
                  <Select
                    value={formData.propertyId}
                    onValueChange={(value) => handleSelectChange("propertyId", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une propriété" />
                    </SelectTrigger>
                    <SelectContent>
                      {propertiesData?.data?.map((property) => (
                        <SelectItem key={property.id} value={property.id}>
                          {property.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Statut *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleSelectChange("status", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Actif</SelectItem>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="inactive">Inactif</SelectItem>
                      <SelectItem value="terminated">Résilié</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/*
                  Début/fin du bail, loyer et dépôt de garantie ne sont plus
                  saisis ici : ces colonnes ont été retirées de `tenants`
                  (1764366900000) et vivent dans `leases`. Le locataire est
                  enregistré d'abord, puis ses conditions de bail.
                */}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentFrequency">Fréquence de paiement *</Label>
                <Select
                  value={formData.paymentFrequency}
                  onValueChange={(value) =>
                    handleSelectChange("paymentFrequency", value)
                  }
                >
                  <SelectTrigger id="paymentFrequency">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Mensuel</SelectItem>
                    <SelectItem value="quarterly">Trimestriel</SelectItem>
                    <SelectItem value="yearly">Annuel</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={handleBack}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Création...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Créer le locataire
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default TenantNewPage;
