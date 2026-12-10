import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { Palette } from '@/model/catalog';
import type { Goal } from '@/model/types';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';
import { Icon } from './Icon';
import { GoalBadge, ProgressRing, Text } from './ui';

/** Un objectif à valider : case à cocher, compteur (+1), ou étapes nommées (ex. les 5 prières). */
export function GoalCard({ goal, date, locked = false }: { goal: Goal; date: Date; locked?: boolean }) {
  const t = useTheme();
  const session = useSession();
  const { done, target } = session.progress(goal, date);
  const isDone = done >= target;
  const color = Palette.color(goal.colorIndex);
  const hasSlots = goal.slots.length > 0;
  const wasDone = useRef(isDone);

  useEffect(() => {
    if (isDone && !wasDone.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    wasDone.current = isDone;
  }, [isDone]);

  const subtitle = goal.period === 'day'
    ? target === 1 ? (isDone ? 'Fait ✓' : 'À faire') : `${done}/${target}`
    : `${done}/${target} cette semaine`;

  const checkbox = goal.period === 'day' && target === 1;

  return (
    <Pressable
      onLongPress={() => router.push({ pathname: '/goal-editor', params: { id: goal.id } })}
      delayLongPress={350}
      style={{
        backgroundColor: t.color.surface, borderRadius: t.radius.lg, padding: t.space[3], gap: t.space[3],
        borderWidth: 1.5, borderColor: isDone ? t.color.success : t.mode === 'dark' ? 'transparent' : t.color.border,
        opacity: locked ? 0.55 : 1,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
        <GoalBadge icon={goal.icon} colorIndex={goal.colorIndex} size={40} done={isDone} />
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>{goal.title}</Text>
            {!goal.isPublic && <Icon name="lock.fill" size={11} color={t.color.textMuted} />}
          </View>
          <Text variant="small" color="textMuted" style={{ fontVariant: ['tabular-nums'] }}>{subtitle}</Text>
        </View>

        {goal.challengeID && (
          <Pressable
            accessibilityLabel="Relancer mes potes"
            onPress={() => router.push({ pathname: '/nudge', params: { challenge: goal.challengeID! } })}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.color.bgSunken, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text>👊</Text>
          </Pressable>
        )}

        {!hasSlots && (
          <Pressable
            disabled={locked}
            hitSlop={8}
            accessibilityLabel={checkbox ? (isDone ? 'Marquer comme non fait' : 'Marquer comme fait') : 'Ajouter 1'}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              session.add(checkbox && isDone ? -1 : 1, goal, date);
            }}
            onLongPress={() => {
              if (!checkbox && done > 0) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                session.add(-1, goal, date);
              }
            }}
          >
            {checkbox ? (
              <View style={{
                width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
                backgroundColor: isDone ? t.color.success : 'transparent', borderWidth: isDone ? 0 : 2, borderColor: t.color.borderStrong,
              }}>
                {isDone && <Icon name="checkmark" size={16} color={t.brand.ink} weight="bold" />}
              </View>
            ) : (
              <View style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ position: 'absolute' }}>
                  <ProgressRing value={done / target} size={38} stroke={3} color={isDone ? t.color.success : color} />
                </View>
                <Icon name={isDone ? 'checkmark' : 'plus'} size={15} color={isDone ? t.color.successText : t.color.text} weight="bold" />
              </View>
            )}
          </Pressable>
        )}
      </View>

      {hasSlots && (
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {goal.slots.map((slot, index) => {
            const on = session.checked(goal, date).has(index);
            return (
              <Pressable
                key={index}
                disabled={locked}
                accessibilityLabel={`${slot} ${on ? 'fait' : 'à faire'}`}
                onPress={() => {
                  Haptics.selectionAsync();
                  session.toggleSlot(index, goal, date);
                }}
                style={{
                  flex: 1, paddingVertical: 8, borderRadius: t.radius.pill, alignItems: 'center',
                  backgroundColor: on ? t.color.success : t.color.bgSunken,
                }}
              >
                <Text variant="label" numberOfLines={1} adjustsFontSizeToFit
                  style={{ color: on ? t.brand.ink : t.color.textMuted, letterSpacing: 0.3 }}>{slot}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </Pressable>
  );
}
