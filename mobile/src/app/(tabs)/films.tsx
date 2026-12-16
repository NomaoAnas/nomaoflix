import Catalog from '../../components/Catalog';
import { tmdb } from '../../lib/tmdb';

const TABS = [
  { key: 'popular', label: 'Populaires', load: () => tmdb.popularMovies() },
  { key: 'now', label: 'Au cinéma', load: () => tmdb.nowPlaying() },
  { key: 'top', label: 'Mieux notés', load: () => tmdb.topRatedMovies() },
];

export default function FilmsScreen() {
  return (
    <Catalog
      eyebrow="Catalogue"
      title="Films"
      subtitle="Blockbusters, pépites indépendantes et grands classiques."
      tabs={TABS}
    />
  );
}
