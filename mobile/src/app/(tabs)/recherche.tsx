import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PosterCard from '../../components/PosterCard';
import { Loading } from '../../components/States';
import { tmdb, type Media } from '../../lib/tmdb';
import { colors, radius, spacing } from '../../lib/theme';

const COLUMNS = 3;

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  // Résultat associé au terme qui l'a produit, pour ignorer les réponses périmées
  const [found, setFound] = useState<{ term: string; items: Media[]; error: string | null } | null>(null);

  const term = query.trim();
  const active = term.length >= 2;

  // Recherche avec un léger délai pour ne pas interroger TMDB à chaque frappe
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      tmdb.search(term).then(
        (items) => !cancelled && setFound({ term, items, error: null }),
        (e: unknown) =>
          !cancelled && setFound({ term, items: [], error: e instanceof Error ? e.message : String(e) })
      );
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term, active]);

  const upToDate = active && found?.term === term;
  const loading = active && !upToDate;
  const results = upToDate ? found.items : [];
  const error = upToDate ? found.error : null;

  const cardWidth = (width - spacing.lg * 2 - spacing.md * (COLUMNS - 1)) / COLUMNS;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.lg }]}>
      <Text style={styles.title}>Recherche</Text>
      <View style={styles.inputWrap}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Film, série…"
          placeholderTextColor={colors.textFaint}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {loading ? (
        <Loading />
      ) : (
        <FlatList
          data={results}
          numColumns={COLUMNS}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          renderItem={({ item }) => <PosterCard item={item} width={cardWidth} />}
          columnWrapperStyle={{ gap: spacing.md }}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
          keyboardDismissMode="on-drag"
          ListEmptyComponent={
            <Text style={styles.hint}>
              {error
                ? error
                : !active
                  ? 'Tapez au moins 2 caractères pour lancer la recherche.'
                  : `Aucun résultat pour « ${term} ».`}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black, paddingHorizontal: spacing.lg },
  title: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    height: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    height: '100%',
    // Le conteneur arrondi sert déjà d'indicateur : pas de contour navigateur sur le web
    // (outlineStyle 'none' est propre à react-native-web, d'où le cast)
    ...Platform.select({ web: { outlineStyle: 'none' } as object }),
  },
  hint: { color: colors.textFaint, textAlign: 'center', marginTop: spacing.xl },
});
