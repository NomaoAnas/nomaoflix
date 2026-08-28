import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  X,
  RotateCcw,
  RotateCw,
  Settings,
  Loader2,
  ListVideo,
  Crown,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Episode {
  id: string;
  title: string;
  duration: number;
  description: string;
  thumbnail: string;
}

interface Track {
  label: string;
  src: string;
  lang: string;
}

interface VideoPlayerProps {
  /** Source vidéo classique (mp4/hls). Ignorée si `youtubeUrl` est fourni. */
  src?: string;
  /** Bande-annonce YouTube : lue à la place du film quand celui-ci n'est pas disponible. */
  youtubeUrl?: string;
  title?: string;
  /** Libellé affiché au-dessus du titre (ex. « Bande-annonce »). */
  kicker?: string;
  autoPlay?: boolean;
  subtitles?: Track[];
  audioTracks?: Track[];
  isPremium?: boolean;
  userIsPremium?: boolean;
  onClose?: () => void;
  episodes?: Episode[];
  currentEpisode?: string;
  onEpisodeChange?: (episodeId: string) => void;
  contentType?: 'movie' | 'series';
}

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    : `${minutes}:${String(secs).padStart(2, '0')}`;
};

/** Transforme une URL YouTube en URL intégrable. */
const toEmbedUrl = (url: string) => {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/
  );
  return match?.[1]
    ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1&color=white`
    : url;
};

const VideoPlayer = ({
  src,
  youtubeUrl,
  title,
  kicker,
  autoPlay = false,
  subtitles = [],
  audioTracks = [],
  isPremium = false,
  userIsPremium = false,
  onClose,
  episodes = [],
  currentEpisode,
  onEpisodeChange,
  contentType = 'movie',
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [selectedSubtitle, setSelectedSubtitle] = useState('');
  const [selectedAudio, setSelectedAudio] = useState(audioTracks[0]?.lang || '');
  const [showSettings, setShowSettings] = useState(false);
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [seekFeedback, setSeekFeedback] = useState<'back' | 'forward' | null>(null);

  const isYouTube = Boolean(youtubeUrl);
  const embedUrl = useMemo(() => (youtubeUrl ? toEmbedUrl(youtubeUrl) : ''), [youtubeUrl]);
  const isLocked = isPremium && !userIsPremium;
  const currentEpisodeData = episodes.find((episode) => episode.id === currentEpisode);

  /* ---------- Affichage / masquage des contrôles ---------- */
  const revealControls = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
      setShowSettings(false);
    }, 3200);
  }, []);

  useEffect(() => {
    revealControls();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [revealControls]);

  /* ---------- Plein écran ---------- */
  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen().catch(() => undefined);
    } else {
      document.exitFullscreen().catch(() => undefined);
    }
  }, []);

  /* ---------- Événements de la balise vidéo ---------- */
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isYouTube) return;

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
    };
    const onLoadedMetadata = () => setDuration(video.duration);
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      // Enchaîne sur l'épisode suivant pour les séries
      if (contentType === 'series' && currentEpisode && onEpisodeChange) {
        const index = episodes.findIndex((episode) => episode.id === currentEpisode);
        if (index !== -1 && index < episodes.length - 1) {
          onEpisodeChange(episodes[index + 1].id);
        }
      }
    };

    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);

    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
    };
  }, [isYouTube, contentType, currentEpisode, episodes, onEpisodeChange]);

  useEffect(() => {
    if (!videoRef.current || isYouTube) return;
    videoRef.current.volume = volume;
    videoRef.current.muted = isMuted;
    videoRef.current.playbackRate = playbackSpeed;
  }, [volume, isMuted, playbackSpeed, isYouTube]);

  /* ---------- Actions ---------- */
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
    revealControls();
  }, [revealControls]);

  const seekBy = useCallback(
    (offset: number) => {
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = Math.min(Math.max(0, video.currentTime + offset), video.duration || 0);
      setSeekFeedback(offset < 0 ? 'back' : 'forward');
      setTimeout(() => setSeekFeedback(null), 450);
      revealControls();
    },
    [revealControls]
  );

  /* ---------- Raccourcis clavier ---------- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'Escape') {
        if (document.fullscreenElement) return;
        onClose?.();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
        return;
      }
      if (isYouTube) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          seekBy(-10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          seekBy(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setVolume((v) => Math.min(1, v + 0.1));
          setIsMuted(false);
          revealControls();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume((v) => Math.max(0, v - 0.1));
          revealControls();
          break;
        case 'm':
        case 'M':
          setIsMuted((muted) => !muted);
          revealControls();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isYouTube, togglePlay, seekBy, toggleFullscreen, revealControls, onClose]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedProgress = duration > 0 ? (buffered / duration) * 100 : 0;
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  /* ---------- En-tête commun ---------- */
  const header = (
    <div
      className={cn(
        'absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-black/85 via-black/40 to-transparent px-4 pb-14 pt-4 sm:px-7 sm:pt-6',
        'transition-opacity duration-300',
        showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
      )}
    >
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le lecteur"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-black/70"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          {kicker && (
            <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-flix-red">
              {kicker}
            </p>
          )}
          <h1 className="truncate font-display text-lg font-bold text-white drop-shadow-lg sm:text-2xl">
            {title}
          </h1>
          {contentType === 'series' && currentEpisodeData && (
            <p className="truncate text-[13px] text-white/55">{currentEpisodeData.title}</p>
          )}
        </div>

        {contentType === 'series' && episodes.length > 0 && (
          <button
            type="button"
            onClick={() => setShowEpisodes((open) => !open)}
            className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/70"
          >
            <ListVideo className="h-4 w-4" />
            <span className="hidden sm:inline">Épisodes</span>
          </button>
        )}
      </div>
    </div>
  );

  /* ---------- Panneau des épisodes ---------- */
  const episodesPanel = showEpisodes && contentType === 'series' && episodes.length > 0 && (
    <div className="absolute inset-y-0 right-0 z-40 w-full max-w-sm overflow-y-auto border-l border-white/10 bg-flix-black/95 p-5 backdrop-blur-2xl">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-white">Épisodes</h3>
        <button
          type="button"
          onClick={() => setShowEpisodes(false)}
          aria-label="Fermer la liste des épisodes"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2">
        {episodes.map((episode, index) => (
          <button
            key={episode.id}
            type="button"
            onClick={() => {
              onEpisodeChange?.(episode.id);
              setShowEpisodes(false);
            }}
            className={cn(
              'flex w-full gap-3 rounded-xl border p-3 text-left transition-all duration-200',
              episode.id === currentEpisode
                ? 'border-flix-red/50 bg-flix-red/10'
                : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.06]'
            )}
          >
            <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-flix-elevated font-display text-sm font-bold text-white/50">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-white">
                {episode.title}
              </span>
              <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-white/40">
                {episode.description}
              </span>
              <span className="mt-1 block text-[11px] text-white/30">
                {formatTime(episode.duration)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  /* ---------- Verrou Premium ---------- */
  if (isLocked) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-flix-black p-6">
        <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-flix-gold/20 bg-flix-surface p-8 text-center">
          <div className="aurora" />
          <div className="relative">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-flix-gold to-flix-gold/60 text-flix-black">
              <Crown className="h-7 w-7" />
            </span>
            <h3 className="mb-2 font-display text-2xl font-black text-white">Contenu Premium</h3>
            <p className="mb-7 text-sm leading-relaxed text-white/45">
              Ce titre est réservé aux abonnés Premium. Débloquez-le ainsi que tout le catalogue
              exclusif.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="/premium" className="btn-red flex-1">
                Passer au Premium
              </a>
              <button type="button" onClick={onClose} className="btn-ghost-glass flex-1">
                Retour
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Lecture de la bande-annonce (YouTube) ---------- */
  if (isYouTube) {
    return (
      <div
        ref={playerRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black"
        onMouseMove={revealControls}
      >
        <iframe
          src={embedUrl}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />

        {header}
        {episodesPanel}

        {/* Plein écran, superposé aux contrôles YouTube */}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
          className={cn(
            'absolute bottom-5 right-5 z-30 flex h-10 w-10 items-center justify-center rounded-full',
            'border border-white/15 bg-black/50 text-white backdrop-blur-md transition-all duration-300',
            'hover:scale-105 hover:bg-black/75',
            showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
        >
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </button>
      </div>
    );
  }

  /* ---------- Lecteur vidéo complet ---------- */
  return (
    <div
      ref={playerRef}
      className={cn(
        'group/player relative flex h-full w-full items-center justify-center overflow-hidden bg-black',
        !showControls && 'cursor-none'
      )}
      onMouseMove={revealControls}
      onDoubleClick={toggleFullscreen}
    >
      <video
        ref={videoRef}
        src={src}
        className="h-full w-full object-contain"
        autoPlay={autoPlay}
        playsInline
        onClick={togglePlay}
      >
        {subtitles.map((subtitle) => (
          <track
            key={subtitle.lang}
            kind="subtitles"
            src={subtitle.src}
            srcLang={subtitle.lang}
            label={subtitle.label}
            default={subtitle.lang === selectedSubtitle}
          />
        ))}
      </video>

      {header}
      {episodesPanel}

      {/* Chargement */}
      {isBuffering && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-white/80" />
        </div>
      )}

      {/* Retour visuel du saut de 10 s */}
      {seekFeedback && (
        <div
          className={cn(
            'pointer-events-none absolute top-1/2 z-20 -translate-y-1/2',
            seekFeedback === 'back' ? 'left-[18%]' : 'right-[18%]'
          )}
        >
          <span className="flex h-20 w-20 animate-fade-in items-center justify-center rounded-full bg-black/60 backdrop-blur-md">
            {seekFeedback === 'back' ? (
              <RotateCcw className="h-8 w-8 text-white" />
            ) : (
              <RotateCw className="h-8 w-8 text-white" />
            )}
          </span>
        </div>
      )}

      {/* Grand bouton central */}
      {!isPlaying && !isBuffering && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Lire"
          className="absolute z-20 flex h-20 w-20 items-center justify-center rounded-full bg-white/95 text-flix-black shadow-2xl transition-transform duration-300 hover:scale-110"
        >
          <Play className="ml-1 h-8 w-8 fill-current" />
        </button>
      )}

      {/* Barre de contrôle */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-4 pb-5 pt-20 sm:px-7',
          'transition-opacity duration-300',
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      >
        {/* Progression */}
        <div className="group/track relative mb-3 flex h-4 items-center">
          <div className="absolute inset-x-0 h-1 overflow-hidden rounded-full bg-white/20 transition-all duration-200 group-hover/track:h-1.5">
            <div className="h-full bg-white/25" style={{ width: `${bufferedProgress}%` }} />
          </div>
          <div
            className="pointer-events-none absolute left-0 h-1 rounded-full bg-flix-red transition-all duration-200 group-hover/track:h-1.5"
            style={{ width: `${progress}%` }}
          />
          <span
            className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 scale-0 rounded-full bg-flix-red shadow-lg transition-transform duration-200 group-hover/track:scale-100"
            style={{ left: `${progress}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const next = parseFloat(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = next;
              setCurrentTime(next);
              revealControls();
            }}
            aria-label="Progression"
            className="relative z-10 h-4 w-full cursor-pointer appearance-none bg-transparent opacity-0"
          />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Lire'}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
          >
            {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
          </button>

          <button
            type="button"
            onClick={() => seekBy(-10)}
            aria-label="Reculer de 10 secondes"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 sm:flex"
          >
            <RotateCcw className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => seekBy(10)}
            aria-label="Avancer de 10 secondes"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 sm:flex"
          >
            <RotateCw className="h-[18px] w-[18px]" />
          </button>

          {/* Volume */}
          <div className="group/volume flex items-center">
            <button
              type="button"
              onClick={() => setIsMuted((muted) => !muted)}
              aria-label={isMuted ? 'Réactiver le son' : 'Couper le son'}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
            >
              <VolumeIcon className="h-[18px] w-[18px]" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                setIsMuted(parseFloat(e.target.value) === 0);
              }}
              aria-label="Volume"
              className={cn(
                'h-1 cursor-pointer appearance-none rounded-full bg-white/25 transition-all duration-300',
                'w-0 opacity-0 group-hover/volume:w-20 group-hover/volume:opacity-100',
                '[&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none',
                '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white'
              )}
            />
          </div>

          <span className="ml-1 select-none font-mono text-[12px] tabular-nums text-white/70 sm:text-[13px]">
            {formatTime(currentTime)}
            <span className="mx-1 text-white/30">/</span>
            {formatTime(duration)}
          </span>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Réglages */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSettings((open) => !open)}
                aria-label="Réglages"
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15',
                  showSettings && 'bg-white/15'
                )}
              >
                <Settings className="h-[18px] w-[18px]" />
              </button>

              {showSettings && (
                <div className="absolute bottom-full right-0 z-40 mb-3 max-h-[60vh] w-64 overflow-y-auto rounded-2xl border border-white/10 bg-flix-surface/95 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] backdrop-blur-2xl">
                  <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                    Vitesse
                  </p>
                  {PLAYBACK_SPEEDS.map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => setPlaybackSpeed(speed)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
                    >
                      {speed === 1 ? 'Normale' : `${speed}×`}
                      {playbackSpeed === speed && <Check className="h-3.5 w-3.5 text-flix-red" />}
                    </button>
                  ))}

                  {audioTracks.length > 0 && (
                    <>
                      <p className="mt-2 border-t border-white/[0.07] px-3 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                        Audio
                      </p>
                      {audioTracks.map((audio) => (
                        <button
                          key={audio.lang}
                          type="button"
                          onClick={() => setSelectedAudio(audio.lang)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
                        >
                          {audio.label}
                          {selectedAudio === audio.lang && (
                            <Check className="h-3.5 w-3.5 text-flix-red" />
                          )}
                        </button>
                      ))}
                    </>
                  )}

                  {subtitles.length > 0 && (
                    <>
                      <p className="mt-2 border-t border-white/[0.07] px-3 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                        Sous-titres
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedSubtitle('')}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
                      >
                        Désactivés
                        {selectedSubtitle === '' && <Check className="h-3.5 w-3.5 text-flix-red" />}
                      </button>
                      {subtitles.map((subtitle) => (
                        <button
                          key={subtitle.lang}
                          type="button"
                          onClick={() => setSelectedSubtitle(subtitle.lang)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
                        >
                          {subtitle.label}
                          {selectedSubtitle === subtitle.lang && (
                            <Check className="h-3.5 w-3.5 text-flix-red" />
                          )}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
            >
              {isFullscreen ? <Minimize className="h-[18px] w-[18px]" /> : <Maximize className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
