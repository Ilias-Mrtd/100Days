import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Button, Field, Text, ToggleRow } from '@/components/ui';
import { dayKey, fromKey, todayKey } from '@/lib/dates';
import type { TaskItem } from '@/model/types';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Créer ou modifier une tâche de l'agenda. */
export default function TaskEditor() {
  const t = useTheme();
  const session = useSession();
  const params = useLocalSearchParams<{ id?: string; day?: string }>();
  const existing = params.id ? session.tasks.find((task) => task.id === params.id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [day, setDay] = useState(fromKey(existing?.day ?? params.day ?? todayKey()));
  const [hasTime, setHasTime] = useState(!!existing?.time);
  const [time, setTime] = useState(existing?.time ?? new Date(new Date().setHours(new Date().getHours() + 1, 0, 0, 0)));
  const [remind, setRemind] = useState(existing?.remind ?? true);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const task: TaskItem = {
      id: existing?.id ?? session.newID('tasks'),
      title: title.trim(), notes: notes.trim(), day: dayKey(day),
      time: hasTime ? time : null, remind: hasTime && remind, isDone: existing?.isDone ?? false,
    };
    try {
      await session.saveTask(task);
      router.back();
    } catch {
      setBusy(false);
      Alert.alert('Oups', "La tâche n'a pas pu être enregistrée.");
    }
  };

  return (
    <Screen back="close" title={existing ? 'Modifier la tâche' : 'Nouvelle tâche'}
      footer={<Button title="Enregistrer" disabled={!title.trim()} loading={busy} onPress={save} />}>
      <Field label="TÂCHE" value={title} onChangeText={setTitle} placeholder="Ex. Rendez-vous dentiste" maxLength={80} autoFocus={!existing} />
      <Field label="NOTES" value={notes} onChangeText={setNotes} placeholder="Optionnel" multiline maxLength={300} />

      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">JOUR</Text>
        <DateTimePicker value={day} mode="date" display="inline" locale="fr-FR" accentColor={t.brand.orange}
          themeVariant={t.mode} onChange={(_, value) => value && setDay(value)} />
      </View>

      <ToggleRow label="À une heure précise" value={hasTime} onChange={setHasTime} />
      {hasTime && (
        <>
          <View style={{ alignItems: 'flex-start' }}>
            <DateTimePicker value={time} mode="time" display="compact" locale="fr-FR" accentColor={t.brand.orange}
              themeVariant={t.mode} onChange={(_, value) => value && setTime(value)} />
          </View>
          <ToggleRow label="Me le rappeler" detail="Notification à l'heure de la tâche" value={remind} onChange={setRemind} />
        </>
      )}

      {existing && (
        <Button variant="danger" title="Supprimer la tâche" icon="trash" onPress={() => {
          session.deleteTask(existing);
          router.back();
        }} />
      )}
    </Screen>
  );
}
