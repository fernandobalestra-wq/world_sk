import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { AVATAR_URL, colors, fonts } from '@/constants/theme';

export function AppHeader({ title }: { title: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.left}>
          <View style={styles.logoSlot} />
          <Text style={styles.title}>{title}</Text>
        </View>
        <View style={styles.right}>
          <Pressable
            accessibilityLabel="Notificações"
            style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.6 }]}
          >
            <Bell size={20} color={colors.textMuted} />
          </Pressable>
          <Pressable
            accessibilityLabel="Abrir perfil"
            onPress={() => router.navigate('/profile')}
            style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.6 }]}
          >
            <Image source={{ uri: AVATAR_URL }} style={styles.avatar} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgDeep,
    zIndex: 10,
  },
  row: {
    height: 64,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoSlot: { width: 134, height: 32 },
  title: {
    fontFamily: fonts.head,
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
    textTransform: 'uppercase',
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(223,226,243,0.2)',
  },
});
