// Mocked data service for demonstration purposes
// In a real app, this would be replaced with API calls

export interface ContentItem {
  id: string;
  title: string;
  overview: string;
  type: 'movie' | 'series';
  genres: string[];
  releaseDate: string;
  posterImage: string;
  backdropImage: string;
  isPremium: boolean;
  rating: number;
  duration?: number; // For movies (in minutes)
  seasons?: number; // For series
  episodes?: number; // Total episodes for series
  languages: {
    audio: string[];
    subtitles: string[];
  };
  trailerUrl?: string; // URL to the trailer video
}

// Mock images used in the app
const MOCK_IMAGES = {
  posters: [
    'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    'https://images.unsplash.com/photo-1626488673237-66b7128318ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    'https://images.unsplash.com/photo-1618869178621-83206923ddcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    'https://images.unsplash.com/photo-1611215762922-543233351194?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    'https://images.unsplash.com/photo-1616530940355-351fabd9524b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    'https://images.unsplash.com/photo-1609189114677-87c6a40c8bcc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
  ],
  backdrops: [
    'https://images.unsplash.com/photo-1605479595335-d356f84adccd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1596445836561-991bcd39a86d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1600251215707-95bb01c73f51?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1574267432553-4b4628081c31?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1611262588024-d12430b98920?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  ],
  demo: 'https://player.vimeo.com/external/494071310.hd.mp4?s=346e8fb26af28322da2e5162a25870afb81374fb&profile_id=174'
};

// Generate mock movies
const generateMockMovies = (count: number): ContentItem[] => {
  const movies: ContentItem[] = [];
  
  const titles = [
    "La Frontière Oubliée", "Échos du Silence", "L'Étoile Perdue", 
    "Le Dernier Souffle", "Mémoires d'Automne", "Infinité Parallèle",
    "Au-delà des Ombres", "Rêves Électriques", "Chasseurs de l'Aube", 
    "La Formule Secrète", "Vagues du Temps", "Le Manuscrit Caché",
    "Portail Dimensionnel", "Les Gardiens du Code", "Profondeurs Obscures", 
    "Synchronicité", "Équation Finale", "Cosmos Fragmenté",
    "Reflets Quantiques", "Origine Inconnue", "Hyperspace", 
    "Pixels", "Revolution", "Fragments"
  ];
  
  const overview = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod, urna eu tincidunt consectetur, nisl nunc euismod nisi, eu tincidunt nisl nisi euismod nunc. Sed euismod, urna eu tincidunt consectetur, nisl nunc euismod nisi, eu tincidunt nisl nisi euismod nunc.";
  
  const genres = ["Action", "Aventure", "Animation", "Comédie", "Crime", "Documentaire", 
    "Drame", "Famille", "Fantastique", "Histoire", "Horreur", "Musique", 
    "Mystère", "Romance", "Science-Fiction", "Thriller", "Guerre"];
  
  for (let i = 0; i < count; i++) {
    const id = `movie-${i + 1}`;
    const randomTitleIndex = Math.floor(Math.random() * titles.length);
    const randomPosterIndex = Math.floor(Math.random() * MOCK_IMAGES.posters.length);
    const randomBackdropIndex = Math.floor(Math.random() * MOCK_IMAGES.backdrops.length);
    const isPremium = Math.random() > 0.7; // 30% of content is premium
    
    // Generate 1-3 random genres
    const movieGenres = [];
    const genreCount = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < genreCount; j++) {
      const randomGenre = genres[Math.floor(Math.random() * genres.length)];
      if (!movieGenres.includes(randomGenre)) {
        movieGenres.push(randomGenre);
      }
    }
    
    // Generate random release date in the last 10 years
    const year = Math.floor(Math.random() * 10) + 2013;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    const releaseDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    
    // Random duration between 90 and 180 minutes
    const duration = Math.floor(Math.random() * 90) + 90;
    
    movies.push({
      id,
      title: titles[randomTitleIndex],
      overview,
      type: 'movie',
      genres: movieGenres,
      releaseDate,
      posterImage: MOCK_IMAGES.posters[randomPosterIndex],
      backdropImage: MOCK_IMAGES.backdrops[randomBackdropIndex],
      isPremium,
      rating: Math.floor(Math.random() * 50) / 10 + 5, // Rating between 5.0 and 10.0
      duration,
      languages: {
        audio: ["Français", "Anglais", "Espagnol"],
        subtitles: ["Français", "Anglais", "Espagnol", "Allemand"]
      }
    });
  }
  
  return movies;
};

