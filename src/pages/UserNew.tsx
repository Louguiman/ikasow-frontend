import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useCreateUserMutation } from "@/store/api/usersApi";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import { UserRole } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

const UserNew: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentUser, userType } = useAuth();
  const currentUserRole = (userType || (currentUser as any)?.role) as string;

  const [createUser, { isLoading }] = useCreateUserMutation();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: UserRole.AGENT,
    agencyId: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (value: string) => {
    setFormData((prev) => ({ ...prev, role: value as UserRole }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const userData: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      // Only platform-admin can set agencyId
      if (
        currentUserRole === UserRole.PLATFORM_ADMIN &&
        formData.agencyId
      ) {
        userData.agencyId = formData.agencyId;
      }

      await createUser(userData).unwrap();
      toast.success("L'utilisateur a été créé avec succès.");
      navigate(ADMIN_ROUTES.users);
    } catch (error: any) {
      toast.error(
        error?.data?.message ||
          "Erreur lors de la création de l'utilisateur."
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center">
          <Button
            variant="ghost"
            onClick={() => navigate(ADMIN_ROUTES.users)}
            className="mr-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <h1 className="text-2xl font-bold">Nouvel utilisateur</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations de l'utilisateur</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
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
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
                <p className="text-sm text-gray-500">
                  Minimum 6 caractères
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Rôle *</Label>
                <Select
                  value={formData.role}
                  onValueChange={handleRoleChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    {currentUserRole === UserRole.PLATFORM_ADMIN && (
                      <SelectItem value={UserRole.PLATFORM_ADMIN}>
                        Super Admin
                      </SelectItem>
                    )}
                    <SelectItem value={UserRole.ADMIN}>
                      Administrateur
                    </SelectItem>
                    <SelectItem value={UserRole.AGENT}>Agent</SelectItem>
                    <SelectItem value={UserRole.ACCOUNTANT}>
                      Comptable
                    </SelectItem>
                    <SelectItem value={UserRole.TENANT}>
                      Locataire
                    </SelectItem>
                    <SelectItem value={UserRole.CLIENT}>Client</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {currentUserRole === UserRole.PLATFORM_ADMIN && (
                <div className="space-y-2">
                  <Label htmlFor="agencyId">ID de l'agence (optionnel)</Label>
                  <Input
                    id="agencyId"
                    name="agencyId"
                    value={formData.agencyId}
                    onChange={handleChange}
                    placeholder="Laisser vide pour l'agence actuelle"
                  />
                  <p className="text-sm text-gray-500">
                    Réservé aux super administrateurs
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(ADMIN_ROUTES.users)}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Création...
                    </>
                  ) : (
                    "Créer l'utilisateur"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default UserNew;
