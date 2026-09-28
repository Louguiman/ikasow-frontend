import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { ADMIN_ROUTES } from "@/lib/routes";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";
import { useGetTenantsQuery } from "@/store/api/tenantsApi";
import {
  useCreateLeaseMutation,
  useUpdateLeaseMutation,
  type CreateLeaseDto,
  type Lease,
} from "@/store/api/leasesApi";

interface LeaseFormProps {
  /** Present on the edit route; absent on the new one. */
  lease?: Lease;
  /** From `?tenant=` on the new route, and from the lease being edited. */
  defaultTenantId?: string;
}

/**
 * One form for create and edit.
 *
 * There is no status control, and there is not a missing one: the server creates
 * a lease as `draft` and moves it through `activate`/`terminate`, and a `status`
 * in the body is a 400. The banner below the title says where the lease is in its
 * life instead.
 *
 * The date order is checked here so the message names the field, and the server
 * checks it again (`IsDateAfter`) plus a CHECK constraint — three layers because a
 * date that arrives backwards is the one a user hits most.
 */
export const LeaseForm: React.FC<LeaseFormProps> = ({
  lease,
  defaultTenantId,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(lease);

  const tenantIdFromQuery = searchParams.get("tenant") ?? undefined;
  const initialTenantId = lease?.tenantId ?? defaultTenantId ?? tenantIdFromQuery ?? "";

  const { data: propertiesData } = useGetPropertiesQuery({ page: 1, limit: 100 });
  // A tenant picker rather than a pasted UUID: the tenant comes from the URL on
  // the new route and from the lease on the edit one, and either way the operator
  // should see who they are picking.
  const { data: tenantsData } = useGetTenantsQuery({ page: 1, limit: 100 });

  const [createLease, { isLoading: isCreating }] = useCreateLeaseMutation();
  const [updateLease, { isLoading: isUpdating }] = useUpdateLeaseMutation();

  const [formData, setFormData] = useState<CreateLeaseDto>(() => ({
    tenantId: lease?.tenantId ?? defaultTenantId ?? tenantIdFromQuery ?? "",
    propertyId: lease?.propertyId ?? "",
    startDate: lease?.startDate?.slice(0, 10) ?? "",
    endDate: lease?.endDate?.slice(0, 10) ?? "",
    monthlyRent: Number(lease?.monthlyRent ?? 0),
    depositAmount: Number(lease?.depositAmount ?? 0),
    notes: lease?.notes ?? "",
  }));

  const isSaving = isCreating || isUpdating;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.tenantId) {
      toast.error("Le locataire est obligatoire.");
      return;
    }
    if (!formData.propertyId) {
      toast.error("Veuillez sélectionner un bien.");
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      toast.error("Les dates de début et de fin de bail sont obligatoires.");
      return;
    }
    // `YYYY-MM-DD` compares correctly as strings, so no Date parsing and no
    // timezone to disagree about.
    if (formData.startDate >= formData.endDate) {
      toast.error("La date de début doit précéder la date de fin de bail.");
      return;
    }
    if (formData.monthlyRent < 0) {
      toast.error("Le loyer mensuel ne peut pas être négatif.");
      return;
    }

    try {
      if (lease) {
        await updateLease({ id: lease.id, data: formData }).unwrap();
        toast.success("Le bail a été mis à jour.");
        navigate(ADMIN_ROUTES.leaseDetail(lease.id));
        return;
      }

      const created = await createLease(formData).unwrap();
      toast.success(
        "Le bail a été enregistré comme brouillon. Activez-le pour qu'il prenne effet."
      );
      navigate(ADMIN_ROUTES.leaseDetail(created.id));
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "status" in error &&
        error.status === 403
      ) {
        toast.error("Vous n'avez pas les permissions nécessaires pour gérer les baux.");
      } else {
        toast.error("Erreur lors de l'enregistrement du bail.");
      }
    }
  };

  const handleBack = () => {
    navigate(lease ? ADMIN_ROUTES.leaseDetail(lease.id) : ADMIN_ROUTES.leases);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEdit ? "Modifier le bail" : "Nouveau bail"}
        </h1>
      </div>

      {lease && (
        <p className="text-sm text-gray-500">
          Statut actuel : <strong>{lease.status}</strong>. Le statut ne se modifie
          pas ici — un bail passe en vigueur via « Activer » et se clôture via
          « Résilier ».
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Conditions du bail</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="tenantId">Locataire *</Label>
              <Select
                value={formData.tenantId}
                onValueChange={(value) => handleSelectChange("tenantId", value)}
              >
                <SelectTrigger id="tenantId">
                  <SelectValue placeholder="Sélectionner un locataire" />
                </SelectTrigger>
                <SelectContent>
                  {tenantsData?.data?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.firstName} {t.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="propertyId">Bien *</Label>
              <Select
                value={formData.propertyId}
                onValueChange={(value) => handleSelectChange("propertyId", value)}
              >
                <SelectTrigger id="propertyId">
                  <SelectValue placeholder="Sélectionner un bien" />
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
              <Label htmlFor="startDate">Début du bail *</Label>
              <Input
                id="startDate"
                name="startDate"
                required
                type="date"
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">Fin du bail *</Label>
              <Input
                id="endDate"
                name="endDate"
                required
                type="date"
                value={formData.endDate}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="monthlyRent">Loyer mensuel (€) *</Label>
              <Input
                id="monthlyRent"
                name="monthlyRent"
                required
                type="number"
                step="0.01"
                min="0"
                value={formData.monthlyRent}
                onChange={handleNumberChange}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="depositAmount">Dépôt de garantie (€)</Label>
              <Input
                id="depositAmount"
                name="depositAmount"
                type="number"
                step="0.01"
                min="0"
                value={formData.depositAmount}
                onChange={handleNumberChange}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Clause particulière, inventaire, remise des clés..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={handleBack}>
          Annuler
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="mr-2 h-4 w-4" />
          {isEdit ? "Enregistrer" : "Enregistrer le brouillon"}
        </Button>
      </div>
    </form>
  );
};
