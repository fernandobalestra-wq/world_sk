import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Plus } from 'lucide-react-native';
import { AppHeader } from '@/components/AppHeader';
import { PostCard } from '@/components/PostCard';
import { colors, fonts, gradient } from '@/constants/theme';
import { posts as fallbackPosts } from '@/data/posts';
import { loadPosts } from '@/lib/skateData';

const TABS = ['Para Você', 'Seguindo'] as const;

export default function FeedScreen() {
  const [posts, setPosts] = useState(fallbackPosts);
  useEffect(() => { loadPosts().then(setPosts); }, []);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Para Você');
  const visible = tab === 'Para Você' ? posts : posts.filter((p) => p.following);

  return (
    <View style={styles.screen}>
      <AppHeader title="Feed" />
      <View style={styles.tabs}>
        <View style={styles.tabRow}>
          {TABS.map((t) => {
            const active = t === tab;
            return (
              <Pressable key={t} onPress={() => setTab(t)} style={styles.tab}>
                <Text style={[styles.tabText, { color: active ? colors.text : colors.textMuted }]}>{t}</Text>
                {active && (
                  <LinearGradient
                    colors={gradient.colors}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.underline}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
        <View style={styles.live}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>AO VIVO SP</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.flow}>
        {visible.length === 0 ? (
          <Text style={styles.empty}>Siga skatistas para ver os drops deles aqui.</Text>
        ) : (
          visible.map((p) => <PostCard key={p.id} post={p} />)
        )}
      </ScrollView>

      <Pressable
        accessibilityLabel="Novo drop"
        onPress={() => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          } catch {}
        }}
        style={({ pressed }) => [styles.fabWrap, pressed && { transform: [{ scale: 0.96 }] }]}
      >
        <LinearGradient colors={gradient.colors} start={gradient.start} end={gradient.end} style={styles.fab}>
          <Plus size={20} color={colors.onPrimary} strokeWidth={2.6} />
          <Text style={styles.fabText}>DROP</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  tabs: {
    height: 48,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(10,14,26,0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabRow: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  tab: { alignItems: 'center', paddingVertical: 4, minWidth: 64 },
  tabText: { fontFamily: fonts.head, fontSize: 18, lineHeight: 24 },
  underline: { position: 'absolute', bottom: -4, width: 24, height: 4, borderRadius: 999 },
  live: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.cyan },
  liveText: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 12, color: colors.cyan, letterSpacing: 1 },
  flow: { padding: 20, paddingTop: 16, paddingBottom: 120, gap: 32 },
  empty: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 48,
  },
  fabWrap: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    borderRadius: 999,
    shadowColor: colors.violetStrong,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  fab: {
    height: 56,
    paddingHorizontal: 24,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fabText: { fontFamily: fonts.bold, fontSize: 14, color: colors.onPrimary, letterSpacing: 1 },
});
