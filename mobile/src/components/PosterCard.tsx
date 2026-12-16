import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Media } from '../lib/tmdb';
import { colors, radius } from '../lib/theme';

interface Props {
  item: Media;
  width?: number;
}

/** Affiche cliquable, ouvre la fiche du film ou de la série. */
export default function PosterCard({ item, width = 128 }: Props) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={item.title}
      onPress={() => router.push(`/${item.type}/${item.id}`)}
      style={({ pressed }) => [{ width, opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={[styles.poster, { width, height: width * 1.5 }]}>
        <Image source={item.poster} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
        {item.rating > 0 && (
          <View style={styles.badge}>
            <Ionicons name="star" size={10} color={colors.gold} />
            <Text style={styles.badgeText}>{item.rating.toFixed(1)}</Text>
          </View>
        )}
      </View>
      <Text numberOfLines={1} style={styles.title}>
        {item.title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  poster: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  badgeText: { color: colors.text, fontSize: 11, fontWeight: '700' },
  title: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
});
