import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  useGetAgencyByIdQuery,
  useUpdateAgencyMutation,
} from "@/store/api/agenciesApi";
import { getStoredUser } from "@/store/api/authApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Settings as SettingsIcon } from "lucide-react";

interface AgencyForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  website: string;
  subdomain: string;
  primaryColor: string;
  secondaryColor: string;
}

const EMPTY_FORM: AgencyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  website: "",
  subdomain: "",
  primaryColor: "",
  secondaryColor: "",
};

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  // A platform admin has no agency of their own, so there is nothing to edit.
  const agencyId =
    (authUser as { agencyId?: string } | null)?.agencyId ??
    getStoredUser()?.agencyId;

  const { data: agency, isLoading } = useGetAgencyByIdQuery(agencyId ?? "", {
    skip: !agencyId,
  });
  const [updateAgency, { isLoading: isSaving }] = useUpdateAgencyMutation();

  const [form, setForm] = useState<AgencyForm>(EMPTY_FORM);

  useEffect(() => {
    if (!agency) return;
    setForm({
      name: agency.name ?? "",
      email: agency.email ?? "",
      phone: agency.phone ?? "",
      address: agency.address ?? "",
      city: agency.city ?? "",
      postalCode: agency.postalCode ?? "",
      website: agency.website ?? "",
      subdomain: agency.subdomain ?? "",
      primaryColor: agency.primaryColor ?? "",
      secondaryColor: agency.secondaryColor ?? "",
    });
  }, [agency]);

  const handleChange =
    (field: keyof AgencyForm) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }));
    };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!agencyId) return;

    // Send exactly the fields UpdateAgencyDto declares. The backend rejects
    // unknown keys (forbidNonWhitelisted), so spreading the fetched agency
    // here would 400.
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      city: form.city,
      postalCode: form.postalCode,
      website: form.website,
      subdomain: form.subdomain,
      primaryColor: form.primaryColor,
      secondaryColor: form.secondaryColor,
    };

    try {
      await updateAgency({ id: agencyId, data: payload }).unwrap();
      toast.success("Paramètres enregistrés.");
    } catch {
      toast.error("Erreur lors de l'enregistrement des paramètres.");
    }
  };

  if (!agencyId) {
    return (
      <DashboardLayout>
        <Card>
          <CardHeader>
            <CardTitle>Paramètres</CardTitle>
            <CardDescription>
              Votre compte n'est rattaché à aucune agence, il n'y a donc rien à
              configurer ici.
            </CardDescription>
          </CardHeader>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(ADMIN_ROUTES.dashboard)}
            aria-label="Retour"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              Paramètres
            </h1>
            <p className="text-sm text-muted-foreground">
              Identité et couleurs de votre agence.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Coordonnées</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom de l'agence</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={handleChange("name")}
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange("email")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input
                        id="phone"
                        value={form.phone}
                        onChange={handleChange("phone")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse</Label>
                    <Input
                      id="address"
                      value={form.address}
                      onChange={handleChange("address")}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Code postal</Label>
                      <Input
                        id="postalCode"
                        value={form.postalCode}
                        onChange={handleChange("postalCode")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">Ville</Label>
                      <Input
                        id="city"
                        value={form.city}
                        onChange={handleChange("city")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">Site web</Label>
                    <Input
                      id="website"
                      value={form.website}
                      onChange={handleChange("website")}
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Portail public</CardTitle>
              <CardDescription>
                Le sous-domaine identifie votre agence dans les URL publiques
                (/api/public/&lt;sous-domaine&gt;/...). Il doit être unique.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subdomain">Sous-domaine</Label>
                <Input
                  id="subdomain"
                  value={form.subdomain}
                  onChange={handleChange("subdomain")}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Couleur principale</Label>
                  <Input
                    id="primaryColor"
                    value={form.primaryColor}
                    onChange={handleChange("primaryColor")}
                    placeholder="#2563eb"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Couleur secondaire</Label>
                  <Input
                    id="secondaryColor"
                    value={form.secondaryColor}
                    onChange={handleChange("secondaryColor")}
                    placeholder="#1e40af"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSaving || isLoading}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
