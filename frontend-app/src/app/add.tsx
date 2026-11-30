import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { ArrowLeft, Calendar, Plus } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createItem } from '@/lib/api';
import { addDays, toISODate } from '@/lib/expiry';

const COLORS = {
  background: '#1C2833',
  card: '#243342',
  muted: '#253545',
  foreground: '#E8ECEF',
  mutedForeground: '#7F9AAA',
  primary: '#3A7D5E',
  primaryFg: '#F7F9F9',
  accent: '#E8970D',
  border: 'rgba(232, 236, 239, 0.08)',
  success: '#82E0AA',
};

type Option = { label: string; emoji: string };

const CATEGORIES: Option[] = [
  { label: 'Frutas', emoji: '🍎' },
  { label: 'Laticínios', emoji: '🥛' },
  { label: 'Carnes', emoji: '🍗' },
  { label: 'Bebidas', emoji: '☕' },
  { label: 'Grãos', emoji: '🌾' },
  { label: 'Snacks', emoji: '🍪' },
  { label: 'Outros', emoji: '📦' },
];

const LOCATIONS: Option[] = [
  { label: 'Geladeira', emoji: '🧊' },
  { label: 'Freezer', emoji: '❄️' },
  { label: 'Fruteira', emoji: '🍑' },
  { label: 'Armário', emoji: '🚪' },
  { label: 'Despensa', emoji: '🧺' },
];

const UNITS = ['g', 'kg', 'ml', 'l', 'un', 'lata', 'pct'];

/** Atalhos de validade (em dias a partir de hoje). */
const QUICK_DAYS = [3, 7, 15, 30];

/** Emoji específico pelo nome do alimento; se não achar, usa o da categoria. */
const FOOD_EMOJIS: [string, string][] = [
  ['banana', '🍌'], ['maca', '🍎'], ['pera', '🍐'], ['uva', '🍇'], ['laranja', '🍊'],
  ['limao', '🍋'], ['morango', '🍓'], ['abacaxi', '🍍'], ['melancia', '🍉'], ['manga', '🥭'],
  ['tomate', '🍅'], ['cenoura', '🥕'], ['batata', '🥔'], ['alface', '🥬'], ['brocolis', '🥦'],
  ['cebola', '🧅'], ['alho', '🧄'], ['milho', '🌽'], ['leite', '🥛'], ['queijo', '🧀'],
  ['iogurte', '🥛'], ['manteiga', '🧈'], ['ovo', '🥚'], ['frango', '🍗'], ['carne', '🥩'],
  ['bacon', '🥓'], ['peixe', '🐟'], ['camarao', '🦐'], ['pao', '🍞'], ['arroz', '🍚'],
  ['macarrao', '🍝'], ['feijao', '🫘'], ['cafe', '☕'], ['suco', '🧃'], ['refrigerante', '🥤'],
  ['cerveja', '🍺'], ['vinho', '🍷'], ['agua', '💧'], ['chocolate', '🍫'], ['biscoito', '🍪'],
  ['bolacha', '🍪'], ['bolo', '🍰'], ['sanduiche', '🥪'], ['pizza', '🍕'], ['mel', '🍯'],
];

function pickEmoji(foodName: string, category: Option): string {
  const normalized = foodName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const words = normalized.split(/\s+/);
  const match = FOOD_EMOJIS.find(([key]) => words.some((w) => w.startsWith(key)));
  return match ? match[1] : category.emoji;
}

