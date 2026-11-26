import { posts as fallbackPosts, type Post } from '@/data/posts';
import { spots as fallbackSpots, type Spot } from '@/data/spots';
import { ensureAnonymousSession, isSupabaseConfigured, supabase } from '@/lib/supabase';

type SpotRow = {
  id: string; name: string; kind: string; area: string; address: string;
  rating: number; reviews: number; distance: string; surface: string; extra: string;
  image_url: string | null; categories: string[]; map_x: number; map_y: number; trending: boolean;
};

type PostRow = {
  id: string; author_name: string; author_avatar_url: string | null; is_online: boolean;
  posted_at: string; media_url: string; aspect_ratio: number; is_video: boolean;
  spot_id: string | null; spot_label: string; spot_icon: 'pin' | 'compass'; trick: string | null; badge: string | null;
  tags: string[]; warning: string | null; body: string; following: boolean;
  likes_count: number; comments_count: number;
};

export async function loadSpots(): Promise<Spot[]> {
  if (!isSupabaseConfigured) return fallbackSpots;
  try {
    const { data, error } = await supabase.from('skate_spots').select('*').order('name');
    if (error) throw error;
    if (!data?.length) return fallbackSpots;
    return (data as SpotRow[]).map((row) => ({
      id: row.id, name: row.name, kind: row.kind, area: row.area, address: row.address,
      rating: Number(row.rating), reviews: row.reviews, distance: row.distance, surface: row.surface,
      extra: row.extra, image: row.image_url || '', categories: row.categories,
      pin: { x: Number(row.map_x), y: row.map_y }, trending: row.trending,
    }));
  } catch {
    return fallbackSpots;
  }
}

export async function loadPosts(): Promise<Post[]> {
  if (!isSupabaseConfigured) return fallbackPosts;
  try {
    const user = await ensureAnonymousSession().catch(() => null);
    const { data, error } = await supabase.from('posts').select('*').order('posted_at', { ascending: false });
    if (error) throw error;
    if (!data?.length) return fallbackPosts;
    const rows = data as PostRow[];
    const postIds = rows.map((row) => row.id);
    let likedRows: { post_id: string }[] = [];
    let savedRows: { spot_id: string }[] = [];
    if (user) {
      const [likesResult, favoritesResult] = await Promise.all([
        supabase.from('post_likes').select('post_id').eq('user_id', user.id),
        supabase.from('spot_favorites').select('spot_id').eq('user_id', user.id),
      ]);
      likedRows = likesResult.data ?? [];
      savedRows = favoritesResult.data ?? [];
    }
    const liked = new Set((likedRows ?? []).map((row) => row.post_id));
    const savedSpots = new Set((savedRows ?? []).map((row) => row.spot_id));
    const counts = user ? await Promise.all(postIds.map(async (postId) => {
      const [{ count: likes }, { count: comments }] = await Promise.all([
        supabase.from('post_likes').select('*', { count: 'exact', head: true }).eq('post_id', postId),
        supabase.from('post_comments').select('*', { count: 'exact', head: true }).eq('post_id', postId),
      ]);
      return [postId, likes, comments] as const;
    })) : [];
    const countById = new Map(counts.map(([id, likes, comments]) => [id, { likes, comments }]));
    return rows.map((row) => {
      const count = countById.get(row.id);
      return {
        id: row.id, author: row.author_name, avatar: row.author_avatar_url || '', online: row.is_online,
        time: formatPostTime(row.posted_at), media: row.media_url, ratio: Number(row.aspect_ratio),
        video: row.is_video, spot: row.spot_label, spotId: row.spot_id || undefined,
        spotIcon: row.spot_icon, trick: row.trick || undefined,
        badge: row.badge || undefined, tags: row.tags, warning: row.warning || undefined,
        text: row.body, likes: row.likes_count + (count?.likes ?? 0),
        comments: row.comments_count + (count?.comments ?? 0),
        following: row.following, liked: liked.has(row.id),
        spotSaved: row.spot_id ? savedSpots.has(row.spot_id) : false,
      } as Post;
    });
  } catch {
    return fallbackPosts;
  }
}

export async function loadFavoriteSpots(): Promise<string[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const user = await ensureAnonymousSession();
    if (!user) return [];
    const { data, error } = await supabase.from('spot_favorites').select('spot_id').eq('user_id', user.id);
    if (error) throw error;
    return (data ?? []).map((row) => row.spot_id);
  } catch {
    return [];
  }
}

export async function togglePostLike(postId: string, liked: boolean) {
  const user = await ensureAnonymousSession();
  if (!user) return;
  if (liked) {
    const { error } = await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id });
    if (error) throw error;
  }
}

export async function toggleSpotFavorite(spotId: string, saved: boolean) {
  const user = await ensureAnonymousSession();
  if (!user) return;
  if (saved) {
    const { error } = await supabase.from('spot_favorites').delete().eq('spot_id', spotId).eq('user_id', user.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('spot_favorites').insert({ spot_id: spotId, user_id: user.id });
    if (error) throw error;
  }
}

function formatPostTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours}h`;
  return `há ${Math.floor(hours / 24)}d`;
}
