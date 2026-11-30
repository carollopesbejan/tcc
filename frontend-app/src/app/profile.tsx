import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BOTTOM_NAV_SPACE, BottomNavigation } from '@/components/bottom-navigation';
import { useFoodItems } from '@/hooks/use-food-items';
import { API_BASE_URL } from '@/lib/api';
import { STREAK_DAYS, USER } from '@/lib/user';

const COLORS = {
  background: '#1C2833',
  card: '#243342',
  foreground: '#E8ECEF',
  mutedFg: '#7F9AAA',
  border: 'rgba(232,236,239,0.08)',
  ok: '#82E0AA',
  expired: '#E07A5F',
};

export default function ProfileScreen() {
  const { items, error } = useFoodItems();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.subtitle}>Seu perfil e configurações</Text>

        <View style={styles.card}>
          <Text style={styles.avatar}>{USER.avatar}</Text>
          <Text style={styles.name}>{USER.name}</Text>
          <Text style={styles.email}>{USER.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{items.length}</Text>
            <Text style={styles.statLabel}>alimentos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{STREAK_DAYS}</Text>
            <Text style={styles.statLabel}>dias de ofensiva</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Servidor</Text>
          <Text style={styles.serverUrl}>{API_BASE_URL}</Text>
          <Text style={[styles.serverStatus, { color: error ? COLORS.expired : COLORS.ok }]}>
            {error ? '● Sem conexão' : '● Conectado'}
          </Text>
        </View>
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 16,
    paddingBottom: BOTTOM_NAV_SPACE,
    gap: 14,
  },
  title: {
    color: COLORS.foreground,
    fontSize: 24,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.mutedFg,
    fontSize: 13,
    marginTop: -10,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  avatar: {
    fontSize: 48,
    marginBottom: 8,
  },
  name: {
    color: COLORS.foreground,
    fontSize: 20,
    fontWeight: '900',
  },
  email: {
    color: COLORS.mutedFg,
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.foreground,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: COLORS.mutedFg,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    color: COLORS.foreground,
    fontSize: 14,
    fontWeight: '900',
  },
  serverUrl: {
    color: COLORS.mutedFg,
    fontSize: 12,
  },
  serverStatus: {
    fontSize: 12,
    fontWeight: '700',
  },
});