export default function AddScreen() {
  const router = useRouter();
  const [foodName, setFoodName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Option | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Option | null>(null);
  const [quantity, setQuantity] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('un');
  const [selectedDate, setSelectedDate] = useState(() => addDays(new Date(), 7));
  const [showSuccess, setShowSuccess] = useState(false);
  const [showUnitPicker, setShowUnitPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setFoodName('');
    setSelectedCategory(null);
    setSelectedLocation(null);
    setQuantity('');
    setSelectedUnit('un');
    setSelectedDate(addDays(new Date(), 7));
  };

  const handleAdd = async () => {
    if (submitting) return; // evita envio duplicado com toques repetidos

    const name = foodName.trim();
    const parsedQuantity = parseFloat(quantity.replace(',', '.'));

    if (!name || !selectedCategory || !selectedLocation || !quantity) {
      Alert.alert('Campos obrigatórios', 'Preencha todos os campos.');
      return;
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      Alert.alert('Quantidade inválida', 'Informe uma quantidade maior que zero.');
      return;
    }

    setSubmitting(true);
    try {
      await createItem({
        name,
        category: selectedCategory.label,
        location: selectedLocation.label,
        quantity: parsedQuantity,
        unit: selectedUnit,
        expiryDate: toISODate(selectedDate),
        emoji: pickEmoji(name, selectedCategory),
      });
      resetForm();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      Alert.alert(
        'Não foi possível adicionar',
        error instanceof Error ? error.message : 'Erro ao conectar com o servidor'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <ScreenHeader onBackPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />

          {showSuccess && <SuccessBanner />}

          <View style={styles.section}>
            <LabeledInput
              label="Nome do alimento"
              placeholder="Ex: Maçã, Frango..."
              value={foodName}
              onChangeText={setFoodName}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Categoria</Text>
            <CategoryGrid
              categories={CATEGORIES}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Local de Armazenamento</Text>
            <LocationChips
              locations={LOCATIONS}
              selected={selectedLocation}
              onSelect={setSelectedLocation}
            />
          </View>

          <View style={styles.section}>
            <QuantityUnitRow
              quantity={quantity}
              onQuantityChange={setQuantity}
              unit={selectedUnit}
              onUnitPress={() => setShowUnitPicker(true)}
            />
          </View>

          <View style={styles.section}>
            <DateInput date={selectedDate} onDateChange={setSelectedDate} />
          </View>

          <View style={styles.section}>
            <PrimaryButton
              label="Adicionar à Dispensa"
              onPress={handleAdd}
              loading={submitting}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <UnitPickerModal
        visible={showUnitPicker}
        selected={selectedUnit}
        units={UNITS}
        onSelect={(unit) => {
          setSelectedUnit(unit);
          setShowUnitPicker(false);
        }}
        onClose={() => setShowUnitPicker(false)}
      />
    </SafeAreaView>
  );
}

function ScreenHeader({ onBackPress }: { onBackPress: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable style={styles.backButton} onPress={onBackPress}>
        <ArrowLeft size={24} color={COLORS.foreground} />
      </Pressable>
      <Text style={styles.screenTitle}>Adicionar</Text>
      <View style={{ width: 24 }} />
    </View>
  );
}

function SuccessBanner() {
  return (
    <View style={styles.successBanner}>
      <Text style={styles.successText}>✓ Alimento adicionado com sucesso!</Text>
    </View>
  );
}

interface LabeledInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
}

function LabeledInput({ label, placeholder, value, onChangeText }: LabeledInputProps) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={COLORS.mutedForeground}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

interface CategoryGridProps {
  categories: Option[];
  selected: Option | null;
  onSelect: (category: Option) => void;
}

function CategoryGrid({ categories, selected, onSelect }: CategoryGridProps) {
  return (
    <View style={styles.categoryGrid}>
      {categories.map((category) => (
        <Pressable
          key={category.label}
          style={[
            styles.categoryChip,
            selected?.label === category.label && styles.categoryChipSelected,
          ]}
          onPress={() => onSelect(category)}>
          <Text style={styles.categoryChipEmoji}>{category.emoji}</Text>
          <Text style={styles.categoryChipText} numberOfLines={1}>
            {category.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

interface LocationChipsProps {
  locations: Option[];
  selected: Option | null;
  onSelect: (location: Option) => void;
}

function LocationChips({ locations, selected, onSelect }: LocationChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.locationChipsScroll}>
      {locations.map((location) => (
        <Pressable
          key={location.label}
          style={[
            styles.locationChip,
            selected?.label === location.label && styles.locationChipSelected,
          ]}
          onPress={() => onSelect(location)}>
          <Text style={styles.locationChipText}>
            {location.emoji} {location.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

interface QuantityUnitRowProps {
  quantity: string;
  onQuantityChange: (text: string) => void;
  unit: string;
  onUnitPress: () => void;
}

function QuantityUnitRow({
  quantity,
  onQuantityChange,
  unit,
  onUnitPress,
}: QuantityUnitRowProps) {
  return (
    <View>
      <Text style={styles.label}>Quantidade</Text>
      <View style={styles.quantityRow}>
        <TextInput
          style={styles.quantityInput}
          placeholder="0"
          placeholderTextColor={COLORS.mutedForeground}
          value={quantity}
          onChangeText={onQuantityChange}
          keyboardType="decimal-pad"
        />
        <Pressable style={styles.unitButton} onPress={onUnitPress}>
          <Text style={styles.unitButtonText}>{unit}</Text>
        </Pressable>
      </View>
    </View>
  );
}

interface DateInputProps {
  date: Date;
  onDateChange: (date: Date) => void;
}

function DateInput({ date, onDateChange }: DateInputProps) {
  const [showPicker, setShowPicker] = useState(false);
  const today = addDays(new Date(), 0);
  const selectedIso = toISODate(date);

  const handleChange = (event: DateTimePickerEvent, value?: Date) => {
    // No Android o seletor é um diálogo: fecha após escolher/cancelar
    if (Platform.OS === 'android') setShowPicker(false);
    if (event.type === 'set' && value) onDateChange(value);
  };

  return (
    <View>
      <Text style={styles.label}>Data de Validade</Text>
      <Pressable
        style={styles.dateButton}
        onPress={() => setShowPicker((open) => !open)}
        disabled={Platform.OS === 'web'}>
        <Calendar size={20} color={COLORS.primary} />
        <Text style={styles.dateButtonText}>{date.toLocaleDateString('pt-BR')}</Text>
        {Platform.OS !== 'web' && (
          <Text style={styles.dateButtonHint}>{showPicker ? 'Fechar' : 'Alterar'}</Text>
        )}
      </Pressable>

      <View style={styles.quickDaysRow}>
        {QUICK_DAYS.map((days) => {
          const option = addDays(today, days);
          const isSelected = toISODate(option) === selectedIso;
          return (
            <Pressable
              key={days}
              style={[styles.quickDayChip, isSelected && styles.quickDayChipSelected]}
              onPress={() => onDateChange(option)}>
              <Text style={styles.quickDayText}>+{days} dias</Text>
            </Pressable>
          );
        })}
      </View>

      {showPicker && Platform.OS !== 'web' && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          locale="pt-BR"
          themeVariant="dark"
          onChange={handleChange}
        />
      )}
    </View>
  );
}

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
}

function PrimaryButton({ label, onPress, loading = false }: PrimaryButtonProps) {
  return (
    <Pressable
      style={[styles.primaryButton, loading && { opacity: 0.6 }]}
      onPress={onPress}
      disabled={loading}>
      {loading ? (
        <ActivityIndicator color={COLORS.primaryFg} />
      ) : (
        <Plus size={20} color={COLORS.primaryFg} />
      )}
      <Text style={styles.primaryButtonText}>{loading ? 'Salvando...' : label}</Text>
    </Pressable>
  );
}

interface UnitPickerModalProps {
  visible: boolean;
  selected: string;
  units: string[];
  onSelect: (unit: string) => void;
  onClose: () => void;
}

function UnitPickerModal({
  visible,
  selected,
  units,
  onSelect,
  onClose,
}: UnitPickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Selecione a unidade</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.modalClose}>✕</Text>
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {units.map((unit) => (
              <Pressable
                key={unit}
                style={[
                  styles.modalOption,
                  selected === unit && styles.modalOptionSelected,
                ]}
                onPress={() => onSelect(unit)}>
                <Text
                  style={[
                    styles.modalOptionText,
                    selected === unit && styles.modalOptionTextSelected,
                  ]}>
                  {unit}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.foreground,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.foreground,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.foreground,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    width: '23%',
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    alignItems: 'center',
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipEmoji: {
    fontSize: 18,
    marginBottom: 2,
  },
  categoryChipText: {
    fontSize: 12,
    color: COLORS.foreground,
    textAlign: 'center',
  },
  locationChipsScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  locationChip: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
  },
  locationChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  locationChipText: {
    fontSize: 13,
    color: COLORS.foreground,
  },
  quantityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quantityInput: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.foreground,
  },
  unitButton: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    minWidth: 70,
  },
  unitButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.foreground,
    textAlign: 'center',
  },
  dateButton: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateButtonText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.foreground,
    fontWeight: '500',
  },
  dateButtonHint: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
  },
  quickDaysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  quickDayChip: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  quickDayChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  quickDayText: {
    fontSize: 12,
    color: COLORS.foreground,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primaryFg,
  },
  successBanner: {
    backgroundColor: COLORS.success,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  successText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C2833',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 16,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.foreground,
  },
  modalClose: {
    fontSize: 24,
    color: COLORS.mutedForeground,
  },
  modalOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalOptionSelected: {
    backgroundColor: COLORS.primary,
  },
  modalOptionText: {
    fontSize: 14,
    color: COLORS.foreground,
  },
  modalOptionTextSelected: {
    color: COLORS.primaryFg,
    fontWeight: '600',
  },
});
