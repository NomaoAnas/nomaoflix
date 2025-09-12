import React from 'react';
import { AlertCircle, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface TMDBErrorFallbackProps {
  error?: string;
  onRetry?: () => void;
}

const TMDBErrorFallback: React.FC<TMDBErrorFallbackProps> = ({ 
  error = "Erreur lors du chargement des données TMDB", 
  onRetry 
}) => {
  const isApiKeyError = error.includes('API key') || error.includes('401');
  
  return (
    <div className="container mx-auto px-4 py-16">
      <Alert className="max-w-2xl mx-auto bg-netflux-dark/50 border-yellow-500/50">
        <AlertCircle className="h-4 w-4 text-yellow-500" />
        <AlertDescription className="text-white">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">
              {isApiKeyError ? 'Configuration API TMDB requise' : 'Problème de connectivité TMDB'}
            </h3>
            
            <p className="text-netflux-gray">
              {isApiKeyError 
                ? "Pour afficher le contenu réel, vous devez configurer votre clé API TMDB."
                : "Impossible de charger le contenu depuis TMDB. Vérifiez votre connexion internet."
              }
            </p>
            
            {isApiKeyError && (
              <div className="space-y-2">
                <h4 className="font-medium">Configuration requise :</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-netflux-gray">
                  <li>Créez un compte gratuit sur TMDB</li>
                  <li>Obtenez votre clé API</li>
                  <li>Ajoutez <code className="bg-netflux-dark px-1 rounded">VITE_TMDB_API_KEY=votre_clé</code> dans votre fichier .env</li>
                  <li>Redémarrez l'application</li>
                </ol>
              </div>
            )}
            
            <div className="flex flex-wrap gap-2">
              {onRetry && (
                <Button 
                  onClick={onRetry}
                  variant="outline" 
                  size="sm"
                  className="border-netflux-red text-netflux-red hover:bg-netflux-red hover:text-white"
                >
                  Réessayer
                </Button>
              )}
              
              <Button 
                asChild
                variant="outline" 
                size="sm"
                className="border-netflux-gray text-netflux-gray hover:bg-netflux-gray hover:text-black"
              >
                <a 
                  href="https://www.themoviedb.org/settings/api" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1"
                >
                  Obtenir une clé API
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
              
              <Button 
                asChild
                variant="outline" 
                size="sm"
                className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
              >
                <a 
                  href="/test-tmdb.html" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1"
                >
                  Tester l'API
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </div>
            
            <div className="text-xs text-netflux-gray mt-4">
              <strong>Note:</strong> En attendant, l'application fonctionne avec des données de démonstration.
            </div>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default TMDBErrorFallback;
