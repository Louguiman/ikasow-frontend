import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { toast } from "sonner";
import { Loader2, Plus, ChevronLeft, ChevronRight, Trash, CalendarX } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import {
  useGetCalendarEventsQuery,
  useCreateCalendarEventMutation,
  useDeleteCalendarEventMutation,
  CALENDAR_EVENT_TYPE_LABELS,
  type CalendarEventType,
  type CreateCalendarEventDto,
} from "@/store/api/calendarApi";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";
import { useGetTenantsQuery } from "@/store/api/tenantsApi";

/**
 * Real calendar, replacing the "en cours de développement" placeholder. The
 * backend is a range query over `calendar_events` (`from`/`to` bound
 * `startsAt`), so the page navigates month to month and groups the events by
 * day. A `GET /calendar` response is ordered by start ascending.
 */
const Calendar = () => {
  const today = new Date();
  const [monthOffset, setMonthOffset] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Keep `monthOffset` in sync with the visible month without refetching on
  // render: the bounds are derived, and the query re-runs because its argument
  // changes. No `useEffect` refetch on top — that would duplicate the request.
  const visibleMonth = useMemo(() => {
    const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    return base;
    // `monthOffset` is the only intended dependency; `today` is stable-enough
    // for a page lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthOffset]);

  const from = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).toISOString();
  const to = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  ).toISOString();

  const { data, isLoading, error } = useGetCalendarEventsQuery({
    from,
    to,
    limit: 200,
  });
  const { data: propertiesData } = useGetPropertiesQuery({ page: 1, limit: 100 });
  const { data: tenantsData } = useGetTenantsQuery({ page: 1, limit: 100 });

  const emptyForm = (): CreateCalendarEventDto => ({
    title: "",
    eventType: "viewing",
    startsAt: "",
    endsAt: "",
    allDay: false,
    propertyId: "",
    tenantId: "",
    notes: "",
  });
  const [form, setForm] = useState<CreateCalendarEventDto>(emptyForm());

  const [createEvent, { isLoading: isCreating }] = useCreateCalendarEventMutation();
  const [deleteEvent] = useDeleteCalendarEventMutation();

  const events = data?.data ?? [];

  // Group by day, local zone, so the split line matches what the operator sees.
  const byDay = useMemo(() => {
    const groups = new Map<string, typeof events>();
    for (const event of events) {
      const day = new Date(event.startsAt);
      const key = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate()
      ).toISOString();
      groups.set(key, [...(groups.get(key) ?? []), event]);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [events]);

  const openCreate = () => {
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const body: CreateCalendarEventDto = {
      ...form,
      propertyId: form.propertyId || undefined,
      tenantId: form.tenantId || undefined,
      endsAt: form.endsAt || undefined,
      notes: form.notes || undefined,
    };
    try {
      await createEvent(body).unwrap();
      toast.success("L'événement a été créé.");
      setDialogOpen(false);
    } catch (err) {
      toast.error(
        err && typeof err === "object" && "status" in err && err.status === 403
          ? "Vous n'avez pas les permissions nécessaires."
          : "Erreur lors de la création de l'événement."
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id).unwrap();
      toast.success("L'événement a été supprimé.");
    } catch (err) {
      toast.error("Erreur lors de la suppression de l'événement.");
    }
  };

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const formatDay = (iso: string) =>
    new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    }).format(new Date(iso));

  const monthLabel = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(visibleMonth);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Calendrier</h1>
            <p className="text-sm text-gray-500">
              Visites, rendez-vous, appels et tâches de l&apos;agence.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setMonthOffset((m) => m - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-3 text-sm font-medium capitalize">{monthLabel}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setMonthOffset((m) => m + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <PermissionGate route="POST /calendar">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Nouvel événement
              </Button>
            </PermissionGate>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Événements du mois</CardTitle>
            <CardDescription>
              {data?.total ?? 0} événement{(data?.total ?? 0) > 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
              </div>
            ) : error ? (
              <div className="text-center py-8 text-red-600">
                Erreur lors du chargement du calendrier.
              </div>
            ) : byDay.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CalendarX className="mx-auto h-8 w-8 mb-2 text-gray-400" />
                Aucun événement ce mois-ci.
              </div>
            ) : (
              <div className="space-y-6">
                {byDay.map(([day, dayEvents]) => (
                  <div key={day}>
                    <div className="flex items-center justify-between border-b pb-2 mb-3">
                      <p className="font-medium capitalize">{formatDay(day)}</p>
                      <p className="text-sm text-gray-500">
                        {dayEvents.length} événement{dayEvents.length > 1 ? "s" : ""}
                      </p>
                    </div>
                    <div className="space-y-2">
                      {dayEvents.map((event) => (
                        <div
                          key={event.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-start gap-3 overflow-hidden">
                            <div className="text-sm w-20 flex-shrink-0">
                              {event.allDay ? (
                                "Toute la journée"
                              ) : (
                                <>
                                  {formatTime(event.startsAt)}
                                  {event.endsAt && ` - ${formatTime(event.endsAt)}`}
                                </>
                              )}
                            </div>
                            <div className="overflow-hidden">
                              <p className="font-medium truncate">{event.title}</p>
                              <p className="text-xs text-gray-500">
                                {event.property?.title ?? "—"}
                                {event.property?.title && event.tenant
                                  ? " • "
                                  : ""}
                                {event.tenant
                                  ? `${event.tenant.firstName} ${event.tenant.lastName}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Badge variant="outline">
                              {CALENDAR_EVENT_TYPE_LABELS[event.eventType]}
                            </Badge>
                            <PermissionGate route="DELETE /calendar/:id">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Trash className="h-4 w-4 text-red-500" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Supprimer ?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      «&nbsp;{event.title}&nbsp;» sera
                                      définitivement supprimé.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDelete(event.id)}
                                    >
                                      Continuer
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </PermissionGate>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvel événement</DialogTitle>
            <DialogDescription>
              L&apos;auteur est le compte connecté ; une propriété ou un
              locataire restent dans l&apos;agence.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="event-title">Titre *</Label>
                <Input
                  id="event-title"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="event-type">Type *</Label>
                <Select
                  value={form.eventType}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, eventType: value as CalendarEventType }))
                  }
                >
                  <SelectTrigger id="event-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CALENDAR_EVENT_TYPE_LABELS) as CalendarEventType[]).map(
                      (type) => (
                        <SelectItem key={type} value={type}>
                          {CALENDAR_EVENT_TYPE_LABELS[type]}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="event-start">Début *</Label>
                  <Input
                    id="event-start"
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, startsAt: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-end">Fin</Label>
                  <Input
                    id="event-end"
                    type="datetime-local"
                    value={form.endsAt ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, endsAt: e.target.value }))
                    }
                  />
                </div>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.allDay ?? false}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, allDay: e.target.checked }))
                  }
                  className="rounded"
                />
                <span className="text-sm">Toute la journée</span>
              </label>

              <div className="space-y-2">
                <Label htmlFor="event-property">Propriété</Label>
                <Select
                  value={form.propertyId ?? ""}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, propertyId: value || "" }))
                  }
                >
                  <SelectTrigger id="event-property">
                    <SelectValue placeholder="Aucune" />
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
                <Label htmlFor="event-tenant">Locataire</Label>
                <Select
                  value={form.tenantId ?? ""}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, tenantId: value || "" }))
                  }
                >
                  <SelectTrigger id="event-tenant">
                    <SelectValue placeholder="Aucun" />
                  </SelectTrigger>
                  <SelectContent>
                    {tenantsData?.data?.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.firstName} {tenant.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="event-notes">Notes</Label>
                <Textarea
                  id="event-notes"
                  value={form.notes ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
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
              <Button type="submit" disabled={isCreating}>
                {isCreating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  "Créer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Calendar;