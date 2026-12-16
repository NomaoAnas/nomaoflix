import Catalog from '../../components/Catalog';
import { tmdb } from '../../lib/tmdb';

const TABS = [
  { key: 'popular', label: 'Populaires', load: () => tmdb.popularSeries() },
  { key: 'top', label: 'Mieux notées', load: () => tmdb.topRatedSeries() },
];

export default function SeriesScreen() {
  return (
    <Catalog
      eyebrow="Catalogue"
      title="Séries"
      subtitle="Les séries du moment, à suivre épisode après épisode."
      tabs={TABS}
    />
  );
}
