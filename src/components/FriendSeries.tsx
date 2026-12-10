import { useEffect } from 'react';
import { cumulative } from '@/model/progress';
import { useFriendProgress } from '@/store/session';

/** Charge la progression publique d'un ami et la remonte (points cumulés sur `days` jours). Ne dessine rien. */
export function FriendSeries({ id, days, onData }: { id: string; days: number; onData: (id: string, values: number[]) => void }) {
  const { goals, logs, isLoaded } = useFriendProgress(id, Math.max(days, 35));
  useEffect(() => {
    if (isLoaded) onData(id, cumulative(days, goals, logs).map((p) => p.total));
  }, [id, days, goals, logs, isLoaded, onData]);
  return null;
}
