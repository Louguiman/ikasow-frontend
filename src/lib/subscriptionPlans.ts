/**
 * Static plan catalogue for the Subscription page.
 *
 * This is presentation data only: the plans are not read from or written to any
 * API, and choosing one is a local state change. It used to live in `src/lib/auth.ts`
 * next to the Supabase `signIn`/`signUp`/`signOut` helpers, which is why importing a
 * pricing list pulled in the whole auth data layer. Keep it here, independent of
 * both, until the subscription module has a real backend to read plans from.
 */

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  features: string[];
  limitations: string[];
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basique",
    description: "Pour les petits propriétaires",
    price: "19.99",
    currency: "EUR",
    features: [
      "Jusqu'à 5 propriétés",
      "Gestion des locataires",
      "Documents de base",
      "Facturation simple",
    ],
    limitations: ["Pas de rapports avancés", "Support par email uniquement"],
  },
  {
    id: "premium",
    name: "Premium",
    description: "Pour les gestionnaires immobiliers",
    price: "49.99",
    currency: "EUR",
    features: [
      "Jusqu'à 20 propriétés",
      "Gestion complète des locataires",
      "Tous les documents",
      "Facturation avancée",
      "Rapports mensuels",
      "Support prioritaire",
    ],
    limitations: ["Pas d'API personnalisée"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Pour les agences immobilières",
    price: "99.99",
    currency: "EUR",
    features: [
      "Propriétés illimitées",
      "Fonctionnalités complètes",
      "API personnalisée",
      "Rapports avancés",
      "Support dédié 24/7",
    ],
    limitations: [],
  },
];
