import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  useGetAgencyByIdQuery,
  useDeleteAgencyMutation,
} from "@/store/api/agenciesApi";
import { useGetUsersQuery } from "@/store/api/usersApi";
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
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Trash,
  ArrowLeft,
  Globe,
  Users,
} from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const AgencyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Use RTK Query hooks
  const { data: agency, isLoading, error } = useGetAgencyByIdQuery(id || "", {
    skip: !id,
  });

  // Fetch users for this agency
  const { data: usersData, isLoading: isLoadingUsers } = useGetUsersQuery(
    { page: 1, limit: 100, agencyId: id },
    { skip: !id }
  );

  const [deleteAgencyMutation] = useDeleteAgencyMutation();

  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteAgencyMutation(id).unwrap();
      toast.success("L'agence a été supprimée avec succès.");
      navigate("/agencies");
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'agence.");
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement de l'agence...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !agency) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Cette agence n'a pas pu être trouvée ou vous n'êtes pas autorisé à y
          accéder.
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
              onClick={() => navigate("/agencies")}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Retour
            </Button>
            <h1 className="text-2xl font-bold">{agency.name}</h1>
            <Badge
              variant={agency.isActive ? "default" : "secondary"}
              className="ml-2"
            >
              {agency.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
          <div className="flex space-x-2">
            <PermissionGate allowedRoles={[UserRole.PLATFORM_ADMIN]}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/agencies/edit/${agency.id}`)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </PermissionGate>
            <PermissionGate allowedRoles={[UserRole.PLATFORM_ADMIN]}>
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
                      définitivement l'agence {agency.name} et toutes les
                      données associées.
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
              <CardTitle>Informations générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <Building className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">{agency.name}</span>
              </div>
              {agency.email && (
                <div className="flex items-center">
                  <Mail className="h-4 w-4 mr-2 text-gray-500" />
                  <a
                    href={`mailto:${agency.email}`}
                    className="text-ikasow-blue hover:underline"
                  >
                    {agency.email}
                  </a>
                </div>
              )}
              {agency.phone && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-2 text-gray-500" />
                  <a
                    href={`tel:${agency.phone}`}
                    className="text-ikasow-blue hover:underline"
                  >
                    {agency.phone}
                  </a>
                </div>
              )}
              {agency.website && (
                <div className="flex items-center">
                  <Globe className="h-4 w-4 mr-2 text-gray-500" />
                  <a
                    href={agency.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ikasow-blue hover:underline"
                  >
                    {agency.website}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Adresse</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {agency.address && (
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-gray-700">{agency.address}</span>
                </div>
              )}
              {agency.city && (
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-gray-700">
                    {agency.postalCode && `${agency.postalCode} `}
                    {agency.city}
                  </span>
                </div>
              )}
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Créée le {formatDate(agency.createdAt)}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Mise à jour le {formatDate(agency.updatedAt)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {agency.description && (
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{agency.description}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Utilisateurs de l'agence ({usersData?.total || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingUsers ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
              </div>
            ) : usersData?.data && usersData.data.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersData.data.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.firstName} {user.lastName}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge className={getRoleBadgeColor(user.role)}>
                          {getRoleLabel(user.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isActive ? "default" : "secondary"}
                        >
                          {user.isActive ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Aucun utilisateur dans cette agence
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AgencyDetail;
