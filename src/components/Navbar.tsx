import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Search, User, Menu, X, Crown, Film, Tv, Home, List, LogIn, UserPlus } from 'lucide-react';
import SearchBar from './SearchBar';
import { cn } from '@/lib/utils';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fermer le menu mobile lors du changement de route
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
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
    if (!isMobileMenuOpen) setIsSearchOpen(false);
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Accueil', icon: Home },
    { to: '/films', label: 'Films', icon: Film },
    { to: '/series', label: 'Séries', icon: Tv },
    ...(isAuthenticated ? [{ to: '/ma-liste', label: 'Ma Liste', icon: List }] : []),
  ];

  return (
    <header 
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-500 ease-out',
        isScrolled 
          ? 'bg-gradient-to-b from-netflux-black/98 to-netflux-black/95 backdrop-blur-md border-b border-white/5' 
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
      )}
    >
      <div className="container mx-auto px-4 lg:px-8 2xl:max-w-none">
        <div className="flex items-center justify-between h-14 lg:h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="group flex items-center space-x-2 transition-transform duration-300 hover:scale-105"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-netflux-red/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <span className="relative text-netflux-red font-black text-xl lg:text-2xl tracking-tight">
                NOMAOFLIX
              </span>
            </div>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    'relative px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300',
                    'hover:text-white group flex items-center gap-1.5',
                    isActive 
                      ? 'text-white bg-white/10' 
                      : 'text-gray-300 hover:bg-white/5'
                  )}
                >
                  <Icon className={cn(
                    'w-3.5 h-3.5 transition-transform duration-300',
                    'group-hover:scale-110',
                    isActive && 'text-netflux-red'
                  )} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions Droite */}
          <div className="flex items-center gap-2">
            {/* Barre de recherche Desktop */}
            <div className="hidden lg:block">
              <SearchBar />
            </div>
            
            {/* Bouton recherche Mobile/Tablet */}
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn(
                'lg:hidden text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 rounded-full h-8 w-8',
                isSearchOpen && 'bg-white/10 text-netflux-red'
              )}
              onClick={toggleSearch}
            >
              {isSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </Button>
            
            {/* Section Authentification */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                {isPremium && (
                  <div className="hidden sm:flex items-center gap-1 bg-gradient-to-r from-yellow-600/20 to-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/30">
                    <Crown className="w-3 h-3 text-yellow-400" />
                    <span className="text-[10px] font-semibold text-yellow-400 tracking-wide">PREMIUM</span>
                  </div>
                )}
                <Link to="/profile">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="relative text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 rounded-full h-8 w-8"
                  >
                    <User className="h-4 w-4" />
                    {isPremium && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-yellow-400 rounded-full animate-pulse" />
                    )}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link to="/login">
                  <Button 
                    variant="ghost" 
                    className="text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 rounded-full h-8 px-3 text-sm"
                  >
                    <LogIn className="w-3.5 h-3.5 mr-1.5" />
                    Connexion
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-gradient-to-r from-netflux-red to-netflux-red/80 hover:from-netflux-red/90 hover:to-netflux-red/70 text-white rounded-full h-8 px-3 text-sm shadow-lg shadow-netflux-red/20 transition-all duration-300 hover:shadow-xl hover:shadow-netflux-red/30">
                    <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                    S'inscrire
                  </Button>
                </Link>
              </div>
            )}
            
            {/* Bouton Menu Mobile */}
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                'md:hidden text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 rounded-full h-8 w-8',
                isMobileMenuOpen && 'bg-white/10 text-netflux-red'
              )}
              onClick={toggleMobileMenu}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Barre de recherche mobile avec animation */}
        <div className={cn(
          'lg:hidden overflow-hidden transition-all duration-300 ease-out',
          isSearchOpen ? 'max-h-32 opacity-100 mt-3' : 'max-h-0 opacity-0'
        )}>
          <div className="bg-netflux-dark/95 backdrop-blur-md rounded-xl p-3 border border-white/10">
            <SearchBar 
              onClose={() => setIsSearchOpen(false)} 
              isMobile={true}
            />
          </div>
        </div>
        
        {/* Menu Mobile avec animation */}
        <div className={cn(
          'md:hidden overflow-hidden transition-all duration-300 ease-out',
          isMobileMenuOpen ? 'max-h-[500px] opacity-100 mt-3' : 'max-h-0 opacity-0'
        )}>
          <div className="bg-gradient-to-b from-netflux-dark to-netflux-dark/95 backdrop-blur-md rounded-xl p-3 border border-white/10">
            <nav className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={toggleMobileMenu}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-300 text-sm',
                      isActive 
                        ? 'bg-white/10 text-white' 
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <Icon className={cn(
                      'w-4 h-4 transition-transform duration-300',
                      isActive && 'text-netflux-red'
                    )} />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                );
              })}
              
              <div className="h-px bg-white/10 my-1" />
              
              {!isAuthenticated ? (
                <div className="space-y-1 pt-1">
                  <Link to="/login" onClick={toggleMobileMenu}>
                    <Button variant="outline" className="w-full text-gray-300 border-white/20 hover:bg-white/10 hover:text-white rounded-full h-8 text-sm">
                      <LogIn className="w-3.5 h-3.5 mr-1.5" />
                      Se connecter
                    </Button>
                  </Link>
                  <Link to="/register" onClick={toggleMobileMenu}>
                    <Button className="w-full bg-gradient-to-r from-netflux-red to-netflux-red/80 hover:from-netflux-red/90 hover:to-netflux-red/70 text-white rounded-full h-8 text-sm">
                      <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                      S'inscrire
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link to="/profile" onClick={toggleMobileMenu}>
                  <Button variant="outline" className="flex justify-between items-center w-full text-gray-300 border-white/20 hover:bg-white/10 hover:text-white rounded-full h-8 text-sm">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>Mon Profil</span>
                    </div>
                    {isPremium && (
                      <div className="flex items-center gap-0.5 bg-yellow-500/20 px-1.5 py-0.5 rounded-full">
                        <Crown className="w-2.5 h-2.5 text-yellow-400" />
                        <span className="text-[9px] font-semibold text-yellow-400">PREMIUM</span>
                      </div>
                    )}
                  </Button>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;