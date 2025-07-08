import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Users,
  Shield,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleDemoRequest = () => {
    toast({
      title: "Demande reçue !",
      description:
        "Un membre de notre équipe vous contactera sous peu pour organiser une démonstration.",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header/Navigation */}
      <header className="border-b bg-white sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img
              src="assets/img/logo/logo-ikasow.webp"
              alt="logo"
              style={{ width: "180px", height: "auto" }}
            />
            {/* <h1 className="text-2xl font-bold text-ikasow-blue">
              <span className="text-ikasow-gold">IKA</span>SOW
            </h1> */}
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate("/auth")}>
              Se connecter
            </Button>
            <Button
              onClick={() => navigate("/auth")}
              className="bg-ikasow-blue hover:bg-ikasow-navy"
            >
              Démarrer
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-ikasow-blue to-blue-900 text-white py-20 md:py-28">
        <div className="absolute inset-0 bg-gradient-to-r from-ikasow-blue to-green-900 opacity-90"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Transformez la gestion de votre agence immobilière
            </h1>
            <p className="text-xl md:text-2xl text-gray-100 mb-8">
              La plateforme tout-en-un qui simplifie la gestion de vos biens,
              locataires, et opérations quotidiennes.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="bg-ikasow-gold hover:bg-white text-white hover:text-ikasow-blue font-bold"
              >
                Essayer gratuitement
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleDemoRequest}
                className="border-white text-black hover:bg-white hover:bg-ikasow-blue hover:text-white"
              >
                Demander une démo
              </Button>
            </div>
            <div className="mt-8 flex items-center text-gray-200">
              <Clock className="h-5 w-5 mr-2" />
              <span>
                Démarrez en moins de 5 minutes. Aucune carte bancaire requise.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-ikasow-blue mb-4">
              La solution qui répond à tous vos besoins
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              IKASOW centralise l'ensemble de vos activités immobilières pour
              vous faire gagner du temps et augmenter votre rentabilité.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <TrendingUp className="h-7 w-7 text-ikasow-blue" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-ikasow-blue">
                Augmentez votre productivité
              </h3>
              <p className="text-gray-600">
                Automatisez les tâches répétitives et concentrez-vous sur le
                développement de votre activité.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mb-6">
                <Users className="h-7 w-7 text-ikasow-gold" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-ikasow-blue">
                Améliorez l'expérience client
              </h3>
              <p className="text-gray-600">
                Offrez un service de qualité supérieure avec des outils
                professionnels et réactifs.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <Shield className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-ikasow-blue">
                Sécurisez vos données
              </h3>
              <p className="text-gray-600">
                Protégez l'ensemble de vos informations avec notre système
                sécurisé et conforme au RGPD.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-ikasow-blue mb-4">
              Fonctionnalités Clés
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une suite complète d'outils conçus spécifiquement pour les agences
              immobilières
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Gestion des Biens",
                description:
                  "Cataloguez et suivez facilement tous vos biens immobiliers avec des informations détaillées et un historique complet.",
                icon: "🏢",
              },
              {
                title: "Gestion des Locataires",
                description:
                  "Centralisez les profils locataires, gérez les paiements et résolvez efficacement les réclamations.",
                icon: "👥",
              },
              {
                title: "Facturation Automatisée",
                description:
                  "Émission automatique des factures, relances de paiement et suivi comptable simplifié.",
                icon: "💰",
              },
              {
                title: "Suivi de Maintenance",
                description:
                  "Planifiez et suivez les interventions de maintenance, avec assignation des tâches aux prestataires.",
                icon: "🔧",
              },
              {
                title: "Diffusion d'Annonces",
                description:
                  "Publiez vos biens sur votre site et les portails immobiliers avec une présentation optimisée pour le SEO.",
                icon: "📱",
              },
              {
                title: "Rapports & Analyses",
                description:
                  "Visualisez vos performances avec des tableaux de bord personnalisables et des rapports détaillés.",
                icon: "📊",
              },
              {
                title: "Gestion Documentaire",
                description:
                  "Stockez de manière sécurisée tous vos documents importants avec un accès facile et organisé.",
                icon: "📄",
              },
              {
                title: "Calendrier Intégré",
                description:
                  "Planifiez efficacement visites, rendez-vous et échéances importantes dans un calendrier centralisé.",
                icon: "📅",
              },
              {
                title: "Application Mobile",
                description:
                  "Accédez à toutes les fonctionnalités depuis votre smartphone pour une gestion en déplacement.",
                icon: "📲",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-8 shadow-md hover:shadow-lg transition-all border border-gray-100 hover:border-ikasow-blue/20"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-3 text-ikasow-blue">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-ikasow-blue mb-4">
              Ce que nos clients disent
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez comment IKASOW a transformé la gestion quotidienne de
              ces agences immobilières
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-xl font-bold text-indigo-600">M</span>
                </div>
                <div>
                  <h4 className="font-semibold">Michel Durant</h4>
                  <p className="text-gray-500 text-sm">
                    Directeur, Immobilier Côte d'Azur
                  </p>
                </div>
              </div>
              <p className="text-gray-600 italic">
                "IKASOW a révolutionné notre façon de travailler. Nous avons
                gagné un temps précieux sur toutes les tâches administratives et
                notre chiffre d'affaires a augmenté de 30% en un an."
              </p>
              <div className="flex text-amber-400 mt-4">
                <span>★★★★★</span>
              </div>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                <div className="h-12 w-12 bg-rose-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-xl font-bold text-rose-600">S</span>
                </div>
                <div>
                  <h4 className="font-semibold">Sophie Martin</h4>
                  <p className="text-gray-500 text-sm">Gérante, Lyon Habitat</p>
                </div>
              </div>
              <p className="text-gray-600 italic">
                "La gestion des locataires n'a jamais été aussi simple. Le suivi
                des paiements est maintenant automatisé et les réclamations sont
                traitées rapidement. Je recommande vivement!"
              </p>
              <div className="flex text-amber-400 mt-4">
                <span>★★★★★</span>
              </div>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                <div className="h-12 w-12 bg-teal-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-xl font-bold text-teal-600">J</span>
                </div>
                <div>
                  <h4 className="font-semibold">Jean Mercier</h4>
                  <p className="text-gray-500 text-sm">
                    Fondateur, Mercier Immobilier
                  </p>
                </div>
              </div>
              <p className="text-gray-600 italic">
                "Après avoir essayé plusieurs logiciels, nous avons enfin trouvé
                la solution parfaite avec IKASOW. L'interface est intuitive et
                le support client est exceptionnel."
              </p>
              <div className="flex text-amber-400 mt-4">
                <span>★★★★★</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-ikasow-blue mb-4">
              Tarifs simples et transparents
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Choisissez le forfait qui correspond à la taille de votre agence
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white p-8 rounded-lg border border-gray-200 hover:border-ikasow-blue/30 hover:shadow-lg transition-all">
              <h3 className="text-xl font-bold mb-2">Débutant</h3>
              <p className="text-gray-600 mb-6">
                Idéal pour les petites agences
              </p>
              <div className="text-4xl font-bold text-ikasow-blue mb-6">
                39€
                <span className="text-lg font-normal text-gray-500">/mois</span>
              </div>

              <ul className="space-y-3 mb-8">
                {[
                  "Jusqu'à 50 biens",
                  "Jusqu'à 2 utilisateurs",
                  "Gestion des biens",
                  "Gestion des locataires",
                  "Support par email",
                ].map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button className="w-full" onClick={() => navigate("/auth")}>
                Commencer
              </Button>
            </div>

            <div className="bg-white p-8 rounded-lg border-2 border-ikasow-blue shadow-lg relative transform scale-105">
              <div className="absolute top-0 right-0 bg-ikasow-gold text-ikasow-blue font-bold py-1 px-3 rounded-bl-lg rounded-tr-lg text-sm">
                POPULAIRE
              </div>
              <h3 className="text-xl font-bold mb-2">Professionnel</h3>
              <p className="text-gray-600 mb-6">
                Pour les agences en croissance
              </p>
              <div className="text-4xl font-bold text-ikasow-blue mb-6">
                79€
                <span className="text-lg font-normal text-gray-500">/mois</span>
              </div>

              <ul className="space-y-3 mb-8">
                {[
                  "Jusqu'à 200 biens",
                  "Jusqu'à 5 utilisateurs",
                  "Toutes les fonctionnalités",
                  "Facturation automatique",
                  "Support prioritaire",
                  "Diffusion d'annonces",
                ].map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full bg-ikasow-blue hover:bg-ikasow-navy"
                onClick={() => navigate("/auth")}
              >
                Commencer
              </Button>
            </div>

            <div className="bg-white p-8 rounded-lg border border-gray-200 hover:border-ikasow-blue/30 hover:shadow-lg transition-all">
              <h3 className="text-xl font-bold mb-2">Entreprise</h3>
              <p className="text-gray-600 mb-6">Pour les grands réseaux</p>
              <div className="text-4xl font-bold text-ikasow-blue mb-6">
                149€
                <span className="text-lg font-normal text-gray-500">/mois</span>
              </div>

              <ul className="space-y-3 mb-8">
                {[
                  "Biens illimités",
                  "Utilisateurs illimités",
                  "Toutes les fonctionnalités",
                  "API personnalisée",
                  "Gestionnaire de compte dédié",
                  "Formation incluse",
                ].map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button className="w-full" onClick={handleDemoRequest}>
                Contacter les ventes
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-ikasow-blue text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">
              Prêt à révolutionner la gestion de votre agence?
            </h2>
            <p className="text-xl mb-8 text-gray-200">
              Rejoignez les centaines d'agences immobilières qui gèrent déjà
              efficacement leur activité avec IKASOW.
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="bg-ikasow-gold hover:bg-amber-500 text-ikasow-blue font-bold"
              >
                Démarrer gratuitement
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleDemoRequest}
                className="border-white text-white hover:bg-white hover:text-ikasow-blue"
              >
                Voir une démo
              </Button>
            </div>
            <div className="mt-10 flex justify-center items-center space-x-8">
              <div className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-ikasow-gold" />
                <span>14 jours d'essai</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-ikasow-gold" />
                <span>Sans engagement</span>
              </div>
              <div className="flex items-center">
                <Shield className="h-5 w-5 mr-2 text-ikasow-gold" />
                <span>Sécurité garantie</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div>
              <img
                src="assets/img/logo/logo-ikasow.svg"
                alt="logo"
                style={{ width: "230px", height: "auto" }}
              />
              {/* <h3 className="text-xl font-bold mb-4">
                <span className="text-ikasow-gold">IMMO</span>
                <span className="text-white">MALI</span>
              </h3> */}
              <p className="text-gray-400 mb-4 max-w-xs">
                La solution de gestion immobilière tout-en-un qui simplifie le
                quotidien des professionnels.
              </p>
              <div className="flex space-x-4">
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    className="h-6 w-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    className="h-6 w-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    className="h-6 w-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    className="h-6 w-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Produit</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Fonctionnalités
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Tarifs
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Témoignages
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Mises à jour
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Foire aux questions
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Ressources</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Centre d'aide
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Webinaires
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    API
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    À propos
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Contact commercial
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Support technique
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Carrières
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Devenir partenaire
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm">© 2025 IKASOW. Tous droits réservés.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a
                  href="#"
                  className="text-sm hover:text-white transition-colors"
                >
                  Conditions d'utilisation
                </a>
                <a
                  href="#"
                  className="text-sm hover:text-white transition-colors"
                >
                  Politique de confidentialité
                </a>
                <a
                  href="#"
                  className="text-sm hover:text-white transition-colors"
                >
                  Mentions légales
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
