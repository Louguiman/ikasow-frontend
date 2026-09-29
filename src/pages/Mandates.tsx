import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  FileText,
  BadgeCheck,
  CalendarClock,
  Trash,
} from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import {
  useGetMandatesQuery,
  useCreateMandateMutation,
  useUpdateMandateMutation,
  useCancelMandateMutation,
  useExpireMandatesMutation,
  useDeleteMandateMutation,
  MANDATE_STATUS_LABELS,
  MANDATE_TYPE_LABELS,
  type MandateStatus,
  type MandateType,
  type CreateMandateDto,
  type Mandate,
} from "@/store/api/mandatesApi";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";

/**
 * The owner side of the agency: a mandate is a signed contract that makes the
 * agency an agent for a property, where a lease is the tenant side. Created
 * `active` by the server, and the only way out is `PATCH /:id/cancel` or the
 * expiry sweep — the page surfaces both.
 */
const Mandates = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<MandateStatus | "">("");
  const [typeFilter, setTypeFilter] = useState<MandateType | "">("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Mandate | null>(null);

  // The create form, reset each time the dialog opens. Dates are `date`
  // columns, so `YYYY-MM-DD` from `<input type="date">` is exactly what the
  // DTO wants — no zone, no time.
  const emptyForm = (): CreateMandateDto => ({
    propertyId: "",
    type: "sale",
    startDate: "",
    endDate: "",
    commissionPercentage: 5,
    notes: "",
  });
  const [form, setForm] = useState<CreateMandateDto>(emptyForm());

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value === "all" ? "" : (value as MandateStatus));
    setPage(1);
  };
  const handleTypeFilterChange = (value: string) => {
    setTypeFilter(value === "all" ? "" : (value as MandateType));
    setPage(1);
  };

  const { data, isLoading, error } = useGetMandatesQuery({
    page,
    limit: 20,
    ...(statusFilter && { status: statusFilter }),
    ...(typeFilter && { type: typeFilter }),
  });

  const { data: propertiesData } = useGetPropertiesQuery({ page: 1, limit: 100 });

  const [createMandate, { isLoading: isCreating }] = useCreateMandateMutation();
  const [updateMandate, { isLoading: isUpdating }] = useUpdateMandateMutation();
  const [cancelMandate, { isLoading: isCancelling }] = useCancelMandateMutation();
  const [expireMandates, { isLoading: isExpiring }] = useExpireMandatesMutation();
  const [deleteMandate, { isLoading: isDeleting }] = useDeleteMandateMutation();

  const refresh = () => {
    setDialogOpen(false);
    setEditing(null);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (mandate: Mandate) => {
    setEditing(mandate);
    setForm({
      propertyId: mandate.propertyId,
      type: mandate.type,
      startDate: mandate.startDate.slice(0, 10),
      endDate: mandate.endDate.slice(0, 10),
      commissionPercentage: Number(mandate.commissionPercentage),
      notes: mandate.notes ?? "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.propertyId) {
      toast.error("Veuillez sélectionner une propriété.");
      return;
    }
    if (!form.startDate || !form.endDate) {
      toast.error("Veuillez renseigner les dates du mandat.");
      return;
    }
    try {
      if (editing) {
        await updateMandate({ id: editing.id, data: form }).unwrap();
        toast.success("Le mandat a été mis à jour.");
      } else {
        await createMandate(form).unwrap();
        toast.success("Le mandat a été signé.");
      }
      refresh();
    } catch (err) {
      toast.error(
        err && typeof err === "object" && "status" in err && err.status === 403
          ? "Vous n'avez pas les permissions nécessaires."
          : "Erreur lors de l'enregistrement du mandat."
      );
    }
  };

  const handleCancel = async (mandate: Mandate) => {
    try {
      await cancelMandate(mandate.id).unwrap();
      toast.success("Le mandat a été annulé.");
    } catch (err) {
      toast.error(
        err && typeof err === "object" && "status" in err && err.status === 400
          ? "Seul un mandat en cours peut être annulé."
          : "Erreur lors de l'annulation du mandat."
      );
    }
  };

  const handleExpire = async () => {
    try {
      const result = await expireMandates().unwrap();
      toast.success(
        result.updated === 0
          ? "Aucun mandat à expirer."
          : `${result.updated} mandat${result.updated > 1 ? "s" : ""} expiré${result.updated > 1 ? "s" : ""}.`
      );
    } catch (err) {
      toast.error("Erreur lors de l'expiration des mandats.");
    }
  };

  const handleDelete = async (mandate: Mandate) => {
    try {
      await deleteMandate(mandate.id).unwrap();
      toast.success("Le mandat a été supprimé.");
    } catch (err) {
      toast.error(
        err && typeof err === "object" && "status" in err && err.status === 400
          ? "Un mandat en cours ne peut pas être supprimé."
          : "Erreur lors de la suppression du mandat."
      );
    }
  };

  const formatDate = (value: string) => value.slice(0, 10);

  const getStatusBadgeClass = (status: MandateStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "expired":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const mandates = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mandats</h1>
            <p className="text-sm text-gray-500">
              Le mandat est le contrat avec le propriétaire ; un bail l&apos;est
              avec le locataire.
            </p>
          </div>
          <div className="flex gap-2">
            <PermissionGate route="GET /mandates/expire">
              <Button
                variant="outline"
                onClick={handleExpire}
                disabled={isExpiring}
              >
                {isExpiring ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CalendarClock className="mr-2 h-4 w-4" />
                )}
                Expirer
              </Button>
            </PermissionGate>
            <PermissionGate route="POST /mandates">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Nouveau mandat
              </Button>
            </PermissionGate>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des mandats</CardTitle>
            <CardDescription>
              {total} mandat{total > 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Select
                value={statusFilter || "all"}
                onValueChange={handleStatusFilterChange}
              >
                <SelectTrigger className="w-full sm:w-56">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {(Object.keys(MANDATE_STATUS_LABELS) as MandateStatus[]).map(
                    (status) => (
                      <SelectItem key={status} value={status}>
                        {MANDATE_STATUS_LABELS[status]}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
              <Select value={typeFilter || "all"} onValueChange={handleTypeFilterChange}>
                <SelectTrigger className="w-full sm:w-56">
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {(Object.keys(MANDATE_TYPE_LABELS) as MandateType[]).map(
                    (type) => (
                      <SelectItem key={type} value={type}>
                        {MANDATE_TYPE_LABELS[type]}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
              </div>
            ) : error ? (
              <div className="text-center py-8 text-red-600">
                Erreur lors du chargement des mandats.
              </div>
            ) : mandates.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="mx-auto h-8 w-8 mb-2 text-gray-400" />
                Aucun mandat trouvé.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bien</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Période</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mandates.map((mandate) => (
                    <TableRow key={mandate.id}>
                      <TableCell className="font-medium">
                        {mandate.property?.title ?? "—"}
                      </TableCell>
                      <TableCell>{MANDATE_TYPE_LABELS[mandate.type]}</TableCell>
                      <TableCell>
                        {formatDate(mandate.startDate)} - {formatDate(mandate.endDate)}
                      </TableCell>
                      <TableCell>{mandate.commissionPercentage}%</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeClass(mandate.status)}>
                          {MANDATE_STATUS_LABELS[mandate.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <PermissionGate route="PATCH /mandates/:id">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => openEdit(mandate)}
                            >
                              Modifier
                            </Button>
                          </PermissionGate>
                          {mandate.status === "active" && (
                            <PermissionGate route="PATCH /mandates/:id/cancel">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isCancelling}
                                onClick={() => handleCancel(mandate)}
                              >
                                <BadgeCheck className="mr-1 h-4 w-4 text-red-500" />
                                Annuler
                              </Button>
                            </PermissionGate>
                          )}
                          <PermissionGate route="DELETE /mandates/:id">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  disabled={isDeleting}
                                >
                                  <Trash className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Le mandat reste supprimable tant qu&apos;il
                                    n&apos;est pas en cours.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(mandate)}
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
                  ))}
                </TableBody>
              </Table>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-gray-500">
                  Page {data?.page ?? page} sur {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Précédent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Modifier le mandat" : "Nouveau mandat"}
              </DialogTitle>
              <DialogDescription>
                Le statut n&apos;est pas réglable ici : un mandat naît&nbsp;
                «&nbsp;en cours&nbsp;» et ne se ferme que par l&apos;annulation
                ou l&apos;expiration.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="mandate-property">Propriété *</Label>
                  <Select
                    value={form.propertyId}
                    onValueChange={(value) =>
                      setForm((prev) => ({ ...prev, propertyId: value }))
                    }
                  >
                    <SelectTrigger id="mandate-property">
                      <SelectValue placeholder="Sélectionner une propriété" />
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
                  <Label htmlFor="mandate-type">Type de mandat *</Label>
                  <Select
                    value={form.type}
                    onValueChange={(value) =>
                      setForm((prev) => ({ ...prev, type: value as MandateType }))
                    }
                  >
                    <SelectTrigger id="mandate-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(MANDATE_TYPE_LABELS) as MandateType[]).map(
                        (type) => (
                          <SelectItem key={type} value={type}>
                            {MANDATE_TYPE_LABELS[type]}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mandate-start">Début *</Label>
                    <Input
                      id="mandate-start"
                      type="date"
                      value={form.startDate}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, startDate: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mandate-end">Fin *</Label>
                    <Input
                      id="mandate-end"
                      type="date"
                      value={form.endDate}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, endDate: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mandate-commission">
                    Commission (%) — taux, pas un montant *
                  </Label>
                  <Input
                    id="mandate-commission"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={form.commissionPercentage}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        commissionPercentage: Number(e.target.value),
                      }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mandate-notes">Notes</Label>
                  <Textarea
                    id="mandate-notes"
                    value={form.notes ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Exclusif, 6 mois..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isCreating || isUpdating}>
                  {isCreating || isUpdating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    "Enregistrer"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Mandates;