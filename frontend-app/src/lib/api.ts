import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Porta em que a API FastAPI roda (uvicorn ... --port 8000).
 */
const API_PORT = 8000;

/**
 * Descobre automaticamente o endereço da API.
 *
 * 1. Se existir a variável EXPO_PUBLIC_API_URL (arquivo .env), usa ela.
 * 2. No Expo Go, `hostUri` contém o IP do computador que está rodando o
 *    `npx expo start` (ex: "192.168.0.125:8081"). Como a API roda nesse mesmo
 *    computador, basta trocar a porta para 8000. Assim, não é preciso editar
 *    o IP no código toda vez que a rede mudar.
 * 3. Sem isso, cai para o emulador Android (10.0.2.2) ou localhost (web/iOS).
 */
function resolveApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];
  if (host && !host.includes('exp.direct')) return `http://${host}:${API_PORT}`;

  if (Platform.OS === 'android') return `http://10.0.2.2:${API_PORT}`;
  return `http://localhost:${API_PORT}`;
}

export const API_BASE_URL = resolveApiBaseUrl();

export type FoodItem = {
  id: number;
  name: string;
  category: string;
  location: string;
  quantity: number;
  unit: string;
  /** Data no formato AAAA-MM-DD */
  expiryDate: string;
  emoji: string;
};

export type NewFoodItem = Omit<FoodItem, 'id'>;

const REQUEST_TIMEOUT_MS = 8000;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
      signal: controller.signal,
    });
  } catch {
    throw new Error(
      `Não foi possível conectar à API em ${API_BASE_URL}. ` +
        'Verifique se o backend está rodando e se o celular está na mesma rede Wi-Fi.'
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    let detail = `Erro ${response.status}`;
    try {
      const body = await response.json();
      if (typeof body?.detail === 'string') detail = body.detail;
      else if (Array.isArray(body?.detail)) {
        detail = body.detail.map((e: { msg?: string }) => e.msg).join('\n');
      }
    } catch {
      // resposta sem JSON: mantém a mensagem genérica
    }
    throw new Error(detail);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const fetchItems = () => request<FoodItem[]>('/items');

export const createItem = (item: NewFoodItem) =>
  request<FoodItem>('/items', { method: 'POST', body: JSON.stringify(item) });

export const deleteItem = (id: number) =>
  request<void>(`/items/${id}`, { method: 'DELETE' });
