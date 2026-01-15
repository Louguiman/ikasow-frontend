import { Link } from "react-router-dom";
import { Building2, Mail, Phone, MapPin } from "lucide-react";

interface PublicFooterProps {
  agencyName?: string;
  agencyEmail?: string;
  agencyPhone?: string;
  agencyAddress?: string;
}

const PublicFooter = ({
  agencyName = "IKASOW",
  agencyEmail,
  agencyPhone,
  agencyAddress,
}: PublicFooterProps) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-800">
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand and Description */}
          <div className="md:col-span-1 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="bg-ikasow-gold p-2 rounded-lg">
                <Building2 className="h-6 w-6 text-gray-900" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">{agencyName}</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Votre partenaire de confiance pour trouver la propriété idéale.
              Explorez notre collection exclusive de biens à vendre et à louer avec une expertise reconnue.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm">Navigation</h3>
            <ul className="space-y-4">
              <li>
                <Link to="/" className="text-sm hover:text-ikasow-gold transition-colors font-medium">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/properties" className="text-sm hover:text-ikasow-gold transition-colors font-medium">
                  Nos Propriétés
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-sm hover:text-ikasow-gold transition-colors font-medium">
                  À Propos
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm hover:text-ikasow-gold transition-colors font-medium">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Info */}
          <div className="md:col-span-1">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm">Services</h3>
            <ul className="space-y-4 text-sm font-medium">
              <li className="hover:text-ikasow-gold cursor-pointer transition-colors">Vente</li>
              <li className="hover:text-ikasow-gold cursor-pointer transition-colors">Location</li>
              <li className="hover:text-ikasow-gold cursor-pointer transition-colors">Gestion Locative</li>
              <li className="hover:text-ikasow-gold cursor-pointer transition-colors">Estimation</li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="md:col-span-1">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm">Contact</h3>
            <ul className="space-y-5">
              {agencyEmail && (
                <li className="flex items-start space-x-3 group">
                  <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-ikasow-gold/20 transition-colors">
                    <Mail className="h-4 w-4 text-ikasow-gold" />
                  </div>
                  <a
                    href={`mailto:${agencyEmail}`}
                    className="text-sm hover:text-ikasow-gold transition-colors pt-1"
                  >
                    {agencyEmail}
                  </a>
                </li>
              )}
              {agencyPhone && (
                <li className="flex items-start space-x-3 group">
                  <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-ikasow-gold/20 transition-colors">
                    <Phone className="h-4 w-4 text-ikasow-gold" />
                  </div>
                  <a
                    href={`tel:${agencyPhone}`}
                    className="text-sm hover:text-ikasow-gold transition-colors pt-1"
                  >
                    {agencyPhone}
                  </a>
                </li>
              )}
              {agencyAddress && (
                <li className="flex items-start space-x-3 group">
                  <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-ikasow-gold/20 transition-colors">
                    <MapPin className="h-4 w-4 text-ikasow-gold" />
                  </div>
                  <span className="text-sm pt-1 leading-relaxed">{agencyAddress}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-500 font-medium">
            © {currentYear} {agencyName}. Tous droits réservés.
          </p>
          <div className="flex space-x-6 text-xs text-gray-500 font-medium">
            <span className="hover:text-white cursor-pointer">Confidentialité</span>
            <span className="hover:text-white cursor-pointer">CGU</span>
            <span className="hover:text-white cursor-pointer">Cookies</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
