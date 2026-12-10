import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvatarBubble, Button, EmptyState, Text } from '@/components/ui';
import { Format } from '@/lib/dates';
import { isUnread, otherMember, useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Discussions avec mes amis (les plus récentes en haut), puis les amis sans discussion. */
export default function Messages() {
  const t = useTheme();
  const session = useSession();
  const insets = useSafeAreaInsets();
  const rows = session.conversations
    .map((c) => ({ c, friend: session.friend(otherMember(c, session.uid)) }))
    .filter((r) => r.friend);
  const withChat = new Set(rows.map((r) => r.friend!.id));
  const others = session.friends.filter((f) => !withChat.has(f.id));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.color.bg }} contentContainerStyle={{ paddingTop: insets.top + t.space[3], padding: t.layout.screenPadding, gap: t.space[4], paddingBottom: t.space[12] }}>
      <Text variant="title1">Messages</Text>
      {session.friends.length === 0 && (
        <EmptyState title="Personne à qui écrire" message="Ajoute des amis pour discuter et vous relancer 👊"
          action={<Button title="Ajouter un ami" onPress={() => router.push('/add-friend')} />} />
      )}
      <View>
        {rows.map(({ c, friend }) => {
          const unread = isUnread(c, session.uid);
          const mine = c.lastSender === session.uid;
          return (
            <Pressable key={c.id} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: friend!.id } })}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: t.space[3], paddingVertical: t.space[3], opacity: pressed ? 0.7 : 1, borderBottomWidth: 1, borderBottomColor: t.color.border })}>
              <AvatarBubble name={friend!.name} colorIndex={friend!.colorIndex} size={48} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>{friend!.name}</Text>
                  <Text variant="small" color={unread ? 'accentText' : 'textMuted'}>{Format.listDate(c.lastAt)}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[2] }}>
                  <Text variant="small" color={unread ? 'text' : 'textMuted'} numberOfLines={1} style={{ flex: 1, fontFamily: unread ? t.type.bodyStrong.fontFamily : undefined }}>
                    {mine ? 'Toi : ' : ''}{c.lastMessage}
                  </Text>
                  {unread && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.color.accent }} />}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
      {others.length > 0 && (
        <View style={{ gap: t.space[2] }}>
          <Text variant="label" color="textMuted">DÉMARRER UNE DISCUSSION</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.space[4] }}>
            {others.map((f) => (
              <Pressable key={f.id} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: f.id } })} style={{ alignItems: 'center', gap: 6, width: 64 }}>
                <AvatarBubble name={f.name} colorIndex={f.colorIndex} size={52} />
                <Text variant="small" numberOfLines={1}>{f.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );
}
