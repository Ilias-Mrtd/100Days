import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { AvatarBubble, Button, Text } from '@/components/ui';
import { dayKey, startOfDay, week } from '@/lib/dates';
import { readable } from '@/store/auth';
import { Chat, useChallengeRoom, useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Qui a fait l'objectif commun, et un bouton 👊 pour relancer les autres. */
export default function Nudge() {
  const t = useTheme();
  const session = useSession();
  const { challenge: id } = useLocalSearchParams<{ challenge: string }>();
  const challenge = session.challenges.find((c) => c.id === id);
  const room = useChallengeRoom(id);
  const [sent, setSent] = useState<Record<string, string>>({});
  if (!challenge) return null;
  const today = startOfDay(new Date());
  const count = (counts: Record<string, number>) => challenge.period === 'day'
    ? counts[dayKey(today)] ?? 0 : week(today).reduce((s, d) => s + (counts[dayKey(d)] ?? 0), 0);
  const others = room.entries.filter((e) => e.id !== session.uid);

  return (
    <ScrollView style={{ backgroundColor: t.color.bg }} contentContainerStyle={{ padding: t.layout.screenPadding, gap: t.space[3] }}>
      <Text variant="title2">{challenge.title}</Text>
      {room.isLoaded && others.length === 0 && <Text variant="small" color="textMuted">Personne d'autre n'a encore rejoint ce défi.</Text>}
      {others.map((entry) => {
        const friend = session.friend(entry.id);
        const done = count(entry.counts) >= challenge.target;
        return (
          <View key={entry.id} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3], borderRadius: t.radius.md, backgroundColor: t.color.surface }}>
            <AvatarBubble name={friend?.name ?? entry.name} colorIndex={entry.colorIndex} size={38} />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{friend?.name ?? entry.name}</Text>
              <Text variant="small" color={done ? 'successText' : 'textMuted'}>{sent[entry.id] ?? (done ? 'Fait ✓' : 'Pas encore')}</Text>
            </View>
            {!done && friend && (
              <Button small title="👊 Relancer" onPress={async () => {
                try {
                  await Chat.nudge(session.uid, friend.id, challenge.title);
                  setSent((s) => ({ ...s, [entry.id]: 'Relancé 👊' }));
                } catch (e) {
                  setSent((s) => ({ ...s, [entry.id]: readable(e) }));
                }
              }} />
            )}
          </View>
        );
      })}
      <Text variant="small" color="textMuted">Ton pote reçoit un message 👊 dans votre discussion.</Text>
    </ScrollView>
  );
}
