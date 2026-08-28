import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Home, Search, Clapperboard } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404 : route inexistante ->', location.pathname);
  }, [location.pathname]);

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-32">
        <div className="aurora" />

        <div className="relative max-w-xl text-center">
          <p className="font-display text-[8rem] font-black leading-none tracking-tighter text-transparent sm:text-[11rem]">
            <span className="bg-gradient-to-b from-white/25 to-white/[0.04] bg-clip-text">404</span>
          </p>

          <div className="-mt-4 mb-6 flex justify-center">
            <span className="badge-soft">
              <Clapperboard className="h-3 w-3" />
              Scène introuvable
            </span>
          </div>

          <h1 className="mb-4 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
            Cette page a quitté l'affiche
          </h1>

          <p className="mx-auto mb-9 max-w-md text-[15px] leading-relaxed text-white/45">
            Le lien est peut-être erroné, ou le contenu a été retiré du catalogue. Reprenons depuis
            le début.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/" className="btn-primary">
              <Home className="h-4 w-4" />
              Retour à l'accueil
            </Link>
            <Link to="/search" className="btn-ghost-glass">
              <Search className="h-4 w-4" />
              Rechercher un titre
            </Link>
          </div>
        </div>
      </main>

    </div>
  );
};

export default NotFound;
