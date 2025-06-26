import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPaymentById, deletePayment } from "@/lib/api/payments";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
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
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Calendar,
  Home,
  User,
  CreditCard,
  CheckCircle,
  FileText,
  Edit,
  Trash,
  ArrowLeft,
  Mail,
} from "lucide-react";

const BillingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: payment,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["payment", id],
    queryFn: () => (id ? fetchPaymentById(id) : null),
    enabled: !!id,
  });

  const handleDelete = async () => {
    if (!id) return;

    const success = await deletePayment(id);
    if (success) {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      navigate("/billing");
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
          <span className="ml-2 text-ikasow-blue">
            Chargement du paiement...
          </span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !payment) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          Ce paiement n'a pas pu être trouvé ou vous n'êtes pas autorisé à y
          accéder.
        </div>
      </DashboardLayout>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "dd MMMM yyyy", { locale: fr });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Payé":
        return "bg-green-100 text-green-800";
      case "En attente":
        return "bg-amber-100 text-amber-800";
      case "En retard":
        return "bg-red-100 text-red-800";
      case "Annulé":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const tenantName = payment.lease?.tenant
    ? `${payment.lease.tenant.first_name} ${payment.lease.tenant.last_name}`
    : "N/A";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              onClick={() => navigate("/billing")}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Retour
            </Button>
            <h1 className="text-2xl font-bold">Détail du paiement</h1>
            <Badge
              className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                payment.status
              )}`}
            >
              {payment.status}
            </Badge>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/billing/edit/${payment.id}`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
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
                    définitivement ce paiement et toutes les données associées.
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
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations du paiement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Date: {formatDate(payment.payment_date)}
                </span>
              </div>
              <div className="flex items-center">
                <CreditCard className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Montant: {formatCurrency(payment.amount)}
                </span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Méthode: {payment.payment_method}
                </span>
              </div>
              {payment.created_at && (
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-gray-700">
                    Enregistré le: {formatDate(payment.created_at)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bien immobilier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {payment.lease?.property ? (
                <>
                  <div className="flex items-center">
                    <Home className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-gray-700">
                      {payment.lease.property.title}
                    </span>
                  </div>
                  <div className="flex items-start">
                    <Home className="h-4 w-4 mr-2 text-gray-500 mt-0.5" />
                    <span className="text-gray-700">
                      {payment.lease.property.address}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() =>
                      navigate(`/properties/${payment.lease.property_id}`)
                    }
                  >
                    <Home className="h-4 w-4 mr-2" />
                    Voir le bien
                  </Button>
                </>
              ) : (
                <p className="text-gray-500 italic">
                  Aucun bien immobilier associé.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Locataire</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {payment.lease?.tenant ? (
                <>
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-gray-700">{tenantName}</span>
                  </div>
                  {payment.lease.tenant.email && (
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-gray-700">
                        {payment.lease.tenant.email}
                      </span>
                    </div>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() =>
                      navigate(`/clients/${payment.lease.tenant_id}`)
                    }
                  >
                    <User className="h-4 w-4 mr-2" />
                    Voir le locataire
                  </Button>
                </>
              ) : (
                <p className="text-gray-500 italic">Aucun locataire associé.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {payment.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start">
                <FileText className="h-4 w-4 mr-2 text-gray-500 mt-1" />
                <p className="text-gray-700">{payment.notes}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BillingDetail;
