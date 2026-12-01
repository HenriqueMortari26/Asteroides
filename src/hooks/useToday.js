import { useEffect, useState } from 'react';
import { toISODate } from '../utils/dates';

/**
 * Data de hoje ('YYYY-MM-DD', fuso local) que se atualiza sozinha:
 * - um timer dispara logo depois da meia-noite;
 * - ao voltar para a aba/app (`visibilitychange`), porque o navegador e o Android
 *   pausam timers de páginas em segundo plano.
 * Atualizar com o mesmo valor não redesenha nada (o React ignora estado igual).
 */
export function useToday() {
  const [today, setToday] = useState(() => toISODate(new Date()));

  useEffect(() => {
    const refresh = () => setToday(toISODate(new Date()));
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    // +1s de folga para o timer não disparar um instante antes da virada.
    const timer = setTimeout(refresh, nextMidnight - now + 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [today]); // quando o dia muda, agenda o timer da próxima meia-noite

  return today;
}
