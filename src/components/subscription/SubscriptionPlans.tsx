
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { subscriptionPlans } from "@/lib/subscriptionPlans";
import { useAuth } from '@/contexts/AuthContext';

interface SubscriptionPlanProps {
  onSelectPlan: (planId: string) => void;
  currentPlan?: string;
}

const SubscriptionPlans: React.FC<SubscriptionPlanProps> = ({ 
  onSelectPlan,
  currentPlan
}) => {
  const { userType } = useAuth();
  
  const handleSelectPlan = (planId: string) => {
    onSelectPlan(planId);
  };
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
      {subscriptionPlans.map((plan) => (
        <Card 
          key={plan.id} 
          className={`flex flex-col ${currentPlan === plan.id ? 'border-primary shadow-lg' : ''}`}
        >
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription className="mt-1">{plan.description}</CardDescription>
              </div>
              {currentPlan === plan.id && (
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
                  Plan actuel
                </Badge>
              )}
            </div>
          </CardHeader>
          
          <CardContent className="flex-grow">
            <div className="mb-4">
              <span className="text-3xl font-bold">{plan.price}</span>
              <span className="text-sm text-muted-foreground">€/mois</span>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Inclus:</h4>
              <ul className="space-y-2">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            {plan.limitations.length > 0 && (
              <div className="space-y-2 mt-4">
                <h4 className="font-medium">Limitations:</h4>
                <ul className="space-y-2">
                  {plan.limitations.map((limitation, i) => (
                    <li key={i} className="flex items-start">
                      <X className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                      <span>{limitation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
          
          <CardFooter>
            <Button 
              onClick={() => handleSelectPlan(plan.id)} 
              className="w-full"
              variant={currentPlan === plan.id ? "outline" : "default"}
              disabled={currentPlan === plan.id || 
                (userType !== 'admin' && userType !== 'property_manager')}
            >
              {currentPlan === plan.id ? 'Plan actuel' : 'Sélectionner'}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
};

export default SubscriptionPlans;
