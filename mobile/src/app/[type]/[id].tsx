import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState, Loading } from '../../components/States';
import { tmdb, type MediaType } from '../../lib/tmdb';
import { useAsync } from '../../lib/useAsync';
import { colors, radius, spacing } from '../../lib/theme';

export default function DetailsScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ type: string; id: string }>();
  const type: MediaType = params.type === 'tv' ? 'tv' : 'movie';
  const id = Number(params.id);

  const { data, error, loading, reload } = useAsync(() => tmdb.details(type, id), [type, id]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? 'Contenu introuvable'} onRetry={reload} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}>
      <View style={styles.backdrop}>
        <Image source={data.backdrop ?? data.poster} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient
          colors={['rgba(8,8,10,0.5)', 'rgba(8,8,10,0)', colors.black]}
          locations={[0, 0.35, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          onPress={goBack}
          accessibilityLabel="Retour"
          style={[styles.back, { top: insets.top + spacing.sm }]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.body}>
        <View style={styles.header}>
          <Image source={data.poster} style={styles.poster} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <Text style={styles.kind}>{type === 'tv' ? 'Série' : 'Film'}</Text>
            <Text style={styles.title}>{data.title}</Text>
            <View style={styles.meta}>
              <Ionicons name="star" size={13} color={colors.gold} />
              <Text style={styles.metaStrong}>{data.rating.toFixed(1)}</Text>
              <Text style={styles.metaText}>/ 10</Text>
              {data.year ? <Text style={styles.metaText}>· {data.year}</Text> : null}
              {data.runtime ? <Text style={styles.metaText}>· {data.runtime}</Text> : null}
            </View>
          </View>
        </View>

        {data.genres.length > 0 && (
          <View style={styles.genres}>
            {data.genres.map((g) => (
              <Text key={g} style={styles.genre}>
                {g}
              </Text>
            ))}
          </View>
        )}

        <Pressable style={styles.play}>
          <Ionicons name="play" size={18} color={colors.black} />
          <Text style={styles.playText}>Lecture</Text>
        </Pressable>

        {data.tagline ? <Text style={styles.tagline}>« {data.tagline} »</Text> : null}
        <Text style={styles.section}>Synopsis</Text>
        <Text style={styles.overview}>{data.overview || 'Synopsis non disponible.'}</Text>

        {data.cast.length > 0 && (
          <>
            <Text style={styles.section}>Distribution</Text>
            <FlatList
              horizontal
              data={data.cast}
              keyExtractor={(c) => String(c.id)}
              showsHorizontalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ width: spacing.md }} />}
              renderItem={({ item }) => (
                <View style={styles.castItem}>
                  <View style={styles.castPhoto}>
                    {item.photo ? (
                      <Image source={item.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
                    ) : (
                      <Ionicons name="person" size={28} color={colors.textFaint} />
                    )}
                  </View>
                  <Text numberOfLines={1} style={styles.castName}>
                    {item.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.castRole}>
                    {item.character}
                  </Text>
                </View>
              )}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black },
  backdrop: { height: 300 },
  back: {
    position: 'absolute',
    left: spacing.lg,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  body: { paddingHorizontal: spacing.lg, marginTop: -90 },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg },
  poster: {
    width: 110,
    height: 165,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  kind: { color: colors.red, fontSize: 11, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: 26, fontWeight: '900', letterSpacing: -0.8, marginTop: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm, flexWrap: 'wrap' },
  metaStrong: { color: colors.text, fontWeight: '700', fontSize: 13 },
  metaText: { color: colors.textMuted, fontSize: 13 },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  genre: {
    color: colors.textMuted,
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  play: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.lg,
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.text,
  },
  playText: { color: colors.black, fontWeight: '800', fontSize: 16 },
  tagline: { color: colors.textMuted, fontStyle: 'italic', marginTop: spacing.lg },
  section: { color: colors.text, fontSize: 18, fontWeight: '800', marginTop: spacing.xl, marginBottom: spacing.sm },
  overview: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  castItem: { width: 84 },
  castPhoto: {
    width: 84,
    height: 84,
    borderRadius: 42,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  castName: { color: colors.text, fontSize: 12, fontWeight: '600', marginTop: 6, textAlign: 'center' },
  castRole: { color: colors.textFaint, fontSize: 11, textAlign: 'center' },
});
