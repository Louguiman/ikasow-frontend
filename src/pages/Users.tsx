import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Plus, Search, Loader2, Edit, Trash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useGetUsersQuery, useDeleteUserMutation } from "@/store/api/usersApi";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  // Build filters object for RTK Query
  const filters = {
    page: 1,
    limit: 50,
    ...(searchTerm && { search: searchTerm }),
  };

  // Use RTK Query to fetch users
  const { data, isLoading, error } = useGetUsersQuery(filters);

  const [deleteUserMutation, { isLoading: isDeleting }] = useDeleteUserMutation();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleAddUser = () => {
    navigate("/users/new");
  };

  const handleEditUser = (userId: string) => {
    navigate(`/users/edit/${userId}`);
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    try {
      await deleteUserMutation(userId).unwrap();
      toast.success(`L'utilisateur ${userName} a été supprimé avec succès.`);
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'utilisateur.");
    }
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
          <h1 className="text-2xl font-bold tracking-tight">
            Gestion des utilisateurs
          </h1>
          <PermissionGate
            allowedRoles={[UserRole.PLATFORM_ADMIN, UserRole.ADMIN]}
          >
            <Button onClick={handleAddUser}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter un utilisateur
            </Button>
          </PermissionGate>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher un utilisateur..."
              className="pl-10 w-full md:w-80"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
            <span className="ml-2 text-ikasow-blue">
              Chargement des utilisateurs...
            </span>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-4 rounded-md">
            Une erreur est survenue lors du chargement des utilisateurs.
            Veuillez réessayer ultérieurement.
          </div>
        ) : (
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.data && data.data.length > 0 ? (
                  data.data.map((user) => (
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
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <PermissionGate
                            allowedRoles={[
                              UserRole.PLATFORM_ADMIN,
                              UserRole.ADMIN,
                            ]}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditUser(user.id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </PermissionGate>
                          <PermissionGate
                            allowedRoles={[
                              UserRole.PLATFORM_ADMIN,
                              UserRole.ADMIN,
                            ]}
                          >
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                  <Trash className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Êtes-vous sûr ?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Cette action ne peut pas être annulée. Cela
                                    supprimera définitivement l'utilisateur{" "}
                                    {user.firstName} {user.lastName}.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDeleteUser(
                                        user.id,
                                        `${user.firstName} ${user.lastName}`
                                      )
                                    }
                                  >
                                    Continuer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </PermissionGate>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      Aucun utilisateur trouvé
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UsersPage;
