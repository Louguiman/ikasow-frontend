import React, { useState } from 'react';
import DashboardLayout from "@/components/layout/DashboardLayout";
import SubscriptionPlans from '@/components/subscription/SubscriptionPlans';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetSubscriptionQuery,
  useGetSubscriptionPlansQuery,
  useChangeSubscriptionMutation,
} from '@/store/api/subscriptionApi';

/**
 * The plans page used to be local state over a static catalogue
 * (`src/lib/subscriptionPlans.ts`): `currentPlan` was a `useState` with the
 * default `"basic"` baked in, and "Sélectionner" only fired a toast. The
 * subscription module (`GET/PATCH /subscription`, `GET /subscription/plans`)
 * is real now, so the current plan comes from the API — a `null` current
 * subscription reads as the default `basic` — and changing one is a real
 * mutation that cancels the previous active row.
 */
const Subscription = () => {
  const [selectingPlan, setSelectingPlan] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  const {
    data: current,
    isLoading: isCurrentLoading,
  } = useGetSubscriptionQuery();
  const { data: plans, isLoading: isPlansLoading } = useGetSubscriptionPlansQuery();
  const [changeSubscription, { isLoading: isChanging }] = useChangeSubscriptionMutation();

  const currentPlan = current?.planId ?? 'basic';

  const handleSelectPlan = (planId: string) => {
    setSelectingPlan(planId);
    setIsDialogOpen(true);
  };

  const handleConfirmPlan = async () => {
    if (!selectingPlan) return;
    try {
      await changeSubscription({ planId: selectingPlan }).unwrap();
      toast.success("Votre abonnement a été mis à jour.");
      setIsDialogOpen(false);
      setSelectingPlan(null);
    } catch (err) {
      toast.error(
        err && typeof err === "object" && "status" in err && err.status === 404
          ? "Ce plan n'existe pas (ou n'est plus actif)."
          : "Erreur lors de la mise à jour de l'abonnement."
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Abonnement</h1>
            <p className="text-gray-500 mt-1">
              Gérez votre plan d'abonnement
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Votre abonnement actuel</h2>
          {isCurrentLoading ? (
            <div className="flex items-center text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Chargement...
            </div>
          ) : (
            <p className="mb-4">
              Vous êtes actuellement sur le plan{" "}
              <strong>{current?.plan?.name ?? plans?.find((p) => p.id === currentPlan)?.name ?? currentPlan}</strong>
              .
              {current?.status === 'trialing' && ' (période d\'essai)'}
            </p>
          )}
        </div>

        <h2 className="text-2xl font-semibold mb-4">Plans disponibles</h2>
        {isPlansLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-ikasow-blue" />
          </div>
        ) : (
          <SubscriptionPlans
            onSelectPlan={handleSelectPlan}
            currentPlan={currentPlan}
            plans={plans ?? []}
          />
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmer le changement d'abonnement</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point de passer au plan{" "}
                <strong>{plans?.find((p) => p.id === selectingPlan)?.name ?? selectingPlan}</strong>.
                L&apos;ancien abonnement est archivé, l&apos;historique est conservé.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
              <Button onClick={handleConfirmPlan} disabled={isChanging}>
                {isChanging && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirmer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Subscription;