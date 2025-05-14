
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Index: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-gray-50">
      {/* Header/Navigation */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-immomali-blue">
              <span className="text-immomali-gold">IMMO</span>MALI
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/auth')}
            >
              Se connecter
            </Button>
            <Button 
              onClick={() => navigate('/auth')}
              className="bg-immomali-blue hover:bg-immomali-navy"
            >
              Démarrer
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-16 md:py-24 flex flex-col md:flex-row items-center">
        <div className="md:w-1/2 mb-10 md:mb-0">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-immomali-blue leading-tight">
            Solution Digitale pour la Gestion d'Agence Immobilière
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Optimisez vos opérations immobilières avec notre plateforme complète de gestion de biens, de locataires et de facturation.
          </p>
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <Button 
              size="lg" 
              onClick={() => navigate('/auth')}
              className="bg-immomali-blue hover:bg-immomali-navy"
            >
              Essayer IMMOMALI
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/auth')}
            >
              Voir la démo
            </Button>
          </div>
        </div>
        <div className="md:w-1/2">
          <img 
            src="https://images.unsplash.com/photo-1556155092-490a1ba16284?auto=format&fit=crop&w=800&q=80" 
            alt="IMMOMALI Dashboard Preview" 
            className="rounded-lg shadow-xl w-full object-cover"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-immomali-blue">
            Fonctionnalités Clés
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Gestion des Biens",
                description: "Cataloguez et suivez facilement tous vos biens immobiliers avec des informations détaillées.",
                icon: "🏢"
              },
              {
                title: "Gestion des Locataires",
                description: "Profils complets des locataires, suivi des paiements et gestion des réclamations.",
                icon: "👥"
              },
              {
                title: "Facturation",
                description: "Génération automatique des factures et suivi des paiements pour une comptabilité simplifiée.",
                icon: "💰"
              },
              {
                title: "Maintenance",
                description: "Suivez les demandes d'intervention et assignez des tâches aux prestataires de services.",
                icon: "🔧"
              },
              {
                title: "Annonces Optimisées",
                description: "Publiez vos biens à vendre ou à louer avec une optimisation SEO intégrée.",
                icon: "📱"
              },
              {
                title: "Rapports & Analyses",
                description: "Obtenez des insights précieux grâce à des tableaux de bord et rapports détaillés.",
                icon: "📊"
              }
            ].map((feature, index) => (
              <div key={index} className="bg-white rounded-lg p-8 shadow-md hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-3 text-immomali-blue">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-immomali-blue text-white py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Prêt à optimiser la gestion de votre agence?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-200">
            Rejoignez les agences immobilières qui ont déjà transformé leur façon de travailler avec IMMOMALI.
          </p>
          <Button 
            size="lg" 
            onClick={() => navigate('/auth')}
            className="bg-immomali-gold hover:bg-opacity-90 text-immomali-blue"
          >
            Commencer Maintenant
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between">
            <div className="mb-6 md:mb-0">
              <h3 className="text-xl font-bold mb-4">
                <span className="text-immomali-gold">IMMO</span>
                <span className="text-white">MALI</span>
              </h3>
              <p className="text-gray-400 max-w-xs">
                Solution digitale complète pour la gestion d'agences immobilières de toutes tailles.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
              <div>
                <h4 className="text-lg font-semibold mb-4">Produit</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="hover:text-white">Fonctionnalités</a></li>
                  <li><a href="#" className="hover:text-white">Tarifs</a></li>
                  <li><a href="#" className="hover:text-white">Témoignages</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold mb-4">Ressources</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="hover:text-white">Documentation</a></li>
                  <li><a href="#" className="hover:text-white">Support</a></li>
                  <li><a href="#" className="hover:text-white">Blog</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold mb-4">Contact</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="hover:text-white">À propos</a></li>
                  <li><a href="#" className="hover:text-white">Nous contacter</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm">
            <p>© 2025 IMMOMALI. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
