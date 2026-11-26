import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Navigation, Star } from 'lucide-react-native';
import { colors, fonts } from '@/constants/theme';
import type { Spot } from '@/data/spots';

export function SpotListCard({ spot, onPress }: { spot: Spot; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <Image source={{ uri: spot.image }} style={styles.img} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={styles.name} numberOfLines={1}>
            {spot.name}
          </Text>
          <View style={styles.rating}>
            <Star size={11} color={colors.cyan} fill={colors.cyan} />
            <Text style={styles.ratingText}>{spot.rating}</Text>
          </View>
        </View>
        <Text style={styles.sub} numberOfLines={1}>
          {spot.area} • {spot.kind}
        </Text>
        <View style={styles.pills}>
          <View style={[styles.pill, { backgroundColor: 'rgba(76,215,246,0.15)' }]}>
            <Navigation size={9} color={colors.cyan} />
            <Text style={[styles.pillText, { color: colors.cyan }]}>{spot.distance}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: colors.surfaceHighest }]}>
            <Text style={[styles.pillText, { color: colors.textMuted }]}>{spot.surface}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 8,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  img: { width: 88, height: 88, borderRadius: 8, backgroundColor: colors.surfaceHigh },
  body: { flex: 1, justifyContent: 'center', gap: 4 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontFamily: fonts.head, fontSize: 16, lineHeight: 22, color: colors.text },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceHigh,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  ratingText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.text },
  sub: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, color: colors.textMuted },
  pills: { flexDirection: 'row', gap: 6, marginTop: 4 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  pillText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14 },
});