// Generate mock series
const generateMockSeries = (count: number): ContentItem[] => {
  const series: ContentItem[] = [];
  
  const titles = [
    "Chroniques Cosmiques", "Les Sentinelles", "Empire Caché", 
    "Dimensions", "Héritiers du Temps", "Code Quantum",
    "Mémoires Fractales", "Département Mystère", "Équation Vitale", 
    "L'Agence", "Nexus", "Division Secrète",
    "Le Protocole", "Paradoxes", "Fringe", 
    "Laboratoire 7", "Beyond", "Altered States",
    "Flux Temporel", "La Matrice", "Continuum", 
    "Odyssée Spatiale", "Réalité Augmentée", "Les Immortels"
  ];
  
  const overview = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod, urna eu tincidunt consectetur, nisl nunc euismod nisi, eu tincidunt nisl nisi euismod nunc. Sed euismod, urna eu tincidunt consectetur, nisl nunc euismod nisi, eu tincidunt nisl nisi euismod nunc.";
  
  const genres = ["Action", "Aventure", "Animation", "Comédie", "Crime", "Documentaire", 
    "Drame", "Famille", "Fantastique", "Histoire", "Horreur", "Musique", 
    "Mystère", "Romance", "Science-Fiction", "Thriller", "Guerre"];
  
  for (let i = 0; i < count; i++) {
    const id = `series-${i + 1}`;
    const randomTitleIndex = Math.floor(Math.random() * titles.length);
    const randomPosterIndex = Math.floor(Math.random() * MOCK_IMAGES.posters.length);
    const randomBackdropIndex = Math.floor(Math.random() * MOCK_IMAGES.backdrops.length);
    const isPremium = Math.random() > 0.7; // 30% of content is premium
    
    // Generate 1-3 random genres
    const seriesGenres = [];
    const genreCount = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < genreCount; j++) {
      const randomGenre = genres[Math.floor(Math.random() * genres.length)];
      if (!seriesGenres.includes(randomGenre)) {
        seriesGenres.push(randomGenre);
      }
    }
    
    // Generate random release date in the last 10 years
    const year = Math.floor(Math.random() * 10) + 2013;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    const releaseDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    
    // Random number of seasons and episodes
    const seasons = Math.floor(Math.random() * 5) + 1;
    const episodesPerSeason = Math.floor(Math.random() * 10) + 8;
    const episodes = seasons * episodesPerSeason;
    
    series.push({
      id,
      title: titles[randomTitleIndex],
      overview,
      type: 'series',
      genres: seriesGenres,
      releaseDate,
      posterImage: MOCK_IMAGES.posters[randomPosterIndex],
      backdropImage: MOCK_IMAGES.backdrops[randomBackdropIndex],
      isPremium,
      rating: Math.floor(Math.random() * 50) / 10 + 5, // Rating between 5.0 and 10.0
      seasons,
      episodes,
      languages: {
        audio: ["Français", "Anglais", "Espagnol"],
        subtitles: ["Français", "Anglais", "Espagnol", "Allemand"]
      }
    });
  }
  
  return series;
};

// Generate mock content data
export const mockMovies = generateMockMovies(20);
export const mockSeries = generateMockSeries(20);
export const mockContent = [...mockMovies, ...mockSeries];

// Featured content for hero banner
export const featuredContent = mockContent.filter(item => item.isPremium)[0];

// Mock video source
export const mockVideoSource = MOCK_IMAGES.demo;

// Mock trailer sources
export const mockTrailers = {
  sources: [
    "https://player.vimeo.com/external/494071310.hd.mp4?s=346e8fb26af28322da2e5162a25870afb81374fb&profile_id=174",
    "https://player.vimeo.com/external/478117842.hd.mp4?s=6c22e88b8f6b355768424e36fba6ef97078b8939&profile_id=174",
    "https://player.vimeo.com/external/538577016.hd.mp4?s=f2ebec3c4406e2e9ea6dec3df921a62f0bb64cee&profile_id=174",
    "https://player.vimeo.com/external/434045526.hd.mp4?s=e1aba5c0a6155ce9de634df644ce683c3d548b3f&profile_id=174",
    "https://player.vimeo.com/external/371839240.hd.mp4?s=e74954123dd8bf3abc482c0535952692918a82e9&profile_id=174"
  ]
};

