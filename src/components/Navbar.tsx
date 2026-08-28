import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Menu,
  X,
  Crown,
  Film,
  Tv,
  Home,
  Bookmark,
  LogIn,
  UserPlus,
  User,
  Settings,
  LogOut,
  Play,
  ChevronRight,
} from 'lucide-react';
import SearchBar from './SearchBar';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Logo = ({ className }: { className?: string }) => (
  <Link to="/" aria-label="NomaoFlix — Accueil" className={cn('group flex items-center gap-2.5', className)}>
    <span className="relative flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-gradient-to-br from-flix-red-bright to-flix-red shadow-[0_8px_20px_-8px_rgba(229,9,20,0.9)] transition-transform duration-300 group-hover:scale-110">
      <Play className="h-3.5 w-3.5 fill-white text-white" />
      <span className="absolute inset-0 rounded-[0.6rem] bg-flix-red opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-80" />
    </span>
    <span className="font-display text-[1.15rem] font-extrabold tracking-tight text-white lg:text-xl">
      NOMAO
      <span className="bg-gradient-to-r from-flix-red-bright to-flix-red bg-clip-text text-transparent">
        FLIX
      </span>
    </span>
  </Link>
);

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    setIsPremium(localStorage.getItem('isPremium') === 'true');
  }, [location.pathname]);

  // Verrouille le défilement quand le menu plein écran est ouvert
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Raccourci clavier : « / » ouvre la recherche
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ['INPUT', 'TEXTAREA'].includes(target?.tagName);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('isPremium');
    setIsAuthenticated(false);
    setIsPremium(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Accueil', icon: Home },
    { to: '/films', label: 'Films', icon: Film },
    { to: '/series', label: 'Séries', icon: Tv },
    ...(isAuthenticated ? [{ to: '/ma-liste', label: 'Ma liste', icon: Bookmark }] : []),
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo',
          isScrolled
            ? 'bg-flix-black/80 backdrop-blur-2xl supports-[backdrop-filter]:bg-flix-black/65'
            : 'bg-gradient-to-b from-black/85 via-black/40 to-transparent'
        )}
      >
        <div className="shell">
          <div className="flex h-16 items-center gap-3 lg:h-[4.5rem] lg:gap-6">
            <Logo />

            {/* Navigation principale */}
            <nav className="hidden items-center gap-1 lg:flex">
              {navLinks.map((link) => {
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      'relative rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors duration-300',
                      active ? 'text-white' : 'text-white/55 hover:text-white'
                    )}
                  >
                    {link.label}
                    <span
                      className={cn(
                        'absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full bg-flix-red transition-all duration-300 ease-out-expo',
                        active ? 'opacity-100' : 'scale-x-0 opacity-0'
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              {/* Recherche */}
              <button
                type="button"
                onClick={() => setIsSearchOpen((open) => !open)}
                aria-label="Rechercher"
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/70',
                  'transition-all duration-300 hover:border-white/25 hover:bg-white/10 hover:text-white',
                  isSearchOpen && 'border-white/25 bg-white/10 text-white'
                )}
              >
                {isSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>

              {/* Mise en avant Premium */}
              {!isPremium && (
                <Link
                  to="/premium"
                  className="hidden items-center gap-1.5 rounded-full border border-flix-gold/30 bg-flix-gold/10 px-3.5 py-[7px] text-xs font-semibold text-flix-gold transition-all duration-300 hover:border-flix-gold/60 hover:bg-flix-gold/20 sm:inline-flex"
                >
                  <Crown className="h-3.5 w-3.5" />
                  Premium
                </Link>
              )}

              {/* Compte */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Mon compte"
                      className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-flix-red to-flix-red/70 text-white transition-transform duration-300 hover:scale-105 focus:outline-none"
                    >
                      <User className="h-4 w-4" />
                      {isPremium && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-flix-gold ring-2 ring-flix-black">
                          <Crown className="h-2 w-2 text-flix-black" />
                        </span>
                      )}
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-56 rounded-2xl border-white/10 bg-flix-surface/95 p-1.5 backdrop-blur-2xl"
                  >
                    <DropdownMenuLabel className="px-3 py-2">
                      <p className="text-sm font-semibold text-white">Mon compte</p>
                      <p className="text-[11px] font-normal text-white/45">
                        {isPremium ? 'Abonnement Premium actif' : 'Formule gratuite'}
                      </p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/[0.07]" />

                    <DropdownMenuItem asChild className="rounded-lg px-3 py-2 text-white/75 focus:bg-white/10 focus:text-white">
                      <Link to="/profile">
                        <User className="mr-2 h-4 w-4" /> Profil
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-lg px-3 py-2 text-white/75 focus:bg-white/10 focus:text-white">
                      <Link to="/ma-liste">
                        <Bookmark className="mr-2 h-4 w-4" /> Ma liste
                      </Link>
                    </DropdownMenuItem>
                    {!isPremium && (
                      <DropdownMenuItem asChild className="rounded-lg px-3 py-2 text-flix-gold focus:bg-flix-gold/10 focus:text-flix-gold">
                        <Link to="/premium">
                          <Crown className="mr-2 h-4 w-4" /> Passer au Premium
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild className="rounded-lg px-3 py-2 text-white/75 focus:bg-white/10 focus:text-white">
                      <Link to="/profile">
                        <Settings className="mr-2 h-4 w-4" /> Paramètres
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-white/[0.07]" />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="rounded-lg px-3 py-2 text-white/75 focus:bg-flix-red/15 focus:text-white"
                    >
                      <LogOut className="mr-2 h-4 w-4" /> Se déconnecter
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    to="/login"
                    className="rounded-full px-3.5 py-2 text-[13px] font-medium text-white/70 transition-colors duration-300 hover:text-white"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-flix-red px-4 py-2 text-[13px] font-semibold text-white shadow-[0_8px_24px_-10px_rgba(229,9,20,1)] transition-all duration-300 hover:bg-flix-red-bright hover:shadow-[0_10px_30px_-8px_rgba(229,9,20,1)]"
                  >
                    S'inscrire
                  </Link>
                </div>
              )}

              {/* Menu mobile */}
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Ouvrir le menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition-all duration-300 hover:border-white/25 hover:bg-white/10 hover:text-white lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Panneau de recherche — positionné hors du flux pour ne pas rogner les suggestions */}
        <div
          className={cn(
            'absolute inset-x-0 top-full bg-flix-black/92 backdrop-blur-2xl',
            'transition-all duration-300 ease-out-expo',
            isSearchOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-3 opacity-0'
          )}
        >
          <div className="shell flex items-center justify-center py-3.5">
            <SearchBar
              autoFocus={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
              className="max-w-2xl"
            />
          </div>
        </div>
      </header>

      {/* Menu plein écran (mobile / tablette) */}
      <div
        className={cn(
          'fixed inset-0 z-[60] lg:hidden',
          isMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!isMenuOpen}
      >
        <div
          onClick={() => setIsMenuOpen(false)}
          className={cn(
            'absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-500',
            isMenuOpen ? 'opacity-100' : 'opacity-0'
          )}
        />

        <div
          className={cn(
            'absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col border-l border-white/10 bg-flix-surface/95 backdrop-blur-2xl',
            'transition-transform duration-500 ease-out-expo',
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <Logo />
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              aria-label="Fermer le menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-5">
            <p className="eyebrow mb-3 px-2">Navigation</p>
            <div className="space-y-1">
              {navLinks.map((link) => {
                const active = isActive(link.to);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200',
                      active
                        ? 'bg-flix-red/15 text-white ring-1 ring-flix-red/30'
                        : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                    )}
                  >
                    <Icon className={cn('h-4 w-4', active && 'text-flix-red')} />
                    {link.label}
                    <ChevronRight className="ml-auto h-4 w-4 text-white/25" />
                  </Link>
                );
              })}
            </div>

            {!isPremium && (
              <Link
                to="/premium"
                onClick={() => setIsMenuOpen(false)}
                className="mt-6 block overflow-hidden rounded-2xl border border-flix-gold/25 bg-gradient-to-br from-flix-gold/15 to-transparent p-4"
              >
                <div className="mb-1.5 flex items-center gap-2 text-flix-gold">
                  <Crown className="h-4 w-4" />
                  <span className="text-sm font-bold">Passez au Premium</span>
                </div>
                <p className="text-xs leading-relaxed text-white/55">
                  4K, sans publicité et catalogue exclusif en accès illimité.
                </p>
              </Link>
            )}
          </nav>

          <div className="border-t border-white/[0.07] p-4">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-3 text-sm text-white/80"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-flix-red to-flix-red/70">
                    <User className="h-4 w-4 text-white" />
                  </span>
                  Mon profil
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <LogOut className="h-4 w-4" /> Se déconnecter
                </button>
              </div>
            ) : (
              <div className="grid gap-2">
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-flix-red py-3 text-sm font-semibold text-white"
                >
                  <UserPlus className="h-4 w-4" /> Créer un compte
                </Link>
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/15 py-3 text-sm font-medium text-white/80"
                >
                  <LogIn className="h-4 w-4" /> Se connecter
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
