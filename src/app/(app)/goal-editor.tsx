import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { Button, Field, GoalBadge, Segmented, Text, ToggleRow } from '@/components/ui';
import { Weekday } from '@/lib/dates';
import { Palette, goalIcons, goalTemplates, prayers } from '@/model/catalog';
import type { Goal, GoalPeriod } from '@/model/types';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Créer ou modifier un objectif. */
export default function GoalEditor() {
  const t = useTheme();
  const session = useSession();
  const params = useLocalSearchParams<{ id?: string; template?: string }>();
  const existing = params.id ? session.goals.find((g) => g.id === params.id) : undefined;
  const template = goalTemplates.find((g) => g.title === params.template);

  const [title, setTitle] = useState(existing?.title ?? template?.title ?? '');
  const [icon, setIcon] = useState(existing?.icon ?? template?.icon ?? 'star.fill');
  const [colorIndex, setColorIndex] = useState(existing?.colorIndex ?? template?.colorIndex ?? 0);
  const [period, setPeriod] = useState<GoalPeriod>(existing?.period ?? template?.period ?? 'day');
  const [target, setTarget] = useState(existing?.target ?? template?.target ?? 1);
  const [slots, setSlots] = useState<string[]>(existing?.slots ?? template?.slots ?? []);
  const [weekdays, setWeekdays] = useState<number[]>(existing?.weekdays ?? []);
  const [isPublic, setPublic] = useState(existing?.isPublic ?? true);
  const [newSlot, setNewSlot] = useState('');
  const [busy, setBusy] = useState(false);
  const inChallenge = !!existing?.challengeID;
  const hasSlots = slots.length > 0;

  const save = async () => {
    setBusy(true);
    const goal: Goal = {
      id: existing?.id ?? session.newID('goals'),
      title: title.trim(), icon, colorIndex, period,
      target: hasSlots ? slots.length : target,
      slots, weekdays: period === 'day' ? weekdays : [], isPublic,
      challengeID: existing?.challengeID,
      createdAt: existing?.createdAt ?? new Date(new Date().setHours(0, 0, 0, 0)),
      order: existing?.order ?? 0,
    };
    try {
      await session.saveGoal(goal);
      router.back();
    } catch {
      setBusy(false);
      Alert.alert('Oups', "L'objectif n'a pas pu être enregistré. Vérifie ta connexion.");
    }
  };

  return (
    <Screen back="close" title={existing ? "Modifier l'objectif" : 'Nouvel objectif'}
      footer={<Button title="Enregistrer" disabled={!title.trim()} loading={busy} onPress={save} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
        <GoalBadge icon={icon} colorIndex={colorIndex} size={56} />
        <View style={{ flex: 1 }}>
          <Field value={title} onChangeText={setTitle} placeholder="Nom de l'objectif" maxLength={40} editable={!inChallenge} />
        </View>
      </View>
      {inChallenge && <Text variant="small" color="textMuted">Cet objectif est lié à un défi commun : son nom et sa fréquence viennent du défi.</Text>}

      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">ICÔNE</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {goalIcons.map((name) => (
            <Pressable key={name} onPress={() => setIcon(name)} accessibilityLabel={name}
              style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: name === icon ? Palette.color(colorIndex) : t.color.surface, borderWidth: 1, borderColor: t.color.border }}>
              <Icon name={name} size={19} color={name === icon ? '#FFFFFF' : t.color.text} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">COULEUR</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[3] }}>
          {Palette.colors.map((hex, index) => (
            <Pressable key={hex} onPress={() => setColorIndex(index)} accessibilityLabel={`Couleur ${index + 1}`}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: hex, borderWidth: 3, borderColor: index === colorIndex ? t.color.text : 'transparent' }} />
          ))}
        </View>
      </View>

      {!inChallenge && (
        <View style={{ gap: t.space[3] }}>
          <Text variant="label" color="textMuted">FRÉQUENCE</Text>
          <Segmented value={period} onChange={setPeriod} options={[{ value: 'day', label: 'Chaque jour' }, { value: 'week', label: 'Par semaine' }]} />
          {!hasSlots && (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="bodyStrong">{target} fois {period === 'day' ? 'par jour' : 'par semaine'}</Text>
              <View style={{ flexDirection: 'row', gap: t.space[2] }}>
                {[-1, 1].map((delta) => (
                  <Pressable key={delta} onPress={() => setTarget((v) => Math.max(1, Math.min(v + delta, period === 'day' ? 30 : 21)))}
                    style={{ width: 44, height: 40, borderRadius: 12, backgroundColor: t.color.surface, borderWidth: 1, borderColor: t.color.border, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={delta < 0 ? 'minus' : 'plus'} size={15} color={t.color.text} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          {period === 'day' && (
            <View style={{ gap: t.space[2] }}>
              <Text variant="small" color="textMuted">Jours concernés {weekdays.length === 0 ? '(tous)' : ''}</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {Weekday.ordered.map((d) => {
                  const on = weekdays.includes(d);
                  return (
                    <Pressable key={d} onPress={() => setWeekdays((list) => on ? list.filter((x) => x !== d) : [...list, d])}
                      style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.color.accent : t.color.surface, borderWidth: 1, borderColor: on ? t.color.accent : t.color.border }}>
                      <Text variant="bodyStrong" style={{ color: on ? t.color.textOnAccent : t.color.text }}>{Weekday.letters[d]}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      )}

      {!inChallenge && period === 'day' && (
        <View style={{ gap: t.space[2] }}>
          <Text variant="label" color="textMuted">ÉTAPES (OPTIONNEL)</Text>
          <Text variant="small" color="textMuted">Des cases nommées à cocher, comme les 5 prières.</Text>
          {slots.map((slot, index) => (
            <View key={`${slot}-${index}`} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[2], padding: t.space[3], borderRadius: t.radius.md, backgroundColor: t.color.surface }}>
              <Text variant="bodyStrong" style={{ flex: 1 }}>{slot}</Text>
              <Pressable hitSlop={8} onPress={() => setSlots((list) => list.filter((_, i) => i !== index))} accessibilityLabel={`Retirer ${slot}`}>
                <Icon name="xmark" size={14} color={t.color.textMuted} />
              </Pressable>
            </View>
          ))}
          <Field value={newSlot} onChangeText={setNewSlot} placeholder="Ajouter une étape" returnKeyType="done"
            onSubmitEditing={() => {
              if (newSlot.trim()) setSlots((list) => [...list, newSlot.trim().slice(0, 16)].slice(0, 8));
              setNewSlot('');
            }} />
          {slots.length === 0 && title.toLowerCase().includes('pri') && (
            <Button small variant="ghost" title="Mettre les 5 prières" onPress={() => setSlots(prayers)} />
          )}
        </View>
      )}

      <ToggleRow label="Visible par mes amis" detail="Tes potes voient ta progression sur cet objectif" value={isPublic} onChange={setPublic} />

      {existing && !inChallenge && (
        <Button variant="danger" title="Supprimer l'objectif" icon="trash" onPress={() => Alert.alert('Supprimer ?', `« ${existing.title} » et son historique ne compteront plus.`, [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Supprimer', style: 'destructive', onPress: () => { session.deleteGoal(existing); router.back(); } },
        ])} />
      )}
    </Screen>
  );
}
