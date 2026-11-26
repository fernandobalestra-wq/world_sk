import { useRef, useState } from 'react';
import { Alert, Animated, Image, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import {
  Bookmark,
  Compass,
  Ellipsis,
  Heart,
  MapPin,
  MessageSquare,
  Play,
  Share2,
  Shield,
} from 'lucide-react-native';
import { colors, fonts } from '@/constants/theme';
import type { Post } from '@/data/posts';
import { togglePostLike, toggleSpotFavorite } from '@/lib/skateData';

export function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(Boolean(post.liked));
  const [saved, setSaved] = useState(Boolean(post.spotSaved));
  const scale = useRef(new Animated.Value(1)).current;

  const onLike = async () => {
    const wasLiked = liked;
    setLiked(!wasLiked);
    try {
      Haptics.selectionAsync();
    } catch {}
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.3, useNativeDriver: true, speed: 60 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }),
    ]).start();
    try {
      await togglePostLike(post.id, wasLiked);
    } catch {
      setLiked(wasLiked);
      Alert.alert('Não foi possível curtir', 'Tente novamente quando a conexão estiver disponível.');
    }
  };

  const onSaveSpot = async () => {
    if (!post.spotId) return;
    const wasSaved = saved;
    setSaved(!wasSaved);
    try {
      await toggleSpotFavorite(post.spotId, wasSaved);
    } catch {
      setSaved(wasSaved);
      Alert.alert('Não foi possível salvar', 'Tente novamente quando a conexão estiver disponível.');
    }
  };

  const onShare = async () => {
    try {
      await Share.share({ message: `${post.author} @ ${post.spot} — veja no Skate Spot` });
    } catch {}
  };

  const SpotIcon = post.spotIcon === 'compass' ? Compass : MapPin;

  return (
    <View style={styles.card}>
      <View style={{ aspectRatio: post.ratio, backgroundColor: colors.surfaceLow, justifyContent: 'center' }}>
        <Image source={{ uri: post.media }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(10,14,26,0.75)', 'rgba(10,14,26,0)']}
          style={styles.scrimTop}
        />
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(10,14,26,0)', 'rgba(10,14,26,0.85)']}
          style={styles.scrimBottom}
        />

        <View style={styles.header}>
          <View style={styles.author}>
            <View>
              <Image source={{ uri: post.avatar }} style={styles.avatar} />
              {post.online && <View style={styles.online} />}
            </View>
            <View>
              <Text style={styles.name}>{post.author}</Text>
              <Text style={styles.time}>{post.time}</Text>
            </View>
          </View>
          {post.menu && (
            <Pressable accessibilityLabel="Mais opções" style={styles.more}>
              <Ellipsis size={16} color={colors.text} />
            </Pressable>
          )}
          {post.badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{post.badge}</Text>
            </View>
          )}
        </View>

        {post.video && (
          <View style={styles.playWrap} pointerEvents="none">
            <View style={styles.play}>
              <Play size={20} color={colors.cyan} fill="transparent" />
            </View>
          </View>
        )}

        <View style={styles.spotRow}>
          <View style={styles.spotBadge}>
            <SpotIcon size={13} color={colors.cyan} />
            <Text style={styles.spotText} numberOfLines={1}>
              @ {post.spot}
            </Text>
          </View>
          {post.trick && (
            <View style={styles.trick}>
              <Text style={styles.trickText}>{post.trick}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.details}>
        {(post.tags || post.warning) && (
          <View style={styles.tagRow}>
            <View style={styles.tags}>
              {post.tags?.map((t) => (
                <View key={t} style={styles.tag}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
            {post.warning && (
              <View style={styles.warning}>
                <Shield size={11} color={colors.cyan} />
                <Text style={styles.warningText}>{post.warning}</Text>
              </View>
            )}
          </View>
        )}
        <Text style={styles.body}>{post.text}</Text>
        <View style={styles.footer}>
          <View style={styles.actions}>
            <Pressable onPress={onLike} accessibilityLabel="Curtir" style={styles.action}>
              <Animated.View style={{ transform: [{ scale }] }}>
                <Heart
                  size={18}
                  color={liked ? colors.cyan : colors.textMuted}
                  fill={liked ? colors.cyan : 'transparent'}
                />
              </Animated.View>
              <Text style={[styles.count, liked && { color: colors.cyan }]}>{post.likes + (liked ? 1 : 0)}</Text>
            </Pressable>
            <Pressable accessibilityLabel="Comentários" style={styles.action}>
              <MessageSquare size={18} color={colors.textMuted} />
              <Text style={styles.count}>{post.comments}</Text>
            </Pressable>
            <Pressable onPress={onShare} accessibilityLabel="Compartilhar" hitSlop={8}>
              <Share2 size={16} color={colors.textMuted} />
            </Pressable>
          </View>
          <Pressable onPress={onSaveSpot} accessibilityLabel="Salvar spot" hitSlop={8}>
            <Bookmark
              size={20}
              color={saved ? colors.violet : colors.textMuted}
              fill={saved ? colors.violet : 'transparent'}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  scrimTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 110 },
  scrimBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 150 },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  author: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceHigh },
  online: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.cyan,
  },
  name: { fontFamily: fonts.semi, fontSize: 14, lineHeight: 18, color: colors.text },
  time: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 12, color: colors.textMuted },
  more: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(10,14,26,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: 'rgba(76,215,246,0.15)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  badgeText: { fontFamily: fonts.semi, fontSize: 10, lineHeight: 12, color: colors.cyan },
  playWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  play: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(10,14,26,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  spotRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  spotBadge: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10,14,26,0.85)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  spotText: { flexShrink: 1, fontFamily: fonts.semi, fontSize: 12, lineHeight: 16, color: colors.cyan },
  trick: {
    backgroundColor: 'rgba(160,120,255,0.28)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  trickText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.violet },
  details: { padding: 16, gap: 8 },
  tagRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, flexShrink: 1 },
  tag: { backgroundColor: colors.surfaceHigh, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.textMuted },
  warning: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  warningText: { fontFamily: fonts.semi, fontSize: 10, lineHeight: 12, color: colors.cyan },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.text },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 4,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontFamily: fonts.semi, fontSize: 12, lineHeight: 16, color: colors.textMuted },
});
