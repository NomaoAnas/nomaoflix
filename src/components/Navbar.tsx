
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Search, User, Menu, X } from 'lucide-react';
import SearchBar from './SearchBar';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mock user authentication - in a real app, this would come from authentication state
  useEffect(() => {
    // Simulate a call to check authentication status
    const checkAuth = () => {
      const authStatus = localStorage.getItem('isAuthenticated');
      const premiumStatus = localStorage.getItem('isPremium');
      setIsAuthenticated(authStatus === 'true');
      setIsPremium(premiumStatus === 'true');
    };
    
    checkAuth();
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setIsSearchOpen(false); // Fermer la recherche quand on ouvre le menu mobile
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    setIsMobileMenuOpen(false); // Fermer le menu mobile quand on ouvre la recherche
  };

  return (
    <header 
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-netflux-black/95 shadow-md' : 'bg-gradient-to-b from-netflux-black/90 to-transparent'
      }`}
    >
      <div className="container mx-auto px-4 py-4 2xl:max-w-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-netflux-red font-bold text-2xl sm:text-3xl">
              NOMAOFLIX
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-white hover:text-netflux-light transition-colors">
                Accueil
              </Link>
              <Link to="/films" className="text-white hover:text-netflux-light transition-colors">
                Films
              </Link>
              <Link to="/series" className="text-white hover:text-netflux-light transition-colors">
                Séries
              </Link>
              {isAuthenticated && (
                <Link to="/ma-liste" className="text-white hover:text-netflux-light transition-colors">
                  Ma Liste
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Barre de recherche pour desktop */}
            <div className="hidden lg:block">
              <SearchBar />
            </div>
            
            {/* Bouton de recherche pour mobile/tablet */}
            <div className="lg:hidden">
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:text-netflux-light"
                onClick={toggleSearch}
              >
                {isSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              </Button>
            </div>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                {isPremium && (
                  <span className="hidden sm:inline-flex bg-netflux-red px-2 py-1 rounded-md text-xs font-medium text-white">
                    PREMIUM
                  </span>
                )}
                <Link to="/profile">
                  <Button variant="ghost" size="icon" className="text-white hover:text-netflux-light">
                    <User className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="ghost" className="text-white hover:bg-netflux-dark">
                    Se connecter
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-netflux-red text-white hover:bg-netflux-red/90">
                    S'inscrire
                  </Button>
                </Link>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-white"
              onClick={toggleMobileMenu}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
        
        {/* Barre de recherche mobile */}
        {isSearchOpen && (
          <div className="lg:hidden mt-4 bg-netflux-dark/95 rounded-md p-4 animate-fade-in">
            <SearchBar 
              onClose={() => setIsSearchOpen(false)} 
              isMobile={true}
            />
          </div>
        )}
        
        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 bg-netflux-dark rounded-md p-4 animate-fade-in">
            <nav className="flex flex-col space-y-4">
              <Link to="/" className="text-white hover:text-netflux-light transition-colors" onClick={toggleMobileMenu}>
                Accueil
              </Link>
              <Link to="/films" className="text-white hover:text-netflux-light transition-colors" onClick={toggleMobileMenu}>
                Films
              </Link>
              <Link to="/series" className="text-white hover:text-netflux-light transition-colors" onClick={toggleMobileMenu}>
                Séries
              </Link>
              {isAuthenticated && (
                <Link to="/ma-liste" className="text-white hover:text-netflux-light transition-colors" onClick={toggleMobileMenu}>
                  Ma Liste
                </Link>
              )}
              <Link to="/search" className="text-white hover:text-netflux-light transition-colors" onClick={toggleMobileMenu}>
                Recherche
              </Link>
              {!isAuthenticated ? (
                <div className="flex flex-col space-y-2">
                  <Link to="/login" onClick={toggleMobileMenu}>
                    <Button variant="outline" className="w-full text-white border-white hover:bg-netflux-dark">
                      Se connecter
                    </Button>
                  </Link>
                  <Link to="/register" onClick={toggleMobileMenu}>
                    <Button className="w-full bg-netflux-red text-white hover:bg-netflux-red/90">
                      S'inscrire
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link to="/profile" onClick={toggleMobileMenu}>
                  <Button variant="outline" className="flex justify-between w-full text-white border-white hover:bg-netflux-dark">
                    <span>Profil</span>
                    {isPremium && (
                      <span className="bg-netflux-red px-2 py-0.5 rounded-md text-xs font-medium">
                        PREMIUM
                      </span>
                    )}
                  </Button>
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
