import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { Leaf, CheckCircle2, AlertTriangle, PackageOpen, Trash2 } from 'lucide-react-native';

import { BOTTOM_NAV_SPACE, BottomNavigation } from '@/components/bottom-navigation';
import { ErrorBanner } from '@/components/error-banner';
import { useFoodItems } from '@/hooks/use-food-items';
import { FoodItem, deleteItem } from '@/lib/api';
import { getDaysUntilExpiry } from '@/lib/expiry';

const COLORS = {
  background: '#1C2833',
  card: '#243342',
  foreground: '#E8ECEF',
  mutedFg: '#7F9AAA',
  white20: 'rgba(255,255,255,0.20)',
  border: 'rgba(232,236,239,0.08)',
};

// --- TIPOS ---
type FilterType = 'all' | 'ok' | 'warning' | 'urgent' | 'expired';
type StatusType = 'ok' | 'warning' | 'urgent' | 'expired';

// --- HELPERS ---
const getStatus = (days: number): StatusType => {
  if (days < 0) return 'expired';
  if (days <= 3) return 'urgent';
  if (days <= 7) return 'warning';
  return 'ok';
};

const getStatusConfig = (days: number) => {
  if (days < 0) return { label: 'Vencido', color: '#E07A5F', bg: 'rgba(224,122,95,0.10)', border: 'rgba(224,122,95,0.25)' };
  if (days === 0) return { label: 'Hoje!', color: '#E67E22', bg: 'rgba(230,126,34,0.10)', border: 'rgba(230,126,34,0.25)' };
  if (days <= 3) return { label: `${days}d`, color: '#E67E22', bg: 'rgba(230,126,34,0.10)', border: 'rgba(230,126,34,0.25)' };
  if (days <= 7) return { label: `${days}d`, color: '#E8C53A', bg: 'rgba(232,197,58,0.10)', border: COLORS.border };
  return { label: `${days}d`, color: '#82E0AA', bg: 'rgba(130,224,170,0.10)', border: COLORS.border };
};

