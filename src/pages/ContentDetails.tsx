import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import ContentRow, { RowItem } from '@/components/ContentRow';
import VideoPlayer from '@/components/VideoPlayer';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Play,
  Plus,
  Check,
  Star,
  Crown,
  Share2,
  ChevronLeft,
  Clapperboard,
  Calendar,
  Clock,
  Languages,
  Subtitles,
} from 'lucide-react';
import {
  ContentItem,
  Episode,
  getContentByGenre,
  getSeasonEpisodes,
  tmdbService,
} from '@/services/tmdbService';
import { cn } from '@/lib/utils';

// Source de démonstration (Big Buck Bunny, Creative Commons)
const mockVideoSource =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

const mockEpisodes = [
  { id: 'ep1', title: 'Le Commencement', duration: 2700, description: 'Le premier épisode introduit les personnages principaux.', thumbnail: '/placeholder.svg' },
  { id: 'ep2', title: 'Les Révélations', duration: 2580, description: "Des secrets sont révélés et l'intrigue se complique.", thumbnail: '/placeholder.svg' },
  { id: 'ep3', title: 'Le Tournant', duration: 2640, description: "Un événement majeur change le cours de l'histoire.", thumbnail: '/placeholder.svg' },
  { id: 'ep4', title: 'Confrontations', duration: 2760, description: 'Les tensions montent et les conflits éclatent.', thumbnail: '/placeholder.svg' },
  { id: 'ep5', title: 'Résolutions', duration: 2880, description: 'Le final de saison apporte des réponses.', thumbnail: '/placeholder.svg' },
];

