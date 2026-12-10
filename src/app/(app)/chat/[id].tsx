import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { AvatarBubble, IconButton, Text } from '@/components/ui';
import { Format } from '@/lib/dates';
import { Notifier } from '@/lib/notifier';
import { NUDGE_KIND, type ChatMessage } from '@/model/types';
import { Chat, useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Discussion avec un ami. */
export default function ChatScreen() {
  const t = useTheme();
  const session = useSession();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const friend = session.friend(id);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const list = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    Notifier.setCurrentChat(id);
    Notifier.clear(id);
    const off = Chat.listen(session.uid, id, setMessages);
    return () => {
      off();
      Notifier.setCurrentChat(null);
    };
  }, [id, session.uid]);

  const reversed = [...messages].reverse();
  const send = () => {
    const value = text;
    setText('');
    Chat.send(value, session.uid, id).catch(() => setText(value));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.color.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + t.space[1], paddingHorizontal: t.space[4], paddingBottom: t.space[2], flexDirection: 'row', alignItems: 'center', gap: t.space[3], borderBottomWidth: 1, borderBottomColor: t.color.border }}>
        <IconButton icon="chevron.left" label="Retour" onPress={() => router.back()} />
        <Pressable disabled={!friend} onPress={() => router.push({ pathname: '/friend/[id]', params: { id } })} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[2], flex: 1 }}>
          <AvatarBubble name={friend?.name ?? '?'} colorIndex={friend?.colorIndex ?? 0} size={36} />
          <Text variant="title3" numberOfLines={1} style={{ flex: 1 }}>{friend?.name ?? 'Discussion'}</Text>
        </Pressable>
      </View>

      <FlatList
        ref={list}
        inverted
        data={reversed}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: t.space[4], gap: 6 }}
        keyboardDismissMode="interactive"
        ListFooterComponent={messages.length === 0 ? (
          <Text variant="small" color="textMuted" style={{ textAlign: 'center', marginBottom: t.space[6] }}>
            Écris-lui un premier message ou relance-le avec 👊
          </Text>
        ) : undefined}
        renderItem={({ item, index }) => {
          const mine = item.senderID === session.uid;
          const older = reversed[index + 1];
          const showDate = !older || item.date.getTime() - older.date.getTime() > 30 * 60_000;
          const nudge = item.kind === NUDGE_KIND;
          return (
            <View>
              {showDate && <Text variant="micro" color="textMuted" style={{ textAlign: 'center', marginVertical: t.space[2] }}>{Format.separator(item.date).toUpperCase()}</Text>}
              <View style={{
                alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9,
                borderRadius: 20, borderBottomRightRadius: mine ? 6 : 20, borderBottomLeftRadius: mine ? 20 : 6,
                backgroundColor: nudge ? t.color.rewardSoft : mine ? t.color.accent : t.color.surface,
                borderWidth: nudge ? 1 : 0, borderColor: t.color.reward, opacity: item.isPending ? 0.6 : 1,
              }}>
                <Text variant="body" style={{ color: nudge ? t.color.rewardText : mine ? t.color.textOnAccent : t.color.text, fontFamily: nudge ? t.type.bodyStrong.fontFamily : undefined }}>{item.text}</Text>
              </View>
            </View>
          );
        }}
      />

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: t.space[2], paddingHorizontal: t.space[3], paddingTop: t.space[2], paddingBottom: insets.bottom + t.space[2], borderTopWidth: 1, borderTopColor: t.color.border }}>
        <TextInput value={text} onChangeText={setText} placeholder="Message" placeholderTextColor={t.color.textMuted} multiline maxLength={2000}
          style={[t.type.body as TextStyle, { flex: 1, color: t.color.text, backgroundColor: t.color.surface, borderRadius: 20, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10, maxHeight: 120, borderWidth: 1, borderColor: t.color.border }]} />
        <Pressable onPress={send} disabled={!text.trim()} accessibilityLabel="Envoyer"
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: text.trim() ? t.color.accent : t.color.bgSunken, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrow.up" size={18} color={text.trim() ? t.color.textOnAccent : t.color.textMuted} weight="bold" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
