import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/store/api/authApi";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, User } from "lucide-react";

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const EMPTY_FORM: ProfileForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { data: profile, isLoading } = useGetProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [passwordTouched, setPasswordTouched] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm({
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      email: profile.email ?? "",
      // Never prefill a password: the API only ever returns the hash-free
      // user, and an empty field means "leave unchanged" on PATCH.
      password: "",
    });
  }, [profile]);

  const handleChange =
    (field: keyof ProfileForm) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }));
      if (field === "password") setPasswordTouched(true);
    };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // UpdateProfileDto only accepts these four fields, and the profile route
    // is the one that cannot escalate role/agencyId. Sending the whole
    // user object here would 400 on forbidNonWhitelisted.
    const payload: Partial<ProfileForm> = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
    };
    if (passwordTouched && form.password.length > 0) {
      payload.password = form.password;
    }

    try {
      await updateProfile(payload).unwrap();
      toast.success("Profil mis à jour.");
      setPasswordTouched(false);
      setForm((previous) => ({ ...previous, password: "" }));
    } catch {
      toast.error("Erreur lors de la mise à jour du profil.");
    }
  };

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
              <User className="h-5 w-5" />
              Mon Profil
            </h1>
            <p className="text-sm text-muted-foreground">
              Ces informations vous concernent uniquement.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations personnelles</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Prénom</Label>
                    <Input
                      id="firstName"
                      value={form.firstName}
                      onChange={handleChange("firstName")}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Nom</Label>
                    <Input
                      id="lastName"
                      value={form.lastName}
                      onChange={handleChange("lastName")}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange("email")}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Nouveau mot de passe</Label>
                  <Input
                    id="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange("password")}
                    autoComplete="new-password"
                    placeholder="Laisser vide pour ne pas le modifier"
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Enregistrer
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
