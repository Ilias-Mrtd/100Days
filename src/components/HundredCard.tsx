import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { HUNDRED, type HundredState } from '@/model/progress';
import { useTheme } from '@/theme';
import { Icon } from './Icon';
import { Button, ProgressBar, Text } from './ui';

/** La carte du défi 100 jours : énorme numéro du jour, série, objectifs du jour, barre jusqu'à 100. */
export function HundredCard({ state, doneToday, totalToday, onStart }: {
  state: HundredState | null;
  doneToday: number;
  totalToday: number;
  onStart: () => void;
}) {
  const t = useTheme();
  const night = t.color.surfaceInverse;
  const onNight = t.color.textOnInverse;

  if (!state) {
    return (
      <View style={{ backgroundColor: night, borderRadius: t.radius.lg, padding: t.space[5], gap: t.space[3] }}>
        <Text variant="label" style={{ color: t.brand.orange }}>DÉFI 100 JOURS</Text>
        <Text variant="title1" style={{ color: onNight }}>100 jours pour changer pour de vrai.</Text>
        <Text variant="small" style={{ color: onNight, opacity: 0.7 }}>
          Chaque jour où tu fais tous tes objectifs compte. Un jour raté ne remet pas le compteur à zéro : tu continues.
        </Text>
        <Button title="Je relève le défi" icon="flame.fill" onPress={onStart} />
      </View>
    );
  }

  if (state.day < 1) {
    return (
      <View style={{ backgroundColor: night, borderRadius: t.radius.lg, padding: t.space[5], gap: t.space[2] }}>
        <Text variant="label" style={{ color: t.brand.orange }}>DÉFI 100 JOURS</Text>
        <Text variant="title1" style={{ color: onNight }}>Ça commence demain 🔥</Text>
        <Text variant="small" style={{ color: onNight, opacity: 0.7 }}>
          Prépare tes objectifs aujourd'hui : demain, c'est le jour 1.
        </Text>
      </View>
    );
  }

  const day = Math.min(state.day, HUNDRED);
  const todayDone = state.statuses[day - 1] === 'success';
  return (
    <Pressable onPress={() => router.push('/hundred')} accessibilityHint="Voir le détail du défi"
      style={({ pressed }) => ({ backgroundColor: night, borderRadius: t.radius.lg, padding: t.space[5], gap: t.space[4], opacity: pressed ? 0.9 : 1 })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="label" style={{ color: t.brand.orange }}>{state.finished ? 'DÉFI TERMINÉ 🏆' : 'DÉFI 100 JOURS'}</Text>
        <Icon name="chevron.right" size={14} color={onNight} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <Text variant="label" style={{ color: onNight, opacity: 0.6 }}>JOUR</Text>
          <Text variant="hero" style={{ color: onNight }} accessibilityLabel={`Jour ${day} sur 100`}>{day}</Text>
          <Text variant="label" style={{ color: onNight, opacity: 0.6 }}>SUR 100 JOURS</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: t.space[3], paddingBottom: 4 }}>
          <View style={{ alignItems: 'flex-end' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name="flame.fill" size={18} color={t.brand.orange} />
              <Text variant="numberM" style={{ color: onNight }}>{state.streak}</Text>
            </View>
            <Text variant="micro" style={{ color: onNight, opacity: 0.6 }}>D'AFFILÉE</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text variant="numberM" style={{ color: todayDone ? t.color.success : onNight }}>
              {totalToday ? `${doneToday}/${totalToday}` : '–'}
            </Text>
            <Text variant="micro" style={{ color: onNight, opacity: 0.6 }}>AUJOURD'HUI</Text>
          </View>
        </View>
      </View>

      <View style={{ gap: t.space[2] }}>
        <ProgressBar value={day / HUNDRED} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="micro" style={{ color: onNight, opacity: 0.6 }}>{state.successes} JOURS RÉUSSIS</Text>
          <Text variant="micro" style={{ color: onNight, opacity: 0.6 }}>
            {state.finished ? 'BRAVO 🏆' : `ENCORE ${HUNDRED - day} JOURS`}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