export default function PantryScreen() {
  const { items, loading, error, refresh } = useFoodItems();
  const [filter, setFilter] = useState<FilterType>('all');

  const confirmDelete = (item: FoodItem) => {
    const remove = async () => {
      try {
        await deleteItem(item.id);
        refresh();
      } catch (err) {
        Alert.alert('Erro', err instanceof Error ? err.message : 'Não foi possível excluir');
      }
    };

    // Alert com botões não funciona no navegador; lá usamos confirm()
    if (Platform.OS === 'web') {
      if (window.confirm(`Remover "${item.name}" da dispensa?`)) remove();
      return;
    }
    Alert.alert('Remover alimento', `Remover "${item.name}" da dispensa?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: remove },
    ]);
  };

  // Contadores dinâmicos
  const counts = {
    all: items.length,
    ok: items.filter(i => getStatus(getDaysUntilExpiry(i.expiryDate)) === 'ok').length,
    warning: items.filter(i => getStatus(getDaysUntilExpiry(i.expiryDate)) === 'warning').length,
    urgent: items.filter(i => getStatus(getDaysUntilExpiry(i.expiryDate)) === 'urgent').length,
    expired: items.filter(i => getStatus(getDaysUntilExpiry(i.expiryDate)) === 'expired').length,
  };

  // Aplicação do filtro e ordenação (mais críticos primeiro)
  const filteredItems = items
    .filter(i => filter === 'all' || getStatus(getDaysUntilExpiry(i.expiryDate)) === filter)
    .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate));

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Alimentos</Text>
        <Text style={styles.subtitle}>{counts.all} itens na dispensa</Text>
      </View>

      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          <FilterChip label="Todos" count={counts.all} isActive={filter === 'all'} color="#3A7D5E" onPress={() => setFilter('all')} />
          <FilterChip label="OK" count={counts.ok} isActive={filter === 'ok'} color="#3A7D5E" onPress={() => setFilter('ok')} />
          <FilterChip label="Atenção" count={counts.warning} isActive={filter === 'warning'} color="#E8C53A" onPress={() => setFilter('warning')} />
          <FilterChip label="Urgentes" count={counts.urgent} isActive={filter === 'urgent'} color="#E67E22" onPress={() => setFilter('urgent')} />
          <FilterChip label="Vencidos" count={counts.expired} isActive={filter === 'expired'} color="#E07A5F" onPress={() => setFilter('expired')} />
        </ScrollView>
      </View>

      {error && (
        <View style={styles.errorWrapper}>
          <ErrorBanner message={error} onRetry={refresh} />
        </View>
      )}

      {loading ? (
        <View style={styles.centerLayout}>
          <ActivityIndicator size="large" color="#3A7D5E" />
        </View>
      ) : filteredItems.length === 0 && !error ? (
        <EmptyState filter={filter} />
      ) : (
        <Animated.FlatList
          data={filteredItems}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          itemLayoutAnimation={LinearTransition.springify()}
          renderItem={({ item }) => <FoodListRow item={item} onDelete={confirmDelete} />}
        />
      )}

      <BottomNavigation />
    </SafeAreaView>
  );
}

function FilterChip({ label, count, isActive, color, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterChip,
        isActive ? { backgroundColor: color, borderColor: color } : {}
      ]}
    >
      <Text style={[styles.filterChipText, isActive && { color: '#FFF' }]}>{label}</Text>
      <Text style={[styles.filterChipCount, isActive && { color: 'rgba(255,255,255,0.8)' }]}>{count}</Text>
    </Pressable>
  );
}

function FoodListRow({ item, onDelete }: { item: FoodItem; onDelete: (item: FoodItem) => void }) {
  const days = getDaysUntilExpiry(item.expiryDate);
  const config = getStatusConfig(days);

  return (
    <Animated.View entering={FadeInDown.duration(300)} style={[styles.foodRow, { borderColor: config.border }]}>
      <View style={styles.emojiAvatar}>
        <Text style={styles.emojiText}>{item.emoji}</Text>
      </View>
      
      <View style={styles.infoBlock}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{item.location}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.metaText}>{item.quantity} {item.unit}</Text>
        </View>
      </View>

      <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
        <Text style={[styles.statusBadgeText, { color: config.color }]}>{config.label}</Text>
      </View>

      <Pressable
        onPress={() => onDelete(item)}
        hitSlop={10}
        style={styles.deleteButton}
        accessibilityLabel={`Remover ${item.name}`}>
        <Trash2 size={18} color={COLORS.mutedFg} />
      </Pressable>
    </Animated.View>
  );
}

function EmptyState({ filter }: { filter: FilterType }) {
  const states = {
    all: { icon: PackageOpen, color: COLORS.mutedFg, title: "Dispensa vazia", desc: "Adicione seu primeiro alimento." },
    expired: { icon: Leaf, color: '#82E0AA', title: "Nenhum item vencido!", desc: "Sua dispensa está saudável." },
    urgent: { icon: CheckCircle2, color: '#82E0AA', title: "Tudo sob controle.", desc: "Nenhum item urgente no momento." },
    warning: { icon: AlertTriangle, color: '#E8C53A', title: "Tudo tranquilo.", desc: "Nenhum item precisando de atenção." },
    ok: { icon: PackageOpen, color: COLORS.mutedFg, title: "Nenhum item OK", desc: "Verifique os outros filtros." },
  };

  const { icon: Icon, color, title, desc } = states[filter];

  return (
    <View style={styles.centerLayout}>
      <Icon size={48} color={color} strokeWidth={1.5} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDesc}>{desc}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  errorWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  deleteButton: {
    marginLeft: 8,
    padding: 4,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.foreground,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.mutedFg,
    marginTop: 4,
  },
  filtersWrapper: {
    marginBottom: 12,
  },
  filtersScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 4, // shadow clearance
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.mutedFg,
  },
  filterChipCount: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.mutedFg,
    marginLeft: 6,
    opacity: 0.7,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: BOTTOM_NAV_SPACE, // Espaço para a BottomNav
    gap: 8,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  emojiAvatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 24,
  },
  infoBlock: {
    flex: 1,
    minWidth: 0, 
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  metaText: {
    fontSize: 10,
    color: COLORS.mutedFg,
  },
  metaDot: {
    fontSize: 10,
    color: COLORS.mutedFg,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '900',
  },
  centerLayout: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: BOTTOM_NAV_SPACE, // compensar BottomNav
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.foreground,
    marginTop: 16,
  },
  emptyDesc: {
    fontSize: 14,
    color: COLORS.mutedFg,
    marginTop: 8,
  }
});