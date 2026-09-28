import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  useGetUserByIdQuery,
  useDeleteUserMutation,
} from "@/store/api/usersApi";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Loader2,
  User,
  Mail,
  Calendar,
  Edit,
  Trash,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Use RTK Query hooks
  const { data: user, isLoading, error } = useGetUserByIdQuery(id || "", {
    skip: !id,
  });

  const [deleteUserMutation, { isLoading: isDeleting }] =
    useDeleteUserMutation();

  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteUserMutation(id).unwrap();
      toast.success("L'utilisateur a été supprimé avec succès.");
      navigate(ADMIN_ROUTES.users);
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'utilisateur.");
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement de l'utilisateur...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !user) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Cet utilisateur n'a pas pu être trouvé ou vous n'êtes pas autorisé à
          y accéder.
        </div>
      </DashboardLayout>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case UserRole.PLATFORM_ADMIN:
        return "bg-purple-100 text-purple-800";
      case UserRole.ADMIN:
        return "bg-blue-100 text-blue-800";
      case UserRole.AGENT:
        return "bg-green-100 text-green-800";
      case UserRole.ACCOUNTANT:
        return "bg-yellow-100 text-yellow-800";
      case UserRole.TENANT:
        return "bg-gray-100 text-gray-800";
      case UserRole.CLIENT:
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case UserRole.PLATFORM_ADMIN:
        return "Super Admin";
      case UserRole.ADMIN:
        return "Administrateur";
      case UserRole.AGENT:
        return "Agent";
      case UserRole.ACCOUNTANT:
        return "Comptable";
      case UserRole.TENANT:
        return "Locataire";
      case UserRole.CLIENT:
        return "Client";
      default:
        return role;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              onClick={() => navigate(ADMIN_ROUTES.users)}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Retour
            </Button>
            <h1 className="text-2xl font-bold">
              {user.firstName} {user.lastName}
            </h1>
            <Badge
              variant={user.isActive ? "default" : "secondary"}
              className="ml-2"
            >
              {user.isActive ? "Actif" : "Inactif"}
            </Badge>
          </div>
          <div className="flex space-x-2">
            <PermissionGate
              route="PATCH /users/:id"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ADMIN_ROUTES.userEdit(user.id))}
              >
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </PermissionGate>
            <PermissionGate
              route="DELETE /users/:id"
            >
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash className="h-4 w-4 mr-2" />
                    Supprimer
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action ne peut pas être annulée. Cela supprimera
                      définitivement l'utilisateur {user.firstName}{" "}
                      {user.lastName} et toutes les données associées.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>
                      Continuer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </PermissionGate>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <User className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  {user.firstName} {user.lastName}
                </span>
              </div>
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-gray-500" />
                <a
                  href={`mailto:${user.email}`}
                  className="text-ikasow-blue hover:underline"
                >
                  {user.email}
                </a>
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Créé le {formatDate(user.createdAt)}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Mis à jour le {formatDate(user.updatedAt)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rôle et permissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <Shield className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700 mr-2">Rôle:</span>
                <Badge className={getRoleBadgeColor(user.role)}>
                  {getRoleLabel(user.role)}
                </Badge>
              </div>
              {user.agencyId && (
                <div className="flex items-center">
                  <span className="text-gray-700">
                    Agence ID: {user.agencyId}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UserDetail;
