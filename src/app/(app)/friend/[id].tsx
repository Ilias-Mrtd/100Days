import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { HundredGrid } from '@/charts';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { AvatarBubble, Button, Card, Field, GoalBadge, ProgressBar, StatTile, Text } from '@/components/ui';
import { startOfDay } from '@/lib/dates';
import { HUNDRED, currentStats, hundredFromSummary, progressOf } from '@/model/progress';
import { readable } from '@/store/auth';
import { sameTitle, useFriendProgress, useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** La fiche d'un ami : ses chiffres, son défi 100 jours, ses objectifs comparés aux miens. */
export default function FriendDetail() {
  const t = useTheme();
  const session = useSession();
  const { id } = useLocalSearchParams<{ id: string }>();
  const friend = session.friend(id);
  const progress = useFriendProgress(friend ? id : null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const today = startOfDay(new Date());

  if (!friend) {
    return <Screen title=""><Text color="textMuted">Cet ami n'est plus dans ta liste.</Text></Screen>;
  }
  const stats = currentStats(friend.stats);
  const hundred = friend.hundred ? hundredFromSummary(friend.hundred) : null;
  const myMatch = (goalTitle: string, challengeID?: string) =>
    session.goals.find((g) => (challengeID && g.challengeID === challengeID) || sameTitle(g.title, goalTitle));

  return (
    <Screen title={friend.name} trailing={
      <Pressable onPress={() => session.toggleFavorite(friend)} hitSlop={8} accessibilityLabel={friend.isFavorite ? 'Retirer des favoris' : 'Mettre en favori'}>
        <Icon name="star.fill" size={22} color={friend.isFavorite ? t.color.reward : t.color.border} />
      </Pressable>
    }>
      <View style={{ alignItems: 'center', gap: t.space[2] }}>
        <AvatarBubble name={friend.name} colorIndex={friend.colorIndex} size={84} />
        <Text variant="small" color="textMuted">@{friend.username}{friend.nickname ? ` · ${friend.realName}` : ''}</Text>
        <Button small title="Message" icon="bubble.left.and.bubble.right.fill" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: friend.id } })} />
      </View>

      <View style={{ flexDirection: 'row', gap: t.space[2] }}>
        <StatTile label="SÉRIE" value={String(stats.streak)} unit="j" />
        <StatTile label="AUJOURD'HUI" value={String(Math.round(stats.todayRate * 100))} unit="%" />
        <StatTile label="SEMAINE" value={String(stats.weekPoints)} unit="pts" />
      </View>

      {hundred && hundred.day >= 1 && (
        <Card style={{ gap: t.space[3] }}>
          <Text variant="label" style={{ color: t.color.accentText }}>DÉFI 100 JOURS</Text>
          <Text variant="title3">Jour {Math.min(hundred.day, HUNDRED)} · {hundred.successes} réussis · 🔥 {hundred.streak}</Text>
          <HundredGrid statuses={hundred.statuses} day={hundred.day} />
        </Card>
      )}

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">Ses objectifs</Text>
        {progress.failed && <Text variant="small" color="danger">Impossible de charger ses objectifs.</Text>}
        {progress.isLoaded && !progress.failed && progress.goals.length === 0 && (
          <Text variant="small" color="textMuted">{friend.name} n'a pas encore d'objectif visible.</Text>
        )}
        {progress.goals.map((goal) => {
          const theirs = progressOf(goal, today, progress.logs);
          const mine = myMatch(goal.title, goal.challengeID);
          const myProgress = mine ? session.progress(mine, today) : null;
          return (
            <Card key={goal.id} style={{ gap: t.space[3] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
                <GoalBadge icon={goal.icon} colorIndex={goal.colorIndex} size={36} done={theirs.done >= theirs.target} />
                <Text variant="bodyStrong" style={{ flex: 1 }}>{goal.title}</Text>
                <Text variant="small" color="textMuted">{goal.period === 'day' ? "aujourd'hui" : 'cette semaine'}</Text>
              </View>
              <CompareLine label={friend.name} done={theirs.done} target={theirs.target} color={t.color.duo} />
              {myProgress && <CompareLine label="Moi" done={myProgress.done} target={myProgress.target} color={t.color.accent} />}
            </Card>
          );
        })}
        {progress.goals.length > 0 && <Text variant="small" color="textMuted">Quand tu as le même objectif, ton avancement s'affiche à côté.</Text>}
      </View>

      <View style={{ gap: t.space[2] }}>
        {renaming !== null ? (
          <>
            <Field label="SURNOM (VISIBLE QUE PAR TOI)" value={renaming} onChangeText={setRenaming} placeholder={friend.realName} autoFocus maxLength={30} />
            <Button small title="Enregistrer" onPress={() => { session.rename(friend, renaming); setRenaming(null); }} />
          </>
        ) : (
          <Button variant="ghost" title="Donner un surnom" icon="pencil" onPress={() => setRenaming(friend.nickname ?? '')} />
        )}
        <Button variant="danger" title="Retirer des amis" onPress={() => Alert.alert(`Retirer ${friend.name} ?`, 'Vous ne verrez plus vos objectifs. Pour redevenir amis, il faudra renvoyer une demande.', [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Retirer', style: 'destructive', onPress: () => session.removeFriend(friend).then(() => router.back()).catch((e) => Alert.alert('Oups', readable(e))) },
        ])} />
      </View>
    </Screen>
  );
}

function CompareLine({ label, done, target, color }: { label: string; done: number; target: number; color: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="small" color="textMuted" numberOfLines={1}>{label}</Text>
        <Text variant="small" style={{ fontVariant: ['tabular-nums'], fontFamily: t.type.bodyStrong.fontFamily }}>{done}/{target}</Text>
      </View>
      <ProgressBar value={done / target} color={color} height={6} />
    </View>
  );
}
