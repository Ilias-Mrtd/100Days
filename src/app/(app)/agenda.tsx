import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { GoalCard } from '@/components/GoalCard';
import { Screen } from '@/components/Screen';
import { TaskSection } from '@/components/TaskSection';
import { IconButton, SectionTitle, Text } from '@/components/ui';
import { Format, Weekday, addDays, dayKey, isSameDay, startOfDay, week } from '@/lib/dates';
import { applies, dayRate } from '@/model/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Agenda : la semaine, les objectifs et les tâches du jour choisi. */
export default function Agenda() {
  const t = useTheme();
  const session = useSession();
  const today = startOfDay(new Date());
  const [selected, setSelected] = useState(today);
  const days = week(selected);
  const future = selected > today;
  const goals = session.goals.filter((g) => applies(g, selected));
  const monthTitle = Format.longDate(selected).split(' ').slice(2).join(' ');

  return (
    <Screen title="Agenda" trailing={!isSameDay(selected, today) ? (
      <Pressable onPress={() => setSelected(today)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: t.radius.pill, backgroundColor: t.color.surface }}>
        <Text variant="small" style={{ fontFamily: t.type.bodyStrong.fontFamily }}>Aujourd'hui</Text>
      </Pressable>
    ) : null}>
      <View style={{ gap: t.space[3] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[2] }}>
          <Text variant="label" color="textMuted" style={{ flex: 1 }}>{monthTitle.toUpperCase()}</Text>
          <IconButton icon="chevron.left" label="Semaine précédente" size={34} onPress={() => setSelected(addDays(selected, -7))} />
          <IconButton icon="chevron.right" label="Semaine suivante" size={34} onPress={() => setSelected(addDays(selected, 7))} />
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {days.map((day) => {
            const on = isSameDay(day, selected);
            const isToday = isSameDay(day, today);
            const rate = day <= today ? dayRate(day, session.goals, session.logs) : null;
            const hasTasks = session.tasks.some((task) => task.day === dayKey(day) && !task.isDone);
            return (
              <Pressable key={day.toISOString()} onPress={() => setSelected(day)} accessibilityLabel={Format.longDate(day)}
                style={{ flex: 1, paddingVertical: 10, borderRadius: t.radius.md, alignItems: 'center', gap: 4,
                  backgroundColor: on ? t.color.surfaceInverse : t.color.surface, borderWidth: isToday && !on ? 1.5 : 0, borderColor: t.color.accent }}>
                <Text variant="micro" style={{ color: on ? t.color.textOnInverse : t.color.textMuted }}>{Weekday.letters[day.getDay() + 1]}</Text>
                <Text variant="bodyStrong" style={{ color: on ? t.color.textOnInverse : t.color.text, fontVariant: ['tabular-nums'] }}>{day.getDate()}</Text>
                <View style={{ flexDirection: 'row', gap: 2, height: 6 }}>
                  {rate !== null && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: rate >= 1 ? t.color.success : rate > 0 ? t.color.reward : t.color.border }} />}
                  {hasTasks && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.color.accent }} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: t.space[3] }}>
        <SectionTitle title={Format.dayTitle(selected)} />
        {future && goals.length > 0 && <Text variant="small" color="textMuted">Tu pourras cocher ces objectifs le jour J.</Text>}
        {goals.length === 0 && <Text variant="small" color="textMuted">Aucun objectif ce jour-là.</Text>}
        {goals.map((goal) => <GoalCard key={goal.id} goal={goal} date={selected} locked={future} />)}
      </View>

      <TaskSection date={selected} title="Tâches" />
    </Screen>
  );
}
