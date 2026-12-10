import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { AvatarBubble, Button, Card, GoalBadge, ProgressBar, StreakLabel, Text } from '@/components/ui';
import { dayKey, startOfDay, week } from '@/lib/dates';
import { useChallengeRoom, useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Un défi commun : qui avance, inviter, quitter. */
export default function ChallengeDetail() {
  const t = useTheme();
  const session = useSession();
  const { id } = useLocalSearchParams<{ id: string }>();
  const challenge = session.challenges.find((c) => c.id === id);
  const room = useChallengeRoom(id);
  const [inviting, setInviting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  if (!challenge) return <Screen title="Défi"><Text color="textMuted">Ce défi n'existe plus.</Text></Screen>;

  const today = startOfDay(new Date());
  const periodCount = (counts: Record<string, number>) => challenge.period === 'day'
    ? counts[dayKey(today)] ?? 0
    : week(today).reduce((sum, d) => sum + (counts[dayKey(d)] ?? 0), 0);
  const entries = [...room.entries].sort((a, b) => b.streak - a.streak || periodCount(b.counts) - periodCount(a.counts));
  const invitable = session.friends.filter((f) => !challenge.members.includes(f.id) && !challenge.invited.includes(f.id));

  return (
    <Screen title={challenge.title}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
        <GoalBadge icon={challenge.icon} colorIndex={challenge.colorIndex} size={52} />
        <View style={{ flex: 1 }}>
          <Text variant="title3">{challenge.title}</Text>
          <Text variant="small" color="textMuted">
            {challenge.slots.length ? challenge.slots.join(' · ') : `${challenge.target} ${challenge.period === 'day' ? 'par jour' : 'par semaine'}`} · lancé par {challenge.owner === session.uid ? 'toi' : challenge.ownerName}
          </Text>
        </View>
      </Card>

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">{challenge.period === 'day' ? "Aujourd'hui" : 'Cette semaine'}</Text>
        {entries.map((entry, index) => {
          const done = periodCount(entry.counts);
          const me = entry.id === session.uid;
          const friend = session.friend(entry.id);
          return (
            <Card key={entry.id} style={{ gap: t.space[2], borderWidth: me ? 1.5 : undefined, borderColor: me ? t.color.accent : undefined }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
                <Text variant="numberM" style={{ width: 26, color: index === 0 ? t.color.rewardText : t.color.textMuted }}>{index + 1}</Text>
                <AvatarBubble name={friend?.name ?? entry.name} colorIndex={entry.colorIndex} size={36} />
                <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>{me ? 'Moi' : friend?.name ?? entry.name}</Text>
                <StreakLabel streak={entry.streak} />
                <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>{done}/{challenge.target}</Text>
              </View>
              <ProgressBar value={done / challenge.target} color={done >= challenge.target ? t.color.success : me ? t.color.accent : t.color.duo} height={6} />
            </Card>
          );
        })}
        {room.isLoaded && entries.length < 2 && <Text variant="small" color="textMuted">Personne d'autre n'a encore rejoint ce défi.</Text>}
        <Button variant="secondary" title="Relancer mes potes 👊" onPress={() => router.push({ pathname: '/nudge', params: { challenge: challenge.id } })} />
      </View>

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">Inviter</Text>
        {invitable.length === 0 ? (
          <Text variant="small" color="textMuted">Tous tes amis sont déjà dans ce défi (ou invités).</Text>
        ) : inviting ? (
          <>
            {invitable.map((f) => {
              const on = picked.includes(f.id);
              return (
                <Pressable key={f.id} onPress={() => setPicked((p) => on ? p.filter((x) => x !== f.id) : [...p, f.id])}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3], borderRadius: t.radius.md, backgroundColor: on ? t.color.accentSoft : t.color.surface }}>
                  <AvatarBubble name={f.name} colorIndex={f.colorIndex} size={34} />
                  <Text variant="bodyStrong" style={{ flex: 1 }}>{f.name}</Text>
                  {on && <Icon name="checkmark" size={16} color={t.color.accentText} />}
                </Pressable>
              );
            })}
            <Button title={`Inviter (${picked.length})`} disabled={!picked.length} onPress={async () => {
              await session.inviteToChallenge(picked, challenge);
              setPicked([]);
              setInviting(false);
            }} />
          </>
        ) : (
          <Button variant="ghost" title="Inviter des amis" icon="person.badge.plus" onPress={() => setInviting(true)} />
        )}
        {challenge.invited.length > 0 && (
          <Text variant="small" color="textMuted">En attente : {challenge.invited.map((uid) => session.friend(uid)?.name ?? '…').join(', ')}</Text>
        )}
      </View>

      <Button variant="danger" title={challenge.owner === session.uid ? 'Supprimer le défi' : 'Quitter le défi'} onPress={() =>
        Alert.alert(challenge.owner === session.uid ? 'Supprimer le défi ?' : 'Quitter le défi ?', challenge.owner === session.uid ? 'Le défi sera supprimé pour tout le monde.' : "L'objectif lié sera retiré de tes objectifs.", [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Confirmer', style: 'destructive', onPress: async () => { await session.leaveChallenge(challenge); router.back(); } },
        ])} />
    </Screen>
  );
}
