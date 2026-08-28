import React from 'react';
import { AlertTriangle, ExternalLink, RotateCcw } from 'lucide-react';

interface TMDBErrorFallbackProps {
  error?: string;
  onRetry?: () => void;
}

const TMDBErrorFallback: React.FC<TMDBErrorFallbackProps> = ({
  error = 'Erreur lors du chargement des données TMDB',
  onRetry,
}) => {
  const isApiKeyError = error.includes('API key') || error.includes('401');

  return (
    <div className="shell py-16">
      <div className="surface mx-auto max-w-2xl overflow-hidden p-7 sm:p-9">
        <div className="mb-5 flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-flix-gold/25 bg-flix-gold/10 text-flix-gold">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h3 className="mb-1.5 font-display text-lg font-bold text-white">
              {isApiKeyError ? 'Clé API TMDB manquante' : 'Contenu momentanément indisponible'}
            </h3>
            <p className="text-[14px] leading-relaxed text-white/45">
              {isApiKeyError
                ? 'Configurez une clé API TMDB pour afficher le catalogue réel.'
                : 'Impossible de joindre TMDB pour le moment. Vérifiez votre connexion et réessayez.'}
            </p>
          </div>
        </div>

        {isApiKeyError && (
          <div className="mb-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
            <h4 className="mb-3 text-[13px] font-semibold text-white">Marche à suivre</h4>
            <ol className="space-y-2.5 text-[13px] text-white/45">
              {[
                'Créez un compte gratuit sur TMDB',
                'Générez votre clé API depuis les paramètres',
                <>
                  Ajoutez{' '}
                  <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[12px] text-white/80">
                    VITE_TMDB_API_KEY=votre_clé
                  </code>{' '}
                  au fichier .env
                </>,
                "Redémarrez l'application",
              ].map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-flix-red/15 text-[11px] font-bold text-flix-red">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn-red">
              <RotateCcw className="h-4 w-4" />
              Réessayer
            </button>
          )}

          <a
            href="https://www.themoviedb.org/settings/api"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost-glass"
          >
            Obtenir une clé API
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default TMDBErrorFallback;