// Add trailers to content
mockContent.forEach((item, index) => {
  item.trailerUrl = mockTrailers.sources[index % mockTrailers.sources.length];
});

// Mock user data
export interface User {
  id: string;
  name: string;
  email: string;
  isPremium: boolean;
  myList: string[];
  ratings: {[contentId: string]: number};
  preferences: {
    language: string;
    subtitlesEnabled: boolean;
    autoplay: boolean;
    notifications: boolean;
  };
}

export const mockUser: User = {
  id: 'user-1',
  name: 'John Doe',
  email: 'john.doe@example.com',
  isPremium: false,
  myList: ['movie-2', 'series-3', 'movie-5'],
  ratings: {
    'movie-1': 4,
    'series-2': 5,
    'movie-3': 3
  },
  preferences: {
    language: 'Français',
    subtitlesEnabled: true,
    autoplay: true,
    notifications: true
  }
};

// Mock category list
export const categories = [
  "Action", "Aventure", "Animation", "Comédie", "Crime", 
  "Documentaire", "Drame", "Famille", "Fantastique", "Histoire",
  "Horreur", "Musique", "Mystère", "Romance", "Science-Fiction", 
  "Thriller", "Guerre"
];

// Mock content filter options
export interface FilterOptions {
  type: 'all' | 'movie' | 'series';
  genre: string;
  language: string;
  sortBy: 'popular' | 'newest' | 'rating';
}

// Mock function to rate content
export const rateContent = (contentId: string, rating: number): boolean => {
  if (rating < 1 || rating > 5) {
    return false;
  }
  
  mockUser.ratings[contentId] = rating;
  return true;
};

// Mock function to get average rating for content
export const getContentRating = (contentId: string): number => {
  // In a real app, this would fetch from a database
  // Here we'll generate a random but consistent rating if not set
  if (mockUser.ratings[contentId]) {
    return mockUser.ratings[contentId];
  }
  
  // Generate a pseudo-random rating based on the contentId
  const hash = contentId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (hash % 40 + 30) / 10; // Rating between 3.0 and 7.0
};

// Mock function to update user preferences
export const updateUserPreferences = (preferences: Partial<User['preferences']>): User['preferences'] => {
  mockUser.preferences = { ...mockUser.preferences, ...preferences };
  return mockUser.preferences;
};

// Mock function to get content by ID
export const getContentById = (id: string): ContentItem | undefined => {
  return mockContent.find(item => item.id === id);
};

// Mock function to get content by type
export const getContentByType = (type: 'movie' | 'series'): ContentItem[] => {
  return mockContent.filter(item => item.type === type);
};

// Mock function to get content by genre
export const getContentByGenre = (genre: string): ContentItem[] => {
  return mockContent.filter(item => item.genres.includes(genre));
};

// Mock function to get user's list
export const getUserList = (): ContentItem[] => {
  return mockContent.filter(item => mockUser.myList.includes(item.id));
};

// Mock function to search content
export const searchContent = (query: string): ContentItem[] => {
  const searchLower = query.toLowerCase();
  return mockContent.filter(
    item => item.title.toLowerCase().includes(searchLower) || 
    item.genres.some(genre => genre.toLowerCase().includes(searchLower))
  );
};

// Mock function to filter content
export const filterContent = (options: FilterOptions): ContentItem[] => {
  return mockContent.filter(item => {
    // Filter by type
    if (options.type !== 'all' && item.type !== options.type) {
      return false;
    }
    
    // Filter by genre
    if (options.genre && options.genre !== 'all' && !item.genres.includes(options.genre)) {
      return false;
    }
    
    // Filter by language (simplified for demo)
    if (options.language && options.language !== 'all' && 
        !item.languages.audio.includes(options.language)) {
      return false;
    }
    
    return true;
  }).sort((a, b) => {
    // Sort by selected option
    switch (options.sortBy) {
      case 'newest':
        return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
      case 'rating':
        return b.rating - a.rating;
      case 'popular':
      default:
        return 0.5 - Math.random(); // Random for demo purposes
    }
  });
};
