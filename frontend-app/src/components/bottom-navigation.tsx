import { Ionicons } from '@expo/vector-icons';
import { Href, Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const COLORS = {
  foreground: '#E8ECEF',
  white40: 'rgba(255,255,255,0.40)',
  primary: '#3A7D5E',
  primaryFg: '#F7F9F9',
  border: 'rgba(232,236,239,0.08)',
  navBg: 'rgba(13,31,20,0.92)',
};

type TabIcon = keyof typeof Ionicons.glyphMap;

const TABS: { href: Href; path: string; icon: TabIcon; label: string }[] = [
  { href: '/', path: '/', icon: 'home', label: 'Início' },
  { href: '/streak', path: '/streak', icon: 'flash', label: 'Ofensiva' },
  { href: '/pantry', path: '/pantry', icon: 'restaurant', label: 'Alimentos' },
  { href: '/profile', path: '/profile', icon: 'person', label: 'Perfil' },
];

/** Altura reservada no fim das telas para o menu não cobrir o conteúdo. */
export const BOTTOM_NAV_SPACE = 110;

/**
 * Menu inferior compartilhado por todas as telas principais.
 * As abas usam `replace` para não empilhar telas infinitamente
 * (com `push`, cada toque criava uma nova tela por cima da anterior).
 */
export function BottomNavigation() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const [left, right] = [TABS.slice(0, 2), TABS.slice(2)];

  const renderTab = (tab: (typeof TABS)[number]) => {
    const isActive = pathname === tab.path;
    return (
      <Link key={tab.path} href={tab.href} replace asChild>
        <Pressable style={styles.navItem} hitSlop={6} disabled={isActive}>
          <Ionicons
            name={tab.icon}
            size={19}
            color={isActive ? COLORS.foreground : COLORS.white40}
          />
          <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
            {tab.label}
          </Text>
        </Pressable>
      </Link>
    );
  };

  return (
    <View
      style={[styles.navWrapper, { bottom: Math.max(insets.bottom, 10) }]}
      pointerEvents="box-none">
      <View style={styles.navBackground}>
        {left.map(renderTab)}

        <Link href="/add" asChild>
          <Pressable style={styles.fabButton} accessibilityLabel="Adicionar alimento">
            <Ionicons name="add" size={30} color={COLORS.primaryFg} />
          </Pressable>
        </Link>

        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  navBackground: {
    width: '93%',
    minHeight: 72,
    borderRadius: 24,
    backgroundColor: COLORS.navBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
    minWidth: 54,
  },
  navLabel: {
    color: COLORS.white40,
    fontSize: 10,
    fontWeight: '700',
  },
  navLabelActive: {
    color: COLORS.foreground,
  },
  fabButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: 'rgba(247,249,249,0.30)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    shadowColor: '#000000',
    shadowOpacity: 0.32,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
});
