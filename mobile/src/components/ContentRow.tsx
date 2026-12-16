import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { Media } from '../lib/tmdb';
import { colors, spacing } from '../lib/theme';
import PosterCard from './PosterCard';

interface Props {
  title: string;
  eyebrow?: string;
  items: Media[];
}

/** Rangée horizontale d'affiches, comme sur la page d'accueil web. */
export default function ContentRow({ title, eyebrow, items }: Props) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      {eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
      <View style={styles.heading}>
        <View style={styles.bar} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <FlatList
        horizontal
        data={items}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={({ item }) => <PosterCard item={item} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ width: spacing.md }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xl },
  eyebrow: {
    color: colors.textFaint,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    paddingHorizontal: spacing.lg,
    marginBottom: 4,
  },
  heading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  bar: { width: 3, height: 20, borderRadius: 2, backgroundColor: colors.red, marginRight: spacing.sm },
  title: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  list: { paddingHorizontal: spacing.lg },
});
