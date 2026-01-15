import { Link } from "react-router-dom";
import { Building2, Menu, X, LogIn } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface PublicHeaderProps {
  agencyName?: string;
  agencyLogo?: string;
}

const PublicHeader = ({ agencyName = "IKASOW", agencyLogo }: PublicHeaderProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-[100] border-b border-gray-100">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="bg-ikasow-blue p-2 rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-ikasow-blue/20">
              {agencyLogo ? (
                <img src={agencyLogo} alt={agencyName} className="h-6 w-auto" />
              ) : (
                <Building2 className="h-6 w-6 text-white" />
              )}
            </div>
            <span className="text-2xl font-bold tracking-tight text-ikasow-blue">{agencyName}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-10">
            <Link to="/" className="text-sm font-semibold text-gray-600 hover:text-ikasow-blue transition-colors">
              Accueil
            </Link>
            <Link to="/properties" className="text-sm font-semibold text-gray-600 hover:text-ikasow-blue transition-colors">
              Nos Biens
            </Link>
            <Link to="/about" className="text-sm font-semibold text-gray-600 hover:text-ikasow-blue transition-colors">
              À Propos
            </Link>
            <Link to="/contact" className="text-sm font-semibold text-gray-600 hover:text-ikasow-blue transition-colors">
              Contact
            </Link>

            <div className="h-6 w-px bg-gray-200"></div>

            <Link to="/auth">
              <Button variant="ghost" className="text-ikasow-blue font-bold gap-2 hover:bg-ikasow-blue/5">
                <LogIn className="h-4 w-4" /> Espace Agent
              </Button>
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg bg-gray-50"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-ikasow-blue" />
            ) : (
              <Menu className="h-6 w-6 text-ikasow-blue" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-6 animate-in slide-in-from-top duration-300">
            <div className="flex flex-col space-y-6">
              <Link
                to="/"
                className="text-lg font-bold text-gray-700 active:text-ikasow-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                Accueil
              </Link>
              <Link
                to="/properties"
                className="text-lg font-bold text-gray-700 active:text-ikasow-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                Nos Biens
              </Link>
              <Link
                to="/about"
                className="text-lg font-bold text-gray-700 active:text-ikasow-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                À Propos
              </Link>
              <Link
                to="/contact"
                className="text-lg font-bold text-gray-700 active:text-ikasow-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </Link>
              <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-ikasow-blue text-white h-12 rounded-xl font-bold">
                  Espace Agent
                </Button>
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default PublicHeader;
