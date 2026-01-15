import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Shield,
  TrendingUp,
  Sparkles,
  Building2,
  Zap,
  ChevronDown,
  Play,
  Award,
  Target,
  Rocket,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDemoRequest = () => {
    toast({
      title: "Demande reçue !",
      description:
        "Un membre de notre équipe vous contactera sous peu pour organiser une démonstration.",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-hidden">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-md"
            : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 animate-in fade-in slide-in-from-left duration-500">
            <img
              src="assets/img/logo/logo-ikasow.webp"
              alt="IKASOW Logo"
              style={{ width: "180px", height: "auto" }}
            />
          </div>
          <div className="flex items-center space-x-4 animate-in fade-in slide-in-from-right duration-500">
            <Button
              variant="ghost"
              onClick={() => navigate("/auth")}
              className={`transition-colors ${
                isScrolled ? "text-ikasow-blue" : "text-white"
              }`}
            >
              Se connecter
            </Button>
            <Button
              onClick={() => navigate("/auth")}
              className="bg-ikasow-gold hover:bg-amber-500 text-ikasow-blue font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              Démarrer <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-ikasow-blue via-blue-800 to-ikasow-navy text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-ikasow-gold rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-700"></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00em0wIDI0YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0xMiAxNmMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHptMCAyNGMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>

        <div className="container mx-auto px-6 relative z-10 pt-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-8 animate-in fade-in slide-in-from-top duration-700">
              <Sparkles className="h-4 w-4 mr-2 text-ikasow-gold" />
              <span className="text-sm font-medium">
                La solution #1 pour les agences immobilières
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight animate-in fade-in slide-in-from-bottom duration-700 delay-100">
              Gérez votre agence{" "}
              <span className="text-ikasow-gold">en toute simplicité</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-100 mb-10 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom duration-700 delay-200">
              Automatisez vos tâches, augmentez votre productivité et offrez une
              expérience client exceptionnelle avec IKASOW.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12 animate-in fade-in slide-in-from-bottom duration-700 delay-300">
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="bg-ikasow-gold hover:bg-amber-500 text-ikasow-blue font-bold text-lg px-8 py-6 shadow-2xl hover:shadow-ikasow-gold/50 transition-all hover:scale-105"
              >
                Essayer gratuitement <Rocket className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleDemoRequest}
                className="border-2 border-white text-white hover:bg-white hover:text-ikasow-blue font-semibold text-lg px-8 py-6 transition-all hover:scale-105"
              >
                <Play className="mr-2 h-5 w-5" /> Voir la démo
              </Button>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-8 text-gray-200 animate-in fade-in slide-in-from-bottom duration-700 delay-400">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-ikasow-gold" />
                <span>14 jours d'essai gratuit</span>
              </div>
              <div className="flex items-center">
                <Shield className="h-5 w-5 mr-2 text-ikasow-gold" />
                <span>Sans engagement</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-5 w-5 mr-2 text-ikasow-gold" />
                <span>Configuration en 5 min</span>
              </div>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
            <ChevronDown className="h-8 w-8 text-white/60" />
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50 border-y">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "500+", label: "Agences partenaires", icon: Building2 },
              { value: "50K+", label: "Biens gérés", icon: Target },
              { value: "98%", label: "Satisfaction client", icon: Award },
              { value: "30%", label: "Gain de productivité", icon: TrendingUp },
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center group hover:scale-105 transition-transform duration-300"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-ikasow-blue/10 rounded-full mb-4 group-hover:bg-ikasow-blue/20 transition-colors">
                  <stat.icon className="h-8 w-8 text-ikasow-blue" />
                </div>
                <div className="text-4xl font-bold text-ikasow-blue mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-ikasow-blue/10 rounded-full mb-4">
              <Zap className="h-4 w-4 mr-2 text-ikasow-blue" />
              <span className="text-sm font-semibold text-ikasow-blue">
                Pourquoi IKASOW ?
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-ikasow-blue mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Une plateforme complète pour gérer tous les aspects de votre agence immobilière
            </p>
          </div>
        </div>
      </section>

      <footer className="bg-ikasow-navy text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <p className="text-gray-400">
            © 2024 IKASOW. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
