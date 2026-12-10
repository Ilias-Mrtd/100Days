import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { AvatarBubble, Button, Field, GoalBadge, Segmented, Text } from '@/components/ui';
import { goalTemplates } from '@/model/catalog';
import type { GoalPeriod } from '@/model/types';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Lancer un objectif commun avec des amis. */
export default function NewChallenge() {
  const t = useTheme();
  const session = useSession();
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('flag.fill');
  const [colorIndex, setColorIndex] = useState(3);
  const [period, setPeriod] = useState<GoalPeriod>('day');
  const [target, setTarget] = useState(1);
  const [slots, setSlots] = useState<string[]>([]);
  const [invite, setInvite] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  return (
    <Screen back="close" title="Nouveau défi"
      footer={<Button title="Lancer le défi" icon="flag.fill" disabled={!title.trim()} loading={busy} onPress={async () => {
        setBusy(true);
        try {
          await session.createChallenge({ title: title.trim(), icon, colorIndex, period, target: slots.length || target, slots }, invite);
          router.back();
        } catch {
          setBusy(false);
          Alert.alert('Oups', "Le défi n'a pas pu être créé.");
        }
      }} />}>
      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">IDÉES</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.space[2] }}>
          {goalTemplates.map((g) => (
            <Pressable key={g.title} onPress={() => { setTitle(g.title); setIcon(g.icon); setColorIndex(g.colorIndex); setPeriod(g.period); setTarget(g.target); setSlots(g.slots); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingLeft: 6, paddingRight: 12, borderRadius: t.radius.pill, backgroundColor: title === g.title ? t.color.accentSoft : t.color.surface, borderWidth: 1, borderColor: title === g.title ? t.color.accent : t.color.border }}>
              <GoalBadge icon={g.icon} colorIndex={g.colorIndex} size={26} />
              <Text variant="small">{g.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <Field label="NOM DU DÉFI" value={title} onChangeText={setTitle} placeholder="Ex. Prière à l'heure" maxLength={40} />
      {slots.length === 0 && (
        <>
          <Segmented value={period} onChange={setPeriod} options={[{ value: 'day', label: 'Chaque jour' }, { value: 'week', label: 'Par semaine' }]} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="bodyStrong">{target} fois {period === 'day' ? 'par jour' : 'par semaine'}</Text>
            <View style={{ flexDirection: 'row', gap: t.space[2] }}>
              {[-1, 1].map((d) => (
                <Pressable key={d} onPress={() => setTarget((v) => Math.max(1, Math.min(v + d, 21)))}
                  style={{ width: 44, height: 40, borderRadius: 12, backgroundColor: t.color.surface, borderWidth: 1, borderColor: t.color.border, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={d < 0 ? 'minus' : 'plus'} size={15} color={t.color.text} />
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}
      {slots.length > 0 && <Text variant="small" color="textMuted">Étapes : {slots.join(' · ')}</Text>}

      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">INVITER</Text>
        {session.friends.length === 0 && <Text variant="small" color="textMuted">Ajoute d'abord des amis pour les inviter.</Text>}
        {session.friends.map((f) => {
          const on = invite.includes(f.id);
          return (
            <Pressable key={f.id} onPress={() => setInvite((list) => on ? list.filter((x) => x !== f.id) : [...list, f.id])}
              style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3], borderRadius: t.radius.md, backgroundColor: on ? t.color.accentSoft : t.color.surface }}>
              <AvatarBubble name={f.name} colorIndex={f.colorIndex} size={34} />
              <Text variant="bodyStrong" style={{ flex: 1 }}>{f.name}</Text>
              {on && <Icon name="checkmark" size={16} color={t.color.accentText} />}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
