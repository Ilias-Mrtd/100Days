import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Format, dayKey } from '@/lib/dates';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';
import { Icon } from './Icon';
import { SectionTitle, Text } from './ui';

/** Les tâches ponctuelles d'un jour : à cocher, toucher pour modifier. */
export function TaskSection({ date, title = 'Agenda' }: { date: Date; title?: string }) {
  const t = useTheme();
  const session = useSession();
  const tasks = session.tasksOn(date);
  const done = tasks.filter((task) => task.isDone).length;

  return (
    <View style={{ gap: t.space[3] }}>
      <SectionTitle title={title} trailing={
        <Pressable hitSlop={8} onPress={() => router.push({ pathname: '/task-editor', params: { day: dayKey(date) } })}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name="plus" size={13} color={t.color.accentText} />
          <Text variant="small" style={{ color: t.color.accentText, fontFamily: t.type.bodyStrong.fontFamily }}>Tâche</Text>
        </Pressable>
      } />
      {tasks.length === 0 ? (
        <Text variant="small" color="textMuted">Rien de prévu. Ajoute un rendez-vous, une révision, une course…</Text>
      ) : (
        <View style={{ backgroundColor: t.color.surface, borderRadius: t.radius.lg, borderWidth: t.mode === 'dark' ? 0 : 1, borderColor: t.color.border }}>
          {tasks.map((task, index) => (
            <Pressable key={task.id}
              onPress={() => router.push({ pathname: '/task-editor', params: { id: task.id } })}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3],
                borderTopWidth: index === 0 ? 0 : 1, borderTopColor: t.color.border,
              }}>
              <Pressable hitSlop={10} accessibilityLabel={task.isDone ? 'Marquer comme non faite' : 'Marquer comme faite'}
                onPress={() => {
                  Haptics.selectionAsync();
                  session.toggleTask(task);
                }}>
                <View style={{
                  width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: task.isDone ? t.color.success : 'transparent', borderWidth: task.isDone ? 0 : 2, borderColor: t.color.borderStrong,
                }}>
                  {task.isDone && <Icon name="checkmark" size={13} color={t.brand.ink} weight="bold" />}
                </View>
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" color={task.isDone ? 'textMuted' : 'text'}
                  style={task.isDone ? { textDecorationLine: 'line-through' } : undefined} numberOfLines={1}>{task.title}</Text>
                {task.notes ? <Text variant="small" color="textMuted" numberOfLines={1}>{task.notes}</Text> : null}
              </View>
              {task.time && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  {task.remind && <Icon name="bell.fill" size={11} color={t.color.textMuted} />}
                  <Text variant="small" color="textMuted" style={{ fontVariant: ['tabular-nums'] }}>{Format.time(task.time)}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      )}
      {tasks.length > 0 && done === tasks.length && (
        <Text variant="small" color="successText">Tout est fait pour {Format.dayTitle(date).toLowerCase()} ✓</Text>
      )}
    </View>
  );
}
