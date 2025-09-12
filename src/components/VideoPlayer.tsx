
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Fullscreen,
  X,
  SkipBack,
  SkipForward,
  Settings,
  ChevronDown
} from 'lucide-react';

interface Episode {
  id: string;
  title: string;
  duration: number;
  description: string;
  thumbnail: string;
}

interface VideoPlayerProps {
  src: string;
  title?: string;
  autoPlay?: boolean;
  subtitles?: { label: string; src: string; lang: string }[];
  audioTracks?: { label: string; src: string; lang: string }[];
  isPremium?: boolean;
  userIsPremium?: boolean;
  onClose?: () => void;
  episodes?: Episode[];
  currentEpisode?: string;
  onEpisodeChange?: (episodeId: string) => void;
  contentType?: 'movie' | 'series';
}

const VideoPlayer = ({
  src,
  title,
  autoPlay = false,
  subtitles = [],
  audioTracks = [],
  isPremium = false,
  userIsPremium = false,
  onClose,
  episodes = [],
  currentEpisode,
  onEpisodeChange,
  contentType = 'movie'
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [volume, setVolume] = useState(1);
  const [selectedSubtitle, setSelectedSubtitle] = useState("");
  const [selectedAudio, setSelectedAudio] = useState("");
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSubtitleMenu, setShowSubtitleMenu] = useState(false);
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showEpisodesList, setShowEpisodesList] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Premium content block effect
  const [showPremiumOverlay] = useState(isPremium && !userIsPremium);

  const playbackSpeeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };
    
    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };
    
    const handleEnded = () => {
      setIsPlaying(false);
      // Auto-play next episode if it's a series
      if (contentType === 'series' && episodes.length > 0 && currentEpisode && onEpisodeChange) {
        const currentIndex = episodes.findIndex(ep => ep.id === currentEpisode);
        if (currentIndex !== -1 && currentIndex < episodes.length - 1) {
          onEpisodeChange(episodes[currentIndex + 1].id);
        }
      }
    };
    
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);
    
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
    };
  }, [contentType, episodes, currentEpisode, onEpisodeChange]);
  
  useEffect(() => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.play().catch(error => {
        console.error("Playback failed:", error);
        setIsPlaying(false);
      });
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying]);
  
  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = isMuted;
  }, [isMuted]);
  
  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = playbackSpeed;
  }, [playbackSpeed]);
  
  const resetControlsTimeout = () => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    setShowControls(true);
    
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };
  
  useEffect(() => {
    resetControlsTimeout();
    
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);
  
  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    resetControlsTimeout();
  };
  
  const handleMute = () => {
    setIsMuted(!isMuted);
    resetControlsTimeout();
  };

  const handleSkipBack = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
    }
    resetControlsTimeout();
  };

  const handleSkipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 10);
    }
    resetControlsTimeout();
  };
  
  const handleFullscreen = () => {
    if (!document.fullscreenElement && playerRef.current) {
      playerRef.current.requestFullscreen().catch(err => {
        console.error('Error attempting to enable fullscreen:', err);
      });
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
    resetControlsTimeout();
  };
  
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };
  
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
    resetControlsTimeout();
  };
  
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    resetControlsTimeout();
  };
  
  const handleSubtitleChange = (lang: string) => {
    setSelectedSubtitle(lang);
    setShowSubtitleMenu(false);
    setShowSettings(false);
    resetControlsTimeout();
  };
  
  const handleAudioChange = (lang: string) => {
    setSelectedAudio(lang);
    setShowAudioMenu(false);
    setShowSettings(false);
    resetControlsTimeout();
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    setShowSpeedMenu(false);
    setShowSettings(false);
    resetControlsTimeout();
  };

  const handleEpisodeChange = (episodeId: string) => {
    if (onEpisodeChange) {
      onEpisodeChange(episodeId);
    }
    setShowEpisodesList(false);
    resetControlsTimeout();
  };
  
  const handleMouseMove = () => {
    resetControlsTimeout();
  };

  const currentEpisodeData = episodes.find(ep => ep.id === currentEpisode);

  return (
    <div 
      ref={playerRef}
      className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-contain"
        autoPlay={autoPlay}
        onClick={handlePlayPause}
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
      
      {/* Title Overlay */}
      <div 
        className={`absolute top-4 left-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <h1 className="text-white text-2xl font-bold drop-shadow-lg">
          {title}
          {contentType === 'series' && currentEpisodeData && (
            <span className="block text-lg font-normal text-gray-300">
              {currentEpisodeData.title}
            </span>
          )}
        </h1>
      </div>

      {/* Episodes List Sidebar */}
      {showEpisodesList && contentType === 'series' && episodes.length > 0 && (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-black/95 p-4 overflow-y-auto z-30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-lg font-semibold">Épisodes</h3>
            <Button 
              variant="ghost" 
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => setShowEpisodesList(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="space-y-3">
            {episodes.map((episode, index) => (
              <div 
                key={episode.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  episode.id === currentEpisode 
                    ? 'bg-netflux-red/20 border border-netflux-red' 
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
                onClick={() => handleEpisodeChange(episode.id)}
              >
                <div className="flex space-x-3">
                  <div className="w-16 h-10 bg-gray-600 rounded flex items-center justify-center text-white text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-medium text-sm">{episode.title}</h4>
                    <p className="text-gray-400 text-xs mt-1 line-clamp-2">{episode.description}</p>
                    <span className="text-gray-500 text-xs">{formatTime(episode.duration)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Premium Content Overlay */}
      {showPremiumOverlay && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 z-20">
          <div className="bg-netflux-dark p-6 rounded-lg max-w-md text-center">
            <div className="inline-flex mb-4 p-3 rounded-full bg-netflux-red/20">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-netflux-red">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286Z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Contenu Premium</h3>
            <p className="text-netflux-gray mb-6">
              Ce contenu est exclusif aux membres premium. Passez à l'abonnement premium pour profiter de ce contenu et bien plus encore.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                className="bg-netflux-red hover:bg-netflux-red/90 text-white w-full"
                asChild
              >
                <a href="/premium">Passer à Premium</a>
              </Button>
              <Button 
                variant="outline" 
                className="border-gray-500 text-white hover:bg-white/10 w-full"
                onClick={onClose}
              >
                Retour
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Video Controls */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-6 py-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Progress bar */}
        <div className="mb-4">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-netflux-red [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Play/Pause */}
            <Button 
              variant="ghost" 
              size="icon"
              className="text-white hover:bg-white/20 w-12 h-12"
              onClick={handlePlayPause}
            >
              {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
            </Button>

            {/* Skip buttons */}
            <Button 
              variant="ghost" 
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={handleSkipBack}
            >
              <SkipBack className="h-6 w-6" />
            </Button>

            <Button 
              variant="ghost" 
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={handleSkipForward}
            >
              <SkipForward className="h-6 w-6" />
            </Button>
            
            {/* Volume */}
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={handleMute}
              >
                {isMuted || volume === 0 ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
              </Button>
              
              <div className="hidden sm:block w-24">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-full h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full"
                />
              </div>
            </div>
            
            {/* Time display */}
            <span className="text-white text-sm font-mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Episodes button for series */}
            {contentType === 'series' && episodes.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm"
                className="text-white hover:bg-white/20 px-3"
                onClick={() => setShowEpisodesList(!showEpisodesList)}
              >
                Épisodes
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            )}

            {/* Settings Menu */}
            <div className="relative">
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="h-5 w-5" />
              </Button>
              
              {showSettings && (
                <div className="absolute bottom-full right-0 mb-2 bg-black/95 rounded-lg py-2 min-w-48 shadow-xl z-10">
                  {/* Playback Speed */}
                  <div className="px-4 py-2">
                    <div className="text-white text-sm font-medium mb-2">Vitesse de lecture</div>
                    <div className="space-y-1">
                      {playbackSpeeds.map((speed) => (
                        <Button 
                          key={speed}
                          variant="ghost" 
                          size="sm"
                          className={`w-full justify-start text-xs rounded-none hover:bg-white/10 ${
                            playbackSpeed === speed ? 'bg-white/20 text-netflux-red' : 'text-white'
                          }`}
                          onClick={() => handleSpeedChange(speed)}
                        >
                          {speed === 1 ? 'Normal' : `${speed}x`}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-gray-700 my-2"></div>

                  {/* Audio Tracks */}
                  {audioTracks.length > 0 && (
                    <div className="px-4 py-2">
                      <div className="text-white text-sm font-medium mb-2">Audio</div>
                      <div className="space-y-1">
                        {audioTracks.map((audio) => (
                          <Button 
                            key={audio.lang}
                            variant="ghost" 
                            size="sm"
                            className={`w-full justify-start text-xs rounded-none hover:bg-white/10 ${
                              selectedAudio === audio.lang ? 'bg-white/20 text-netflux-red' : 'text-white'
                            }`}
                            onClick={() => handleAudioChange(audio.lang)}
                          >
                            {audio.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-gray-700 my-2"></div>

                  {/* Subtitles */}
                  <div className="px-4 py-2">
                    <div className="text-white text-sm font-medium mb-2">Sous-titres</div>
                    <div className="space-y-1">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className={`w-full justify-start text-xs rounded-none hover:bg-white/10 ${
                          selectedSubtitle === '' ? 'bg-white/20 text-netflux-red' : 'text-white'
                        }`}
                        onClick={() => handleSubtitleChange("")}
                      >
                        Désactivé
                      </Button>
                      
                      {subtitles.map((subtitle) => (
                        <Button 
                          key={subtitle.lang}
                          variant="ghost" 
                          size="sm"
                          className={`w-full justify-start text-xs rounded-none hover:bg-white/10 ${
                            selectedSubtitle === subtitle.lang ? 'bg-white/20 text-netflux-red' : 'text-white'
                          }`}
                          onClick={() => handleSubtitleChange(subtitle.lang)}
                        >
                          {subtitle.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Fullscreen button */}
            <Button 
              variant="ghost" 
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={handleFullscreen}
            >
              <Fullscreen className="h-5 w-5" />
            </Button>
            
            {/* Close button */}
            {onClose && (
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={onClose}
              >
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
