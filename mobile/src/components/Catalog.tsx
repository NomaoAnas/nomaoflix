import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Media } from '../lib/tmdb';
import { useAsync } from '../lib/useAsync';
import { colors, radius, spacing } from '../lib/theme';
import PosterCard from './PosterCard';
import { ErrorState, Loading } from './States';

export interface CatalogTab {
  key: string;
  label: string;
  load: () => Promise<Media[]>;
}

interface Props {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabs: CatalogTab[];
}

const COLUMNS = 3;

/** Grille d'affiches filtrable par onglets, partagée par Films et Séries. */
export default function Catalog({ eyebrow, title, subtitle, tabs }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [active, setActive] = useState(tabs[0]);
  const { data, error, loading, reload } = useAsync(active.load, [active.key]);

  const cardWidth = (width - spacing.lg * 2 - spacing.md * (COLUMNS - 1)) / COLUMNS;

  const header = (
    <View style={{ paddingTop: insets.top + spacing.lg }}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={styles.tabs}>
        {tabs.map((tab) => {
          const selected = tab.key === active.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActive(tab)}
              style={[styles.tab, selected && styles.tabActive]}
              accessibilityState={{ selected }}
            >
              <Text style={[styles.tabText, selected && styles.tabTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={loading || error ? [] : data ?? []}
      numColumns={COLUMNS}
      key={COLUMNS}
      keyExtractor={(item) => `${item.type}-${item.id}`}
      renderItem={({ item }) => <PosterCard item={item} width={cardWidth} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        loading ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : undefined
      }
      columnWrapperStyle={{ gap: spacing.md }}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  eyebrow: { color: colors.textFaint, fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: 40, fontWeight: '900', letterSpacing: -1.5, marginTop: 4 },
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: spacing.sm },
  tabs: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    gap: 4,
    padding: 4,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
  tabActive: { backgroundColor: colors.text },
  tabText: { color: 'rgba(255,255,255,0.55)', fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: colors.black },
});
