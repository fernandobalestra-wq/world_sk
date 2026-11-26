import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BookMarked, Images, MapPin, Pencil, Play, Share2, Star } from 'lucide-react-native';
import { AppHeader } from '@/components/AppHeader';
import { SpotListCard } from '@/components/SpotListCard';
import { colors, fonts, gradient } from '@/constants/theme';
import { drops } from '@/data/posts';
import { spots } from '@/data/spots';
import { loadFavoriteSpots, loadSpots } from '@/lib/skateData';

const AVATAR =
  'https://assets.genvibe.app/figma/81252b57c23975ae2c18ae4a7bd9d222b0209d7305bfd2e37585f5b757aad83b.jpg';

export default function ProfileScreen() {
  const [tab, setTab] = useState<'drops' | 'favs'>('drops');
  const [spotList, setSpotList] = useState(spots);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  useEffect(() => {
    loadSpots().then(setSpotList);
    loadFavoriteSpots().then(setFavoriteIds);
  }, []);

  const onShare = async () => {
    try {
      await Share.share({ message: 'Matheus Santos • Curitiba, PR — no Skate Spot' });
    } catch {}
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Perfil" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.hero}>
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(160,120,255,0.2)', 'rgba(160,120,255,0)']}
            style={styles.glow}
          />
          <View style={styles.avatarWrap}>
            <LinearGradient colors={gradient.colors} start={gradient.start} end={gradient.end} style={styles.ring}>
              <View style={styles.ringInner}>
                <Image source={{ uri: AVATAR }} style={styles.avatar} />
              </View>
            </LinearGradient>
            <View style={styles.badge}>
              <MaterialCommunityIcons name="skateboarding" size={14} color={colors.bgDeep} />
            </View>
          </View>
          <Text style={styles.name}>Matheus Santos</Text>
          <View style={styles.loc}>
            <MapPin size={13} color={colors.cyan} />
            <Text style={styles.locText}>Curitiba, PR</Text>
          </View>
          <View style={styles.stance}>
            <Text style={styles.stanceText}>STANCE GOOFY • STREET</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>28</Text>
            <Text style={styles.statLabel}>DROPS</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{favoriteIds.length}</Text>
            <Text style={styles.statLabel}>PICOS SALVOS</Text>
          </View>
          <View style={styles.stat}>
            <View style={styles.rep}>
              <Text style={[styles.statNum, { color: colors.cyan }]}>4.8</Text>
              <Star size={13} color={colors.cyan} fill={colors.cyan} />
            </View>
            <Text style={styles.statLabel}>REPUTAÇÃO</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={({ pressed }) => [styles.edit, pressed && { opacity: 0.8 }]}>
            <Pencil size={14} color={colors.cyan} />
            <Text style={styles.editText}>Editar Perfil</Text>
          </Pressable>
          <Pressable
            onPress={onShare}
            accessibilityLabel="Compartilhar perfil"
            style={({ pressed }) => [styles.shareBtn, pressed && { opacity: 0.8 }]}
          >
            <Share2 size={18} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.seg}>
          <Pressable onPress={() => setTab('drops')} style={[styles.segBtn, tab === 'drops' && styles.segActive]}>
            <Images size={15} color={tab === 'drops' ? colors.violet : colors.textMuted} />
            <Text style={[styles.segText, { color: tab === 'drops' ? colors.violet : colors.textMuted }]}>
              Meus Drops
            </Text>
          </Pressable>
          <Pressable onPress={() => setTab('favs')} style={[styles.segBtn, tab === 'favs' && styles.segActive]}>
            <BookMarked size={15} color={tab === 'favs' ? colors.violet : colors.text} />
            <Text style={[styles.segText, { color: tab === 'favs' ? colors.violet : colors.text }]}>
              Spots Favoritos
            </Text>
          </Pressable>
        </View>

        {tab === 'drops' ? (
          <View style={styles.grid}>
            {drops.map((d) => (
              <View key={d.id} style={styles.cell}>
                <Image source={{ uri: d.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                {d.video && (
                  <View style={styles.vid}>
                    <Play size={11} color={colors.cyan} fill={colors.cyan} />
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.favs}>
            {spotList.filter((s) => favoriteIds.includes(s.id)).map((s) => (
              <SpotListCard key={s.id} spot={s} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hero: { alignItems: 'center', paddingTop: 16 },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 300 },
  avatarWrap: { width: 108, height: 108, marginBottom: 16 },
  ring: { width: 108, height: 108, borderRadius: 54, padding: 4 },
  ringInner: {
    flex: 1,
    borderRadius: 50,
    backgroundColor: colors.bgDeep,
    padding: 2,
  },
  avatar: { flex: 1, borderRadius: 48, backgroundColor: colors.surfaceHigh },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontFamily: fonts.headBold, fontSize: 24, lineHeight: 30, color: colors.text },
  loc: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  locText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  stance: {
    marginTop: 8,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  stanceText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.violet, letterSpacing: 0.5 },
  stats: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: colors.surfaceLow,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 8,
    flexDirection: 'row',
  },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontFamily: fonts.head, fontSize: 20, lineHeight: 26, color: colors.text },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 12,
    color: colors.textMuted,
    letterSpacing: 1,
    marginTop: 2,
  },
  rep: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actions: { flexDirection: 'row', gap: 8, marginHorizontal: 20, marginTop: 16 },
  edit: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surfaceHigh,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  editText: { fontFamily: fonts.semi, fontSize: 12, lineHeight: 16, color: colors.text },
  shareBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seg: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 4,
    borderRadius: 12,
    backgroundColor: colors.bgDeep,
    flexDirection: 'row',
  },
  segBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  segActive: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  segText: { fontFamily: fonts.semi, fontSize: 12, lineHeight: 16 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  cell: {
    width: '31.9%',
    aspectRatio: 1,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.surfaceHigh,
  },
  vid: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(10,14,26,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favs: { paddingHorizontal: 20, paddingTop: 16, gap: 12 },
});
