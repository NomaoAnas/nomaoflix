
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-netflux-black py-8 sm:py-12 border-t border-netflux-dark">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div className="mb-6 md:mb-0">
            <Link to="/" className="text-netflux-red font-bold text-xl sm:text-2xl">
              NOMAOFLIX
            </Link>
            <p className="text-netflux-gray mt-2 sm:mt-3 max-w-md text-sm sm:text-base">
              Le meilleur service de streaming pour tous vos films et séries préférés. Profitez du contenu premium avec notre abonnement.
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div>
              <h3 className="text-white text-base sm:text-lg font-medium mb-3 sm:mb-4">Navigation</h3>
              <ul className="space-y-1 sm:space-y-2">
                <li>
                  <Link to="/" className="text-netflux-gray hover:text-white transition-colors text-sm sm:text-base">
                    Accueil
                  </Link>
                </li>
                <li>
                  <Link to="/films" className="text-netflux-gray hover:text-white transition-colors text-sm sm:text-base">
                    Films
                  </Link>
                </li>
                <li>
                  <Link to="/series" className="text-netflux-gray hover:text-white transition-colors text-sm sm:text-base">
                    Séries
                  </Link>
                </li>
                <li>
                  <Link to="/ma-liste" className="text-netflux-gray hover:text-white transition-colors text-sm sm:text-base">
                    Ma Liste
                  </Link>
                </li>
                <li>
                  <Link to="/premium" className="text-netflux-gray hover:text-white transition-colors text-sm sm:text-base">
                    Premium
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-white text-lg font-medium mb-4">Catégories</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/categorie/action" className="text-netflux-gray hover:text-white transition-colors">
                    Action
                  </Link>
                </li>
                <li>
                  <Link to="/categorie/comedie" className="text-netflux-gray hover:text-white transition-colors">
                    Comédie
                  </Link>
                </li>
                <li>
                  <Link to="/categorie/drame" className="text-netflux-gray hover:text-white transition-colors">
                    Drame
                  </Link>
                </li>
                <li>
                  <Link to="/categorie/sci-fi" className="text-netflux-gray hover:text-white transition-colors">
                    Science-Fiction
                  </Link>
                </li>
                <li>
                  <Link to="/categorie/horreur" className="text-netflux-gray hover:text-white transition-colors">
                    Horreur
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-white text-lg font-medium mb-4">Légal</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/conditions" className="text-netflux-gray hover:text-white transition-colors">
                    Conditions d'utilisation
                  </Link>
                </li>
                <li>
                  <Link to="/vie-privee" className="text-netflux-gray hover:text-white transition-colors">
                    Vie privée
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="text-netflux-gray hover:text-white transition-colors">
                    Cookies
                  </Link>
                </li>
                <li>
                  <Link to="/aide" className="text-netflux-gray hover:text-white transition-colors">
                    Centre d'aide
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="border-t border-netflux-dark mt-12 pt-8 text-center text-netflux-gray">
          <p>© {new Date().getFullYear()} nomaoflix. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
