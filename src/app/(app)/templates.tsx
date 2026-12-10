import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { GoalBadge, Text } from '@/components/ui';
import { dayKey } from '@/lib/dates';
import { goalTemplates } from '@/model/catalog';
import { periodShort } from '@/model/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Ajouter : objectif tout prêt, objectif perso, ou tâche dans l'agenda. */
export default function Templates() {
  const t = useTheme();
  const session = useSession();
  const existing = new Set(session.goals.map((g) => g.title.toLowerCase()));
  const row = (key: string, onPress: () => void, left: React.ReactNode, title: string, detail: string) => (
    <Pressable key={key} onPress={onPress} style={({ pressed }) => ({
      flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3], borderRadius: t.radius.lg,
      backgroundColor: t.color.surface, borderWidth: t.mode === 'dark' ? 0 : 1, borderColor: t.color.border, opacity: pressed ? 0.8 : 1,
    })}>
      {left}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="small" color="textMuted">{detail}</Text>
      </View>
      <Icon name="chevron.right" size={14} color={t.color.textMuted} />
    </Pressable>
  );
  const square = (icon: string, bg: string, fg: string) => (
    <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={18} color={fg} />
    </View>
  );
  return (
    <Screen back="close" title="Ajouter">
      <View style={{ gap: t.space[2] }}>
        {row('custom', () => router.replace('/goal-editor'), square('target', t.color.accent, t.color.textOnAccent), 'Objectif perso', 'Tu choisis tout : nom, icône, fréquence')}
        {row('task', () => router.replace({ pathname: '/task-editor', params: { day: dayKey(new Date()) } }), square('checklist', t.color.surfaceInverse, t.color.textOnInverse), 'Tâche dans l\'agenda', 'Un truc à faire un jour précis, avec rappel')}
      </View>
      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">IDÉES D'OBJECTIFS</Text>
        {goalTemplates.filter((g) => !existing.has(g.title.toLowerCase())).map((template) => row(
          template.title,
          () => router.replace({ pathname: '/goal-editor', params: { template: template.title } }),
          <GoalBadge icon={template.icon} colorIndex={template.colorIndex} size={40} />,
          template.title,
          template.slots.length ? template.slots.join(' · ') : `${template.target} ${periodShort(template.period)}`,
        ))}
      </View>
    </Screen>
  );
}
