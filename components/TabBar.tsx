import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compass, SquarePlay, User } from 'lucide-react-native';
import { colors, fonts } from '@/constants/theme';

const TABS: Record<string, { label: string; Icon: any }> = {
  index: { label: 'Explorar', Icon: Compass },
  feed: { label: 'Feed', Icon: SquarePlay },
  profile: { label: 'Perfil', Icon: User },
};

export function TabBar({ state, navigation }: { state: any; navigation: any }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom }]}>
      <View style={styles.row}>
        {state.routes.map((route: any, index: number) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;
          const color = focused ? colors.violet : colors.textMuted;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={({ pressed }) => [styles.item, pressed && { opacity: 0.6 }]}
            >
              <tab.Icon size={22} color={color} strokeWidth={focused ? 2.4 : 1.8} />
              <Text style={[styles.label, { color, fontFamily: focused ? fonts.semi : fonts.medium }]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgDeep,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outline,
  },
  row: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
  },
  item: {
    minWidth: 64,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: { fontSize: 11, lineHeight: 14 },
});
