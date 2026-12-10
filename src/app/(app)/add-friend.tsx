import { router } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { Screen } from '@/components/Screen';
import { Button, Field, Text } from '@/components/ui';
import { readable } from '@/store/auth';
import { useSession } from '@/store/session';

/** Ajouter un ami avec son pseudo. */
export default function AddFriend() {
  const session = useSession();
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const send = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await session.addFriend(username);
      setMessage({ ok: true, text: result === 'added' ? 'Vous êtes maintenant amis 🎉' : 'Demande envoyée ✓' });
      setUsername('');
      if (result === 'added') setTimeout(() => router.back(), 900);
    } catch (e) {
      setMessage({ ok: false, text: readable(e) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen back="close" title="Ajouter un ami">
      <Field label="SON PSEUDO" prefix="@" value={username} onChangeText={(v) => setUsername(v.toLowerCase())} placeholder="pseudo"
        autoCapitalize="none" autoCorrect={false} autoFocus returnKeyType="send" onSubmitEditing={send} />
      {message && <Text variant="small" color={message.ok ? 'successText' : 'danger'}>{message.text}</Text>}
      <Button title="Envoyer la demande" disabled={!username.trim()} loading={busy} onPress={send} />
      <Text variant="small" color="textMuted">Ton pseudo à toi : @{session.profile.username}</Text>
      <Button variant="ghost" title="Partager mon pseudo" icon="arrow.up" onPress={() => Share.share({ message: `Ajoute-moi sur RiseUp : @${session.profile.username} 💪` })} />
    </Screen>
  );
}
