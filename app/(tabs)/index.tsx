import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Layers,
  List,
  LocateFixed,
  Map as MapIcon,
  Navigation,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react-native';
import { AppHeader } from '@/components/AppHeader';
import { SpotListCard } from '@/components/SpotListCard';
import { MAP_URL, colors, fonts, gradient } from '@/constants/theme';
import { ACTIVE_COUNT, CATEGORIES, spots as fallbackSpots, type Spot } from '@/data/spots';
import { loadSpots } from '@/lib/skateData';

const MAP_TOP = 80;
const MAP_H = 520;

function norm(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export default function ExplorarScreen() {
  const [spots, setSpots] = useState(fallbackSpots);
  useEffect(() => { loadSpots().then(setSpots); }, []);
  const [category, setCategory] = useState('Todas');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(spots[0].id);
  const [mode, setMode] = useState<'map' | 'list'>('map');
  const [satellite, setSatellite] = useState(false);

  const filtered = useMemo(() => {
    const q = norm(query.trim());
    return spots.filter((s) => {
      const okCat = category === 'Todas' || s.categories.includes(category);
      const okQ = !q || norm(`${s.name} ${s.address} ${s.area} ${s.kind}`).includes(q);
      return okCat && okQ;
    });
  }, [category, query]);

  const selected: Spot | undefined = filtered.find((s) => s.id === selectedId) ?? filtered[0];
  const trending = filtered.filter((s) => s.trending);

  const openRoute = (s: Spot) =>
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} ${s.address}`)}`,
    );

  const searchAndChips = (
    <View>
      <View style={styles.search}>
        <Search size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar pistas ou cidades..."
          placeholderTextColor={colors.textDim}
          style={styles.searchInput}
          returnKeyType="search"
        />
        <SlidersHorizontal size={18} color={colors.text} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={{ flexGrow: 0 }}
      >
        {CATEGORIES.map((c) => {
          const active = c === category;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, active && styles.chipActive]}
            >
              {active && <View style={styles.chipDot} />}
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const toggle = (
    <Pressable
      onPress={() => setMode(mode === 'map' ? 'list' : 'map')}
      style={({ pressed }) => [styles.toggle, pressed && { opacity: 0.7 }]}
    >
      {mode === 'map' ? (
        <List size={13} color={colors.text} />
      ) : (
        <MapIcon size={13} color={colors.text} />
      )}
      <Text style={styles.toggleText}>
        {mode === 'map' ? 'Alternar para Lista' : 'Alternar para Mapa'}
      </Text>
    </Pressable>
  );

  const activeCount = ACTIVE_COUNT[category] ?? filtered.length;

  return (
    <View style={styles.screen}>
      <AppHeader title="Explorar" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {mode === 'map' ? (
          <View style={{ height: MAP_TOP + MAP_H }}>
            <View style={styles.map}>
              <Image
                source={{ uri: MAP_URL }}
                style={[StyleSheet.absoluteFill, satellite && { opacity: 0.55 }]}
                resizeMode="cover"
              />
              <LinearGradient
                pointerEvents="none"
                colors={['rgba(15,19,31,1)', 'rgba(15,19,31,0)']}
                style={styles.scrimTop}
              />
              <LinearGradient
                pointerEvents="none"
                colors={['rgba(15,19,31,0)', 'rgba(15,19,31,0.85)']}
                style={styles.scrimBottom}
              />

              <View style={styles.controls}>
                <Pressable
                  accessibilityLabel="Minha localização"
                  onPress={() => selected && setSelectedId(spots[0].id)}
                  style={({ pressed }) => [styles.ctrl, pressed && { opacity: 0.7 }]}
                >
                  <LocateFixed size={18} color={colors.cyan} />
                </Pressable>
                <Pressable
                  accessibilityLabel="Camadas"
                  onPress={() => setSatellite((v) => !v)}
                  style={({ pressed }) => [styles.ctrl, pressed && { opacity: 0.7 }]}
                >
                  <Layers size={16} color={satellite ? colors.cyan : colors.text} />
                </Pressable>
              </View>

              {filtered.map((s) => {
                const active = s.id === selected?.id;
                return (
                  <Pressable
                    key={s.id}
                    accessibilityLabel={s.name}
                    onPress={() => setSelectedId(s.id)}
                    style={[
                      styles.pinWrap,
                      { left: `${s.pin.x}%`, top: s.pin.y - (active ? 11 : 16), zIndex: active ? 3 : 2 },
                    ]}
                  >
                    {active ? (
                      <>
                        <View pointerEvents="none" style={styles.halo} />
                        <LinearGradient
                          colors={gradient.colors}
                          start={gradient.start}
                          end={gradient.end}
                          style={styles.pinActive}
                        >
                          <MaterialCommunityIcons name="skateboarding" size={14} color={colors.bgDeep} />
                          <Text style={styles.pinText}>{s.name}</Text>
                        </LinearGradient>
                      </>
                    ) : (
                      <View style={styles.pin}>
                        <MaterialCommunityIcons name="skateboarding" size={16} color={colors.cyan} />
                      </View>
                    )}
                  </Pressable>
                );
              })}

              <View style={styles.stack}>
                {selected ? (
                  <View style={styles.focusCard}>
                    <View style={styles.focusRow}>
                      <View style={styles.thumb}>
                        <Image source={{ uri: selected.image }} style={StyleSheet.absoluteFill} />
                        <View style={styles.thumbLabel}>
                          <Text style={styles.thumbLabelText}>
                            {selected.kind.replace(' & ', ' &\n')}
                          </Text>
                        </View>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.titleRow}>
                          <Text style={styles.focusTitle} numberOfLines={1}>
                            {selected.name}
                          </Text>
                          <View style={styles.ratingPill}>
                            <Star size={11} color={colors.cyan} fill={colors.cyan} />
                            <Text style={styles.ratingText}>{selected.rating}</Text>
                          </View>
                        </View>
                        <Text style={styles.address} numberOfLines={2}>
                          {selected.address}
                        </Text>
                        <View style={styles.pills}>
                          <View style={[styles.pill, { backgroundColor: 'rgba(76,215,246,0.15)' }]}>
                            <Navigation size={9} color={colors.cyan} />
                            <Text style={[styles.pillText, { color: colors.cyan }]}>{selected.distance}</Text>
                          </View>
                          <View style={[styles.pill, { backgroundColor: colors.surfaceHighest }]}>
                            <Text style={[styles.pillText, { color: colors.textMuted }]}>{selected.surface}</Text>
                          </View>
                          <View style={[styles.pill, { backgroundColor: colors.surfaceHigh }]}>
                            <Text style={[styles.pillText, { color: colors.textDim }]}>{selected.extra}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    <Pressable onPress={() => openRoute(selected)} style={({ pressed }) => pressed && { opacity: 0.85 }}>
                      <LinearGradient
                        colors={gradient.colors}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={styles.cta}
                      >
                        <Navigation size={15} color={colors.bgDeep} />
                        <Text style={styles.ctaText}>Ver Pista & Rotas</Text>
                      </LinearGradient>
                    </Pressable>
                  </View>
                ) : (
                  <View style={[styles.focusCard, { alignItems: 'center', paddingVertical: 28 }]}>
                    <Text style={styles.focusTitle}>Nenhuma pista encontrada</Text>
                    <Text style={[styles.address, { marginTop: 4 }]}>Tente outra busca ou filtro.</Text>
                  </View>
                )}
                <View style={styles.switchRow}>
                  <Text style={styles.count}>{activeCount} pistas ativas nesta área</Text>
                  {toggle}
                </View>
              </View>
            </View>
            <View style={styles.topAbs}>{searchAndChips}</View>
          </View>
        ) : (
          <View>
            {searchAndChips}
            <View style={styles.listHead}>
              <Text style={styles.count}>{activeCount} pistas ativas nesta área</Text>
              {toggle}
            </View>
            <View style={{ paddingHorizontal: 20, gap: 12 }}>
              {filtered.length === 0 && (
                <Text style={[styles.address, { textAlign: 'center', marginTop: 24 }]}>
                  Nenhuma pista encontrada.
                </Text>
              )}
              {filtered.map((s) => (
                <SpotListCard
                  key={s.id}
                  spot={s}
                  onPress={() => {
                    setSelectedId(s.id);
                    setMode('map');
                  }}
                />
              ))}
            </View>
          </View>
        )}

        {mode === 'map' && (
          <View style={styles.trending}>
            <View style={styles.trendHead}>
              <View style={styles.trendTitle}>
                <View style={styles.trendDot} />
                <Text style={styles.h2}>Pistas em Alta</Text>
              </View>
              <Pressable onPress={() => setMode('list')} hitSlop={10}>
                <Text style={styles.seeAll}>Ver todas</Text>
              </Pressable>
            </View>
            {trending.length === 0 ? (
              <Text style={styles.address}>Nenhuma pista em alta para este filtro.</Text>
            ) : (
              <View style={styles.reel}>
                {trending.slice(0, 2).map((s) => (
                  <Pressable
                    key={s.id}
                    onPress={() => setSelectedId(s.id)}
                    style={({ pressed }) => [styles.mini, pressed && { opacity: 0.85 }]}
                  >
                    <View style={styles.miniImgWrap}>
                      <Image source={{ uri: s.image }} style={StyleSheet.absoluteFill} />
                      <View style={styles.distBadge}>
                        <Text style={styles.distText}>{s.distance}</Text>
                      </View>
                    </View>
                    <Text style={styles.miniName} numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text style={styles.miniSub} numberOfLines={1}>
                      {s.area} • {s.kind}
                    </Text>
                    <View style={styles.miniRating}>
                      <Star size={11} color={colors.cyan} fill={colors.cyan} />
                      <Text style={styles.miniRatingText}>
                        {s.rating} ({s.reviews})
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topAbs: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 5 },
  search: {
    marginTop: 8,
    marginHorizontal: 20,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    // @ts-ignore web only
    outlineStyle: 'none',
  },
  chips: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4, gap: 8 },
  chip: {
    height: 32,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipActive: { backgroundColor: 'rgba(160,120,255,0.22)', borderColor: 'rgba(208,188,255,0.35)' },
  chipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.cyan },
  chipText: { fontFamily: fonts.semi, fontSize: 13, color: colors.text },
  chipTextActive: { fontFamily: fonts.bold },
  map: {
    position: 'absolute',
    top: MAP_TOP,
    left: 0,
    right: 0,
    height: MAP_H,
    backgroundColor: colors.bgDeep,
    overflow: 'hidden',
  },
  scrimTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 110 },
  scrimBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 140 },
  controls: { position: 'absolute', right: 24, top: 40, gap: 4, zIndex: 4 },
  ctrl: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(38,42,55,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinWrap: { position: 'absolute', width: 160, marginLeft: -80, alignItems: 'center' },
  pin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(38,42,55,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    top: -13,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(160,120,255,0.3)',
  },
  pinActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pinText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.bgDeep },
  stack: { position: 'absolute', left: 20, right: 20, bottom: 20, gap: 8 },
  focusCard: {
    backgroundColor: 'rgba(27,31,44,0.96)',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  focusRow: { flexDirection: 'row', gap: 16 },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: colors.surfaceHigh,
    overflow: 'hidden',
  },
  thumbLabel: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(10,14,26,0.8)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  thumbLabelText: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 12, color: colors.cyan },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  focusTitle: { flexShrink: 1, fontFamily: fonts.head, fontSize: 18, lineHeight: 24, color: colors.text },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ratingText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.text },
  address: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.textMuted, marginTop: 2 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  pillText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14 },
  cta: {
    height: 44,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ctaText: { fontFamily: fonts.semi, fontSize: 14, lineHeight: 18, color: colors.bgDeep },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  count: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 12, color: colors.textDim },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(27,31,44,0.9)',
  },
  toggleText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.text },
  listHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  trending: { paddingHorizontal: 20, paddingTop: 24, gap: 16 },
  trendHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  trendTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  trendDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.cyan },
  h2: { fontFamily: fonts.head, fontSize: 18, lineHeight: 24, color: colors.text },
  seeAll: { fontFamily: fonts.semi, fontSize: 12, lineHeight: 16, color: colors.cyan },
  reel: { flexDirection: 'row', gap: 16 },
  mini: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 8,
    gap: 2,
  },
  miniImgWrap: {
    height: 96,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLow,
    justifyContent: 'flex-end',
    marginBottom: 6,
  },
  distBadge: {
    alignSelf: 'flex-start',
    margin: 8,
    backgroundColor: 'rgba(10,14,26,0.8)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  distText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.cyan },
  miniName: { fontFamily: fonts.semi, fontSize: 14, lineHeight: 18, color: colors.text },
  miniSub: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 12, color: colors.textMuted },
  miniRating: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 4 },
  miniRatingText: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 12, color: colors.text },
});
