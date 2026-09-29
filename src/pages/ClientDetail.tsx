import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useGetClientByIdQuery, useDeleteClientMutation } from "@/store/api/clientsApi";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";
import {
  useGetActivitiesQuery,
  useCreateActivityMutation,
  ACTIVITY_TYPE_LABELS,
  type ActivityType,
} from "@/store/api/activitiesApi";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Phone,
  MapPin,
  Calendar,
  Edit,
  Trash,
  ArrowLeft,
  Search,
  Building,
} from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

const ClientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Use RTK Query hooks
  const {
    data: client,
    isLoading,
    error,
  } = useGetClientByIdQuery(id || '', {
    skip: !id,
  });

  const [deleteClientMutation, { isLoading: isDeleting }] = useDeleteClientMutation();

  /**
   * The client's CRM interaction log (activities). The list is scoped to this
   * client via `clientId`; a quick log form records a new interaction, attributed
   * to the caller by the backend.
   */
  const { data: activitiesData, isLoading: isLoadingActivities } = useGetActivitiesQuery(
    { clientId: id ?? "", page: 1, limit: 10 },
    { skip: !id }
  );
  const { data: allProperties } = useGetPropertiesQuery({ page: 1, limit: 100 });
  const [createActivity, { isLoading: isLoggingActivity }] = useCreateActivityMutation();
  const [activityForm, setActivityForm] = useState({
    type: "phone-call" as ActivityType,
    propertyId: "",
    notes: "",
  });

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!activityForm.notes.trim()) {
      toast.error("Veuillez saisir une note sur l'échange.");
      return;
    }
    try {
      await createActivity({
        clientId: id,
        type: activityForm.type,
        ...(activityForm.propertyId ? { propertyId: activityForm.propertyId } : {}),
        notes: activityForm.notes,
      }).unwrap();
      toast.success("L'échange a été enregistré.");
      setActivityForm({ type: "phone-call", propertyId: "", notes: "" });
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement de l'échange.");
    }
  };

  /**
   * Matching properties come from the properties list, filtered by this
   * client's own criteria.
   *
   * The legacy `GET /clients/match-properties` (which answered with *clients*
   * carrying a matchScore, no client id, and rendered scored clients as if they
   * were properties) has been removed. The properties list supports the three
   * filters we need (type / city / maxPrice).
   *
   * The client's preferences are arrays; the list filter takes a single value,
   * so the first entry is used as the representative criterion.
   */
  const matchFilters = {
    page: 1,
    limit: 5,
    ...(client?.budgetMax ? { maxPrice: client.budgetMax } : {}),
    ...(client?.budgetMin ? { minPrice: client.budgetMin } : {}),
    ...(client?.preferredPropertyType?.[0]
      ? { type: client.preferredPropertyType[0] }
      : {}),
    ...(client?.preferredLocation?.[0]
      ? { city: client.preferredLocation[0] }
      : {}),
  };
  const hasMatchCriteria =
    client?.budgetMax !== undefined ||
    client?.preferredPropertyType?.length !== 0 ||
    client?.preferredLocation?.length !== 0;

  const {
    data: matchedProperties,
    isLoading: isLoadingMatches,
  } = useGetPropertiesQuery(matchFilters, {
    skip: !client || !hasMatchCriteria,
  });

  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteClientMutation(id).unwrap();
      toast.success("Le client a été supprimé avec succès.");
      navigate(ADMIN_ROUTES.clients);
    } catch (error) {
      toast.error("Erreur lors de la suppression du client.");
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">Chargement du client...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !client) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce client n'a pas pu être trouvé ou vous n'êtes pas autorisé à y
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Actif":
        return "bg-green-100 text-green-800";
      case "Prospect":
        return "bg-blue-100 text-blue-800";
      case "Ancien":
        return "bg-gray-100 text-gray-800";
      case "En attente":
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              onClick={() => navigate(ADMIN_ROUTES.clients)}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Retour
            </Button>
            <h1 className="text-2xl font-bold">
              {client.firstName} {client.lastName}
            </h1>
            <Badge className={getStatusColor(client.status)}>
              {client.status}
            </Badge>
          </div>
          <div className="flex space-x-2">
            <PermissionGate
              route="PATCH /clients/:id"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ADMIN_ROUTES.clientEdit(client.id))}
              >
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </PermissionGate>
            <PermissionGate
              route="DELETE /clients/:id"
            >
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isDeleting}>
                    {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash className="h-4 w-4 mr-2" />}
                    Supprimer
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action ne peut pas être annulée. Cela supprimera
                      définitivement le client
                      {client.firstName} {client.lastName} et toutes les données
                      associées.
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <User className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  {client.firstName} {client.lastName}
                </span>
              </div>
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-gray-500" />
                <a
                  href={`mailto:${client.email}`}
                  className="text-ikasow-blue hover:underline"
                >
                  {client.email}
                </a>
              </div>
              {client.phone && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-2 text-gray-500" />
                  <a
                    href={`tel:${client.phone}`}
                    className="text-ikasow-blue hover:underline"
                  >
                    {client.phone}
                  </a>
                </div>
              )}
              {client.preferredLocation && client.preferredLocation.length > 0 && (
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-gray-700">
                    Recherche à : {client.preferredLocation.join(', ')}
                  </span>
                </div>
              )}
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Client depuis {formatDate(client.createdAt)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Préférences de recherche</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Budget:</span>
                <span className="font-semibold">
                  {client.budgetMin || client.budgetMax
                    ? `${(client.budgetMin ?? 0).toLocaleString()} € – ${(client.budgetMax ?? 0).toLocaleString()} €`
                    : 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Types de bien:</span>
                <span className="font-semibold capitalize">
                  {client.preferredPropertyType?.length
                    ? client.preferredPropertyType.join(', ')
                    : 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Villes:</span>
                <span className="font-semibold">
                  {client.preferredLocation?.length
                    ? client.preferredLocation.join(', ')
                    : 'N/A'}
                </span>
              </div>
              {client.notes && (
                <div className="mt-4">
                  <span className="text-sm text-gray-500 block mb-1">Notes:</span>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md italic">
                    {client.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Biens Correspondants</CardTitle>
              <Search className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              {isLoadingMatches ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
                </div>
              ) : matchedProperties?.data && matchedProperties.data.length > 0 ? (
                <div className="space-y-3">
                  {matchedProperties.data.map((property) => (
                    <div
                      key={property.id}
                      className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md border border-transparent hover:border-gray-100 cursor-pointer transition-colors"
                      onClick={() => navigate(ADMIN_ROUTES.propertyDetail(property.id))}
                    >
                      <div className="flex items-center overflow-hidden">
                        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center mr-3 flex-shrink-0">
                          <Building className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-sm font-medium truncate">{property.title}</p>
                          <p className="text-xs text-gray-500">
                            {property.price.toLocaleString()} € • {property.city}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] ml-2">
                        {property.status}
                      </Badge>
                    </div>
                  ))}
                  {matchedProperties.total > 5 && (
                    <Button
                      variant="link"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => navigate(ADMIN_ROUTES.properties)}
                    >
                      Voir les {matchedProperties.total} biens correspondants
                    </Button>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 italic text-sm text-center py-4">
                  {hasMatchCriteria
                    ? 'Aucun bien ne correspond aux critères de ce client.'
                    : "Ce client n'a pas de critères de recherche, rien à comparer."}
                </p>
              )}
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm" className="w-full" onClick={() => navigate(ADMIN_ROUTES.clientEdit(client.id))}>
                Ajuster les préférences
              </Button>
            </CardFooter>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Activités</CardTitle>
            <Phone className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleLogActivity}
              className="mb-6 p-4 border rounded-lg bg-gray-50 space-y-3"
            >
              <p className="text-sm font-medium">Enregistrer un échange</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="activity-type">Type</Label>
                  <Select
                    value={activityForm.type}
                    onValueChange={(value) =>
                      setActivityForm((prev) => ({ ...prev, type: value as ActivityType }))
                    }
                  >
                    <SelectTrigger id="activity-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(ACTIVITY_TYPE_LABELS) as ActivityType[]).map(
                        (type) => (
                          <SelectItem key={type} value={type}>
                            {ACTIVITY_TYPE_LABELS[type]}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="activity-property">Bien (optionnel)</Label>
                  <Select
                    value={activityForm.propertyId}
                    onValueChange={(value) =>
                      setActivityForm((prev) => ({ ...prev, propertyId: value }))
                    }
                  >
                    <SelectTrigger id="activity-property">
                      <SelectValue placeholder="Aucun" />
                    </SelectTrigger>
                    <SelectContent>
                      {allProperties?.data?.map((property) => (
                        <SelectItem key={property.id} value={property.id}>
                          {property.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="activity-notes">Note *</Label>
                  <Input
                    id="activity-notes"
                    value={activityForm.notes}
                    onChange={(e) =>
                      setActivityForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Appel de relance..."
                    required
                  />
                </div>
              </div>
              <Button type="submit" size="sm" disabled={isLoggingActivity}>
                {isLoggingActivity && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Enregistrer
              </Button>
            </form>

            {isLoadingActivities ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
              </div>
            ) : activitiesData?.data?.length ? (
              <div className="space-y-3">
                {activitiesData.data.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between p-3 border rounded-md"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {ACTIVITY_TYPE_LABELS[activity.type]}
                        {activity.property && (
                          <span className="text-gray-500 font-normal">
                            {" "}
                            · {activity.property.title}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-700 mt-1">{activity.notes}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(activity.date)} ·{" "}
                        {activity.user
                          ? `${activity.user.firstName ?? ""} ${activity.user.lastName ?? ""}`.trim()
                          : "—"}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      {ACTIVITY_TYPE_LABELS[activity.type]}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic text-sm text-center py-4">
                Aucun échange enregistré pour ce client.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ClientDetail;
