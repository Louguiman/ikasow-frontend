import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useGetInvoiceByIdQuery, useDeleteInvoiceMutation } from "@/store/api/invoicesApi";
import { toast } from "sonner";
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
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UserRole } from "@/lib/permissions";
import { usePermissions } from "@/hooks/usePermissions";

const BillingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Use RTK Query hooks
  const {
    data: payment,
    isLoading,
    error,
  } = useGetInvoiceByIdQuery(id || '', {
    skip: !id,
  });

  const [deleteInvoiceMutation, { isLoading: isDeleting }] = useDeleteInvoiceMutation();

  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteInvoiceMutation(id).unwrap();
      toast.success("La facture a été supprimée avec succès.");
      navigate("/billing");
    } catch (error) {
      toast.error("Erreur lors de la suppression de la facture.");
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

  // Note: Invoice API doesn't include nested tenant/property data yet
  const tenantName = payment.tenantId || payment.clientId || "N/A";

  const { canManageInvoices } = usePermissions();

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
            <h1 className="text-2xl font-bold">
              {canManageInvoices ? "Détail du paiement" : "Paiement (Lecture seule)"}
            </h1>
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
              onClick={() => window.print()}
              className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
            >
              <FileText className="h-4 w-4 mr-2" />
              Imprimer / PDF
            </Button>
            <PermissionGate
              allowedRoles={[
                UserRole.PLATFORM_ADMIN,
                UserRole.ADMIN,
                UserRole.ACCOUNTANT,
              ]}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/billing/edit/${payment.id}`)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </PermissionGate>
            <PermissionGate
              allowedRoles={[
                UserRole.PLATFORM_ADMIN,
                UserRole.ADMIN,
                UserRole.ACCOUNTANT,
              ]}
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
            </PermissionGate>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations du paiement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Facture: {payment.invoiceNumber}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Date d'émission: {formatDate(payment.issueDate)}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Date d'échéance: {formatDate(payment.dueDate)}
                </span>
              </div>
              <div className="flex items-center">
                <CreditCard className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  Montant: {formatCurrency(payment.total)}
                </span>
              </div>
              {payment.paidDate && (
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-gray-700">
                    Payé le: {formatDate(payment.paidDate)}
                  </span>
                </div>
              )}
              {payment.createdAt && (
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-gray-700">
                    Créé le: {formatDate(payment.createdAt)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Client/Locataire</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <User className="h-4 w-4 mr-2 text-gray-500" />
                <span className="text-gray-700">
                  ID: {tenantName}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                Note: Les détails complets du client seront disponibles lorsque l'API sera mise à jour.
              </p>
              {payment.tenantId && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => navigate(`/clients/${payment.tenantId}`)}
                >
                  <User className="h-4 w-4 mr-2" />
                  Voir le locataire
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Articles de la facture</CardTitle>
            </CardHeader>
            <CardContent>
              {payment.items && payment.items.length > 0 ? (
                <div className="space-y-2">
                  {payment.items.map((item, index) => (
                    <div key={index} className="flex justify-between border-b pb-2">
                      <div>
                        <div className="font-medium">{item.description}</div>
                        <div className="text-sm text-gray-500">
                          Quantité: {item.quantity} × {formatCurrency(item.unitPrice)}
                        </div>
                      </div>
                      <div className="font-medium">{formatCurrency(item.total)}</div>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 font-bold">
                    <span>Total:</span>
                    <span>{formatCurrency(payment.total)}</span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">Aucun article.</p>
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
