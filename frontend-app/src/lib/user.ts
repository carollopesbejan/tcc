/**
 * Dados do usuário ainda fixos (não há login/backend de usuário).
 * Ficam centralizados aqui para todas as telas mostrarem o mesmo valor.
 */
export const USER = {
  name: 'Carol',
  email: 'carol@email.com',
  avatar: '👩‍🍳',
};

/** Dias de ofensiva: valor provisório até existir no backend. */
export const STREAK_DAYS = 14;

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
