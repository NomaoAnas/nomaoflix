import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ContentRow from '../../components/ContentRow';
import Logo from '../../components/Logo';
import { ErrorState, Loading } from '../../components/States';
import { tmdb } from '../../lib/tmdb';
import { useAsync } from '../../lib/useAsync';
import { colors, radius, spacing } from '../../lib/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { data, error, loading, reload } = useAsync(async () => {
    const [trending, nowPlaying, popularMovies, popularSeries, topRated] = await Promise.all([
      tmdb.trending(),
      tmdb.nowPlaying(),
      tmdb.popularMovies(),
      tmdb.popularSeries(),
      tmdb.topRatedMovies(),
    ]);
    return { trending, nowPlaying, popularMovies, popularSeries, topRated };
  });

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? ''} onRetry={reload} />;

  const hero = data.trending.find((m) => m.backdrop) ?? data.trending[0];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      {hero && (
        <View style={styles.hero}>
          <Image source={hero.backdrop ?? hero.poster} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(8,8,10,0.55)', 'rgba(8,8,10,0.1)', colors.black]}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.topBar, { paddingTop: insets.top + spacing.md }]}>
            <Logo />
          </View>
          <View style={styles.heroBody}>
            <Text style={styles.heroBadge}>● À L’AFFICHE</Text>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {hero.title}
            </Text>
            <View style={styles.meta}>
              {hero.year ? <Text style={styles.metaText}>{hero.year}</Text> : null}
              <Ionicons name="star" size={12} color={colors.gold} />
              <Text style={styles.metaText}>{hero.rating.toFixed(1)}</Text>
              <Text style={styles.metaPill}>4K UHD</Text>
            </View>
            <Text style={styles.heroOverview} numberOfLines={3}>
              {hero.overview}
            </Text>
            <View style={styles.actions}>
              <Pressable style={styles.primary} onPress={() => router.push(`/${hero.type}/${hero.id}`)}>
                <Ionicons name="play" size={16} color={colors.black} />
                <Text style={styles.primaryText}>Lecture</Text>
              </Pressable>
              <Pressable style={styles.secondary} onPress={() => router.push(`/${hero.type}/${hero.id}`)}>
                <Ionicons name="information-circle-outline" size={18} color={colors.text} />
                <Text style={styles.secondaryText}>Plus d’infos</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      <ContentRow eyebrow="Cette semaine" title="Tendances" items={data.trending} />
      <ContentRow title="Au cinéma" items={data.nowPlaying} />
      <ContentRow title="Films populaires" items={data.popularMovies} />
      <ContentRow title="Séries populaires" items={data.popularSeries} />
      <ContentRow title="Les mieux notés" items={data.topRated} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black },
  hero: { height: 560, justifyContent: 'space-between' },
  topBar: { paddingHorizontal: spacing.lg },
  heroBody: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  heroBadge: {
    alignSelf: 'flex-start',
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(229,9,20,0.6)',
    backgroundColor: 'rgba(229,9,20,0.15)',
    overflow: 'hidden',
  },
  heroTitle: { color: colors.text, fontSize: 38, fontWeight: '900', letterSpacing: -1.5, marginTop: spacing.md },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  metaText: { color: colors.textMuted, fontSize: 13 },
  metaPill: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 4,
  },
  heroOverview: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.text,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  primaryText: { color: colors.black, fontWeight: '800', fontSize: 15 },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  secondaryText: { color: colors.text, fontWeight: '700', fontSize: 15 },
});
