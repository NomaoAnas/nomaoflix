
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-netflux-black p-4 text-center">
      <div className="relative mb-8">
        <div className="text-9xl font-bold text-netflux-red">404</div>
        <div className="absolute -right-6 -top-6 w-32 h-32 bg-netflux-red/10 rounded-full blur-xl"></div>
        <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-netflux-red/10 rounded-full blur-xl"></div>
      </div>
      
      <h1 className="text-4xl font-bold text-white mb-4">Page Non Trouvée</h1>
      
      <p className="text-xl text-netflux-gray mb-8 max-w-md">
        Nous ne trouvons pas la page que vous recherchez. Elle a peut-être été déplacée ou supprimée.
      </p>
      
      <div className="space-x-4">
        <Link to="/">
          <Button className="bg-netflux-red text-white hover:bg-netflux-red/90">
            Retour à l'accueil
          </Button>
        </Link>
        
        <Link to="/search">
          <Button variant="outline" className="border-gray-700 text-white hover:bg-white/10">
            Rechercher du contenu
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
