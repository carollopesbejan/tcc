import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { FoodItem, fetchItems } from '@/lib/api';

/**
 * Busca os alimentos na API sempre que a tela ganha foco
 * (inclusive ao voltar da tela "Adicionar").
 */
export function useFoodItems() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchItems();
      setItems(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar itens');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return { items, loading, error, refresh };
}
