import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { AvatarBubble, Button, Card, EmptyState, IconButton, SectionTitle, StreakLabel, Text } from '@/components/ui';
import { HUNDRED, currentStats, hundredFromSummary } from '@/model/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Mes amis : demandes reçues, puis la liste (favoris en premier) avec leur journée. */
export default function Friends() {
  const t = useTheme();
  const session = useSession();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.color.bg }} contentContainerStyle={{ paddingTop: insets.top + t.space[3], padding: t.layout.screenPadding, gap: t.space[5], paddingBottom: t.space[12] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text variant="title1" style={{ flex: 1 }}>Amis</Text>
        <IconButton icon="person.badge.plus" label="Ajouter un ami" tone="accent" onPress={() => router.push('/add-friend')} />
      </View>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
        <AvatarBubble name={session.profile.displayName} colorIndex={session.profile.colorIndex} size={44} />
        <View style={{ flex: 1 }}>
          <Text variant="small" color="textMuted">Ton pseudo</Text>
          <Text variant="title3">@{session.profile.username}</Text>
        </View>
      </Card>

      {session.requests.length > 0 && (
        <View style={{ gap: t.space[3] }}>
          <SectionTitle title="Demandes reçues" />
          {session.requests.map((request) => (
            <Card key={request.id} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
              <AvatarBubble name={request.name} colorIndex={request.colorIndex} size={40} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">{request.name}</Text>
                <Text variant="small" color="textMuted">@{request.username}</Text>
              </View>
              <Button small title="Accepter" onPress={() => session.acceptRequest(request)} />
              <IconButton icon="xmark" label="Refuser" size={36} onPress={() => session.declineRequest(request)} />
            </Card>
          ))}
        </View>
      )}

      <View style={{ gap: t.space[3] }}>
        <SectionTitle title="Mes amis" trailing={<Text variant="small" color="textMuted">{session.friends.length}</Text>} />
        {session.friends.length === 0 && (
          <EmptyState title="Pas encore d'amis" message="Ajoute tes potes avec leur pseudo pour voir leur progression et vous motiver."
            action={<Button title="Ajouter un ami" icon="person.badge.plus" onPress={() => router.push('/add-friend')} />} />
        )}
        {session.friends.map((friend) => {
          const stats = currentStats(friend.stats);
          const hundred = friend.hundred ? hundredFromSummary(friend.hundred) : null;
          return (
            <Pressable key={friend.id} onPress={() => router.push({ pathname: '/friend/[id]', params: { id: friend.id } })}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
                <AvatarBubble name={friend.name} colorIndex={friend.colorIndex} size={44} ring={stats.todayRate >= 1 ? t.color.success : undefined} />
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>{friend.name}</Text>
                    {friend.isFavorite && <Icon name="star.fill" size={11} color={t.color.reward} />}
                  </View>
                  <Text variant="small" color="textMuted" numberOfLines={1}>
                    {stats.todayRate >= 1 ? 'Journée parfaite ✓' : `Aujourd'hui ${Math.round(stats.todayRate * 100)} %`}
                    {hundred && hundred.day >= 1 ? ` · J${Math.min(hundred.day, HUNDRED)}/100` : ''}
                  </Text>
                </View>
                <StreakLabel streak={stats.streak} />
                <Icon name="chevron.right" size={13} color={t.color.textMuted} />
              </Card>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
