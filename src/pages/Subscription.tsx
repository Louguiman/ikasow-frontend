
import React, { useState } from 'react';
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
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
import { toast } from '@/components/ui/use-toast';
import { CreditCard } from 'lucide-react';

const Subscription = () => {
  const { user, userType } = useAuth();
  const [currentPlan, setCurrentPlan] = useState<string>("basic"); // Default plan or from user data
  const [selectingPlan, setSelectingPlan] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  const handleSelectPlan = (planId: string) => {
    setSelectingPlan(planId);
    setIsDialogOpen(true);
  };
  
  const handleConfirmPlan = () => {
    if (selectingPlan) {
      toast({
        title: "Abonnement mis à jour",
        description: `Votre plan a été changé avec succès.`,
      });
      setCurrentPlan(selectingPlan);
      setIsDialogOpen(false);
      setSelectingPlan(null);
    }
  };
  
  const isAdmin = userType === 'admin';
  const isPropManager = userType === 'property_manager';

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
          {(isAdmin || isPropManager) && (
            <Button variant="outline" className="flex items-center">
              <CreditCard className="mr-2 h-4 w-4" />
              Gérer les paiements
            </Button>
          )}
        </div>

        <div className="bg-white rounded-lg border p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Votre abonnement actuel</h2>
          <p className="mb-4">
            Vous êtes actuellement sur le plan <strong>{currentPlan}</strong>.
            {isAdmin || isPropManager ? 
              " En tant qu'administrateur, vous pouvez changer de plan à tout moment." : 
              " Contactez votre administrateur pour modifier votre plan."}
          </p>
        </div>

        <h2 className="text-2xl font-semibold mb-4">Plans disponibles</h2>
        <SubscriptionPlans 
          onSelectPlan={handleSelectPlan} 
          currentPlan={currentPlan} 
        />
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmer le changement d'abonnement</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point de modifier votre plan d'abonnement. 
                Ce changement sera effectif immédiatement et vous serez facturé au prorata.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
              <Button onClick={handleConfirmPlan}>Confirmer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Subscription;