const DetailsSkeleton = () => (
  <div className="page-bg min-h-screen">
    <Navbar />
    <div className="relative h-[70vh] min-h-[30rem] w-full bg-gradient-to-br from-flix-elevated via-flix-surface to-flix-black">
      <div className="cinematic-scrim absolute inset-0" />
      <div className="shell relative flex h-full items-end pb-14">
        <div className="flex w-full items-end gap-8">
          <div className="skeleton hidden aspect-[2/3] w-52 rounded-2xl lg:block" />
          <div className="flex-1 space-y-4">
            <div className="skeleton h-12 w-2/3 rounded-2xl" />
            <div className="skeleton h-4 w-1/3 rounded-full" />
            <div className="skeleton h-3 w-full max-w-2xl rounded-full" />
            <div className="skeleton h-3 w-4/5 max-w-xl rounded-full" />
            <div className="flex gap-3 pt-3">
              <div className="skeleton h-12 w-36 rounded-full" />
              <div className="skeleton h-12 w-44 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ContentDetails = () => {
  const { type, id } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [content, setContent] = useState<ContentItem | null>(null);
  const [relatedContent, setRelatedContent] = useState<RowItem[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [inMyList, setInMyList] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const [currentEpisode, setCurrentEpisode] = useState('ep1');
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [seasonEpisodes, setSeasonEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  useEffect(() => {
    const loadContentDetails = async () => {
      if (!id || !type) {
        navigate('/not-found');
        return;
      }

      setIsLoading(true);
      window.scrollTo({ top: 0 });

      try {
        let tmdbId: number;
        let contentType: 'movie' | 'tv';

        if (type === 'film' || type === 'movie') {
          contentType = 'movie';
          tmdbId = parseInt(id.replace('movie-', ''), 10);
        } else if (type === 'serie' || type === 'series' || type === 'tv') {
          contentType = 'tv';
          tmdbId = parseInt(id.replace('series-', ''), 10);
        } else {
          navigate('/not-found');
          return;
        }

        if (Number.isNaN(tmdbId)) {
          navigate('/not-found');
          return;
        }

        const contentData = await tmdbService.getContentDetails(tmdbId, contentType);

        if (!contentData) {
          navigate('/not-found');
          return;
        }

        setContent(contentData);

        if (contentData.genres.length > 0) {
          const related = await getContentByGenre(contentData.genres[0]);
          setRelatedContent(
            related
              .filter((item) => item.id !== contentData.id)
              .slice(0, 14)
              .map((item) => ({
                id: item.id,
                title: item.title,
                image: item.posterImage,
                type: item.type,
                isPremium: item.isPremium,
                rating: item.rating,
                releaseDate: item.releaseDate,
                genres: item.genres,
                trailerUrl: item.trailerUrl,
              }))
          );
        }

        const authStatus = localStorage.getItem('isAuthenticated') === 'true';
        setIsAuthenticated(authStatus);
        setIsPremiumUser(localStorage.getItem('isPremium') === 'true');

        if (authStatus) {
          const storedList: string[] = JSON.parse(localStorage.getItem('userList') || '[]');
          setInMyList(storedList.includes(contentData.id));

          const ratings = JSON.parse(localStorage.getItem('userRatings') || '{}');
          if (ratings[contentData.id]) setUserRating(ratings[contentData.id]);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des détails:', error);
        toast({
          title: 'Erreur de chargement',
          description: 'Impossible de charger les détails du contenu.',
          variant: 'destructive',
        });
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    loadContentDetails();
  }, [id, type, navigate, toast]);

  // Épisodes de la saison sélectionnée
  useEffect(() => {
    if (!content || content.type !== 'series' || !content.tmdbId) return;

    let cancelled = false;
    const load = async () => {
      setLoadingEpisodes(true);
      try {
        const episodes = await getSeasonEpisodes(content.tmdbId, selectedSeason);
        if (!cancelled) setSeasonEpisodes(episodes);
      } catch (error) {
        console.error('Erreur lors du chargement des épisodes:', error);
        if (!cancelled) setSeasonEpisodes([]);
      } finally {
        if (!cancelled) setLoadingEpisodes(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [content, selectedSeason]);

  const year = useMemo(
    () => (content?.releaseDate ? new Date(content.releaseDate).getFullYear() : null),
    [content]
  );

  const handlePlayContent = () => {
    if (!content) return;

    if (!isAuthenticated) {
      toast({
        title: 'Connexion requise',
        description: 'Connectez-vous pour lancer la lecture.',
        variant: 'destructive',
      });
      return;
    }

    if (content.isPremium && !isPremiumUser) {
      navigate('/premium');
      return;
    }

    setShowPlayer(true);
  };

  const handleAddToList = () => {
    if (!content) return;

    if (!isAuthenticated) {
      toast({
        title: 'Connexion requise',
        description: 'Connectez-vous pour gérer votre liste.',
        variant: 'destructive',
      });
      return;
    }

    const storedList: string[] = JSON.parse(localStorage.getItem('userList') || '[]');
    const updated = inMyList
      ? storedList.filter((itemId) => itemId !== content.id)
      : [...new Set([...storedList, content.id])];

    localStorage.setItem('userList', JSON.stringify(updated));
    setInMyList(!inMyList);

    toast({
      title: inMyList ? 'Retiré de votre liste' : 'Ajouté à votre liste',
      description: `« ${content.title} »`,
    });
  };

  const handleRating = (rating: number) => {
    if (!content) return;

    if (!isAuthenticated) {
      toast({
        title: 'Connexion requise',
        description: 'Connectez-vous pour noter ce titre.',
        variant: 'destructive',
      });
      return;
    }

    const ratings = JSON.parse(localStorage.getItem('userRatings') || '{}');
    ratings[content.id] = rating;
    localStorage.setItem('userRatings', JSON.stringify(ratings));
    setUserRating(rating);

    toast({ title: 'Note enregistrée', description: `${rating}/5 pour « ${content.title} »` });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: content?.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast({ title: 'Lien copié', description: 'Le lien a été copié dans le presse-papiers.' });
      }
    } catch {
      /* partage annulé par l'utilisateur */
    }
  };

  if (isLoading) return <DetailsSkeleton />;
  if (!content) return null;

  const runtime =
    content.type === 'movie' && content.duration
      ? `${Math.floor(content.duration / 60)} h ${String(content.duration % 60).padStart(2, '0')}`
      : content.type === 'series' && content.seasons
        ? `${content.seasons} saison${content.seasons > 1 ? 's' : ''} · ${content.episodes} épisodes`
        : null;

  if (showPlayer) {
    return (
      <div className="fixed inset-0 z-[100] bg-black">
        <VideoPlayer
          // Le film complet n'est pas distribué : on lit la bande-annonce quand elle existe,
          // et on retombe sur la vidéo de démonstration sinon.
          youtubeUrl={content.trailerUrl}
          src={content.trailerUrl ? undefined : mockVideoSource}
          title={content.title}
          kicker={content.trailerUrl ? 'Bande-annonce' : 'Extrait de démonstration'}
          autoPlay
          subtitles={[
            { label: 'Français', src: '/subtitles/fr.vtt', lang: 'fr' },
            { label: 'English', src: '/subtitles/en.vtt', lang: 'en' },
            { label: 'Español', src: '/subtitles/es.vtt', lang: 'es' },
            { label: 'Deutsch', src: '/subtitles/de.vtt', lang: 'de' },
          ]}
          audioTracks={[
            { label: 'Français', src: '/audio/fr.mp3', lang: 'fr' },
            { label: 'English (Original)', src: '/audio/en.mp3', lang: 'en' },
            { label: 'Español', src: '/audio/es.mp3', lang: 'es' },
            { label: 'Deutsch', src: '/audio/de.mp3', lang: 'de' },
          ]}
          isPremium={content.isPremium}
          userIsPremium={isPremiumUser}
          onClose={() => setShowPlayer(false)}
          episodes={content.type === 'series' ? mockEpisodes : []}
          currentEpisode={currentEpisode}
          onEpisodeChange={setCurrentEpisode}
          contentType={content.type}
        />
      </div>
    );
  }

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ---------- En-tête cinématique ---------- */}
        <section className="relative min-h-[36rem] w-full overflow-hidden lg:min-h-[42rem]">
          <img
            src={content.backdropImage}
            alt=""
            className="absolute inset-0 h-full w-full scale-105 object-cover object-[center_20%]"
          />
          <div className="cinematic-scrim absolute inset-0" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-flix-black to-transparent" />

          <div className="shell relative flex min-h-[inherit] flex-col justify-end pb-12 pt-24 lg:pb-16">
            {/* Fil d'Ariane */}
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-8 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-white/60 backdrop-blur-md transition-colors hover:border-white/25 hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Retour
            </button>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-end">
              {/* Affiche */}
              <div className="hidden w-48 shrink-0 lg:block xl:w-56">
                <div className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.95)]">
                  <img
                    src={content.posterImage}
                    alt={content.title}
                    className="aspect-[2/3] w-full object-cover"
                  />
                </div>
              </div>

              <div className="min-w-0 flex-1 animate-fade-up">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="badge-soft">
                    <Clapperboard className="h-3 w-3" />
                    {content.type === 'movie' ? 'Film' : 'Série'}
                  </span>
                  {content.isPremium && (
                    <span className="badge-premium">
                      <Crown className="h-2.5 w-2.5" />
                      Premium
                    </span>
                  )}
                  <span className="badge-soft">4K UHD</span>
                </div>

                <h1 className="title-text-shadow mb-4 font-display text-4xl font-black leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {content.title}
                </h1>

                <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-white/60">
                  {content.rating > 0 && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <Star className="h-3.5 w-3.5 fill-flix-gold text-flix-gold" />
                      {content.rating.toFixed(1)}
                      <span className="font-normal text-white/40">/ 10</span>
                    </span>
                  )}
                  {year && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {year}
                    </span>
                  )}
                  {runtime && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {runtime}
                    </span>
                  )}
                </div>

                {content.genres.length > 0 && (
                  <div className="mb-5 flex flex-wrap gap-2">
                    {content.genres.map((genre) => (
                      <span key={genre} className="badge-soft">
                        {genre}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mb-8 max-w-3xl text-[15px] leading-relaxed text-white/65">
                  {content.overview}
                </p>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button type="button" onClick={handlePlayContent} className="btn-primary">
                    <Play className="h-4 w-4 fill-current" />
                    {content.isPremium && !isPremiumUser ? 'Débloquer' : 'Lecture'}
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToList}
                    aria-label={inMyList ? 'Retirer de ma liste' : 'Ajouter à ma liste'}
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95',
                      inMyList
                        ? 'border-flix-red/60 bg-flix-red/25 text-white'
                        : 'border-white/20 bg-white/[0.08] text-white hover:border-white/40'
                    )}
                  >
                    {inMyList ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Partager"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-white/40 active:scale-95"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>

                  {/* Notation */}
                  <div className="ml-1 flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2.5 backdrop-blur-md">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-white/40">
                      Ma note
                    </span>
                    <div className="flex items-center gap-0.5" onMouseLeave={() => setHoverRating(0)}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          aria-label={`Noter ${star} sur 5`}
                          className="transition-transform duration-150 hover:scale-125"
                        >
                          <Star
                            className={cn(
                              'h-4 w-4 transition-colors duration-150',
                              (hoverRating || userRating) >= star
                                ? 'fill-flix-gold text-flix-gold'
                                : 'text-white/25'
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Onglets ---------- */}
        <section className="shell py-10 lg:py-14">
          <Tabs defaultValue={content.type === 'series' ? 'episodes' : 'apercu'}>
            <TabsList className="mb-8 h-auto w-full justify-start gap-1 overflow-x-auto rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md sm:w-fit">
              {content.type === 'series' && (
                <TabsTrigger
                  value="episodes"
                  className="rounded-full px-5 py-2 text-[13px] font-medium text-white/50 data-[state=active]:bg-white data-[state=active]:text-flix-black"
                >
                  Épisodes
                </TabsTrigger>
              )}
              <TabsTrigger
                value="apercu"
                className="rounded-full px-5 py-2 text-[13px] font-medium text-white/50 data-[state=active]:bg-white data-[state=active]:text-flix-black"
              >
                À propos
              </TabsTrigger>
              <TabsTrigger
                value="distribution"
                className="rounded-full px-5 py-2 text-[13px] font-medium text-white/50 data-[state=active]:bg-white data-[state=active]:text-flix-black"
              >
                Distribution
              </TabsTrigger>
            </TabsList>

            {/* --- Épisodes --- */}
            {content.type === 'series' && (
              <TabsContent value="episodes" className="mt-0 focus-visible:outline-none">
                {content.seasonsData && content.seasonsData.length > 0 && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {content.seasonsData.map((season) => (
                      <button
                        key={season.id}
                        type="button"
                        onClick={() => setSelectedSeason(season.seasonNumber)}
                        className={cn(
                          'rounded-full border px-4 py-2 text-[13px] font-medium transition-all duration-300',
                          selectedSeason === season.seasonNumber
                            ? 'border-flix-red/50 bg-flix-red/15 text-white'
                            : 'border-white/10 bg-white/[0.03] text-white/50 hover:border-white/25 hover:text-white'
                        )}
                      >
                        {season.name}
                        <span className="ml-2 text-[11px] text-white/35">
                          {season.episodeCount} ép.
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {loadingEpisodes ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="surface flex gap-4 p-4">
                        <div className="skeleton h-24 w-40 shrink-0 rounded-xl" />
                        <div className="flex-1 space-y-2.5 py-1">
                          <div className="skeleton h-4 w-1/3 rounded-full" />
                          <div className="skeleton h-3 w-full rounded-full" />
                          <div className="skeleton h-3 w-4/5 rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : seasonEpisodes.length > 0 ? (
                  <div className="space-y-3">
                    {seasonEpisodes.map((episode) => (
                      <button
                        key={episode.id}
                        type="button"
                        onClick={() => {
                          setCurrentEpisode(episode.id);
                          handlePlayContent();
                        }}
                        className={cn(
                          'group flex w-full gap-4 rounded-2xl border p-3 text-left transition-all duration-300 sm:p-4',
                          currentEpisode === episode.id
                            ? 'border-flix-red/40 bg-flix-red/[0.07]'
                            : 'border-white/[0.07] bg-flix-surface hover:border-white/15 hover:bg-flix-elevated'
                        )}
                      >
                        <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-flix-elevated sm:w-44">
                          <img
                            src={episode.thumbnail || '/placeholder.svg'}
                            alt={episode.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/placeholder.svg';
                            }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-flix-black">
                              <Play className="h-4 w-4 fill-current" />
                            </span>
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 py-0.5">
                          <div className="mb-1.5 flex items-start justify-between gap-3">
                            <h4 className="text-sm font-semibold text-white sm:text-[15px]">
                              <span className="mr-2 text-white/30">
                                {String(episode.episodeNumber).padStart(2, '0')}
                              </span>
                              {episode.title}
                            </h4>
                            {episode.duration && (
                              <span className="shrink-0 text-xs text-white/35">
                                {episode.duration} min
                              </span>
                            )}
                          </div>

                          <p className="mb-2 line-clamp-2 text-[13px] leading-relaxed text-white/45">
                            {episode.description || 'Description indisponible pour cet épisode.'}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/30">
                            {episode.rating > 0 && (
                              <span className="inline-flex items-center gap-1 text-flix-gold">
                                <Star className="h-2.5 w-2.5 fill-current" />
                                {episode.rating.toFixed(1)}
                              </span>
                            )}
                            {episode.airDate && (
                              <span>
                                Diffusé le {new Date(episode.airDate).toLocaleDateString('fr-FR')}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="surface p-8 text-center text-sm text-white/40">
                    Aucun épisode disponible pour cette saison.
                  </p>
                )}
              </TabsContent>
            )}

            {/* --- À propos --- */}
            <TabsContent value="apercu" className="mt-0 focus-visible:outline-none">
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="surface p-6 lg:col-span-2">
                  <h3 className="mb-4 text-base font-semibold text-white">Synopsis</h3>
                  <p className="text-[15px] leading-relaxed text-white/60">{content.overview}</p>

                  <div className="mt-8 grid gap-6 border-t border-white/[0.07] pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-white">
                        <Languages className="h-3.5 w-3.5 text-flix-red" />
                        Pistes audio
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {content.languages.audio.map((lang) => (
                          <span key={lang} className="badge-soft">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-white">
                        <Subtitles className="h-3.5 w-3.5 text-flix-red" />
                        Sous-titres
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {content.languages.subtitles.map((lang) => (
                          <span key={lang} className="badge-soft">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="surface p-6">
                  <h3 className="mb-5 text-base font-semibold text-white">Fiche technique</h3>
                  <dl className="space-y-4 text-[13px]">
                    {[
                      { label: 'Titre', value: content.title },
                      { label: 'Type', value: content.type === 'movie' ? 'Film' : 'Série' },
                      { label: 'Genres', value: content.genres.join(', ') || '—' },
                      content.director && { label: 'Réalisation', value: content.director },
                      {
                        label: 'Sortie',
                        value: content.releaseDate
                          ? new Date(content.releaseDate).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          : '—',
                      },
                      runtime && {
                        label: content.type === 'movie' ? 'Durée' : 'Format',
                        value: runtime,
                      },
                      {
                        label: 'Note TMDB',
                        value: content.rating > 0 ? `${content.rating.toFixed(1)} / 10` : '—',
                      },
                      { label: 'Langue originale', value: content.originalLanguage?.toUpperCase() || '—' },
                    ]
                      .filter(Boolean)
                      .map((row) => {
                        const entry = row as { label: string; value: string };
                        return (
                          <div
                            key={entry.label}
                            className="flex items-start justify-between gap-4 border-b border-white/[0.05] pb-3 last:border-0 last:pb-0"
                          >
                            <dt className="shrink-0 text-white/40">{entry.label}</dt>
                            <dd className="text-right font-medium text-white/85">{entry.value}</dd>
                          </div>
                        );
                      })}
                  </dl>
                </div>
              </div>
            </TabsContent>

            {/* --- Distribution --- */}
            <TabsContent value="distribution" className="mt-0 focus-visible:outline-none">
              {content.cast && content.cast.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {content.cast.map((actor) => (
                    <div
                      key={`${actor.name}-${actor.character}`}
                      className="surface surface-hover group overflow-hidden"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-flix-elevated">
                        {actor.profileImage ? (
                          <img
                            src={actor.profileImage}
                            alt={actor.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-display text-3xl font-black text-white/10">
                            {actor.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="truncate text-[13px] font-semibold text-white">{actor.name}</p>
                        <p className="truncate text-[11px] text-white/40">{actor.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="surface p-8 text-center text-sm text-white/40">
                  Distribution non disponible pour ce titre.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </section>

        {/* ---------- Contenus similaires ---------- */}
        {relatedContent.length > 0 && (
          <div className="pb-8">
            <ContentRow
              eyebrow="Vous aimerez aussi"
              title={`Dans le même esprit que ${content.title}`}
              items={relatedContent}
              isAuthenticated={isAuthenticated}
              userList={JSON.parse(localStorage.getItem('userList') || '[]')}
            />
          </div>
        )}

        {/* Rappel Premium */}
        {content.isPremium && !isPremiumUser && (
          <section className="shell pb-16">
            <div className="relative overflow-hidden rounded-3xl border border-flix-gold/20 bg-gradient-to-r from-flix-gold/[0.09] via-flix-surface to-flix-surface p-8 sm:p-10">
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <span className="badge-premium mb-3">
                    <Crown className="h-3 w-3" />
                    Contenu Premium
                  </span>
                  <h3 className="mb-2 font-display text-xl font-bold text-white sm:text-2xl">
                    « {content.title} » est réservé aux abonnés Premium
                  </h3>
                  <p className="max-w-lg text-sm text-white/45">
                    Débloquez ce titre et tout le catalogue exclusif en 4K, sans publicité.
                  </p>
                </div>
                <Link to="/premium" className="btn-red shrink-0">
                  Passer au Premium
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ContentDetails;
