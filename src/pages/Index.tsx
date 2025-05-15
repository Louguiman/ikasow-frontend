
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Building, Users, FileText, CalendarIcon, BarChart4, ShieldCheck } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <header className="bg-immomali-blue text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 mb-10 md:mb-0">
              <div className="flex items-center mb-6">
                <Building size={40} />
                <h1 className="text-4xl font-bold ml-2">IMMOMALI</h1>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                La gestion immobilière simplifiée
              </h2>
              <p className="text-xl mb-8">
                Une solution complète pour gérer vos biens, vos locataires, et vos finances, le tout en un seul endroit.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link to="/auth">
                  <Button size="lg" className="w-full sm:w-auto bg-white text-immomali-blue hover:bg-gray-100">
                    Se connecter
                  </Button>
                </Link>
                <Link to="/auth?tab=register">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                    S'inscrire
                  </Button>
                </Link>
              </div>
            </div>
            <div className="md:w-1/2">
              <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
                <img 
                  src="/placeholder.svg" 
                  alt="IMMOMALI Dashboard Preview" 
                  className="rounded-md shadow-lg w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Tout ce dont vous avez besoin pour gérer vos biens
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Building className="h-10 w-10 text-immomali-blue" />,
                title: "Gestion de propriétés",
                description: "Gérez tous vos biens immobiliers en un seul endroit avec des détails complets."
              },
              {
                icon: <Users className="h-10 w-10 text-immomali-blue" />,
                title: "Gestion des locataires",
                description: "Suivez les informations des locataires, les contrats et les communications."
              },
              {
                icon: <FileText className="h-10 w-10 text-immomali-blue" />,
                title: "Gestion des baux",
                description: "Créez et gérez des baux, avec rappels automatiques pour les renouvellements."
              },
              {
                icon: <CalendarIcon className="h-10 w-10 text-immomali-blue" />,
                title: "Calendrier intégré",
                description: "Planifiez visites, entretiens et rappels importants dans le calendrier intégré."
              },
              {
                icon: <BarChart4 className="h-10 w-10 text-immomali-blue" />,
                title: "Analyses financières",
                description: "Visualisez vos revenus, dépenses et rentabilité avec des tableaux de bord clairs."
              },
              {
                icon: <ShieldCheck className="h-10 w-10 text-immomali-blue" />,
                title: "Sécurité avancée",
                description: "Vos données sont sécurisées avec un cryptage de pointe et des contrôles d'accès stricts."
              }
            ].map((feature, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-immomali-navy text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Prêt à simplifier votre gestion immobilière?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Rejoignez des milliers de propriétaires et gestionnaires qui font confiance à IMMOMALI pour leurs besoins de gestion immobilière.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/auth">
              <Button size="lg" className="bg-white text-immomali-blue hover:bg-gray-100">
                Commencer maintenant
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between">
            <div className="mb-8 md:mb-0">
              <div className="flex items-center mb-4">
                <Building size={24} />
                <span className="text-xl font-bold ml-2">IMMOMALI</span>
              </div>
              <p className="text-gray-400 max-w-xs">
                La solution complète pour la gestion immobilière professionnelle.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4">Produit</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Fonctionnalités</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Tarification</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-4">Entreprise</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">À propos</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Carrières</a></li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-4">Support</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Statut système</a></li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">© 2025 IMMOMALI. Tous droits réservés.</p>
            <div className="mt-4 md:mt-0 space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Conditions d'utilisation</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Politique de confidentialité</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
