import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Icon } from '@/components/Icon';
import { AvatarBubble, Button, Field, Text } from '@/components/ui';
import { Palette } from '@/model/catalog';
import { Username, availabilityMessage, readable, useAuth, type Availability } from '@/store/auth';
import { useTheme } from '@/theme';

/** Après l'inscription : prénom, pseudo unique, couleur. */
export default function ProfileSetup() {
  const t = useTheme();
  const auth = useAuth();
  const [name, setName] = useState(auth.suggestedName());
  const [username, setUsername] = useState('');
  const [colorIndex, setColorIndex] = useState(() => Math.floor(Math.random() * Palette.colors.length));
  const [availability, setAvailability] = useState<Availability>('idle');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    const timer = setTimeout(() => auth.checkAvailability(username).then(setAvailability), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const normalized = Username.normalize(username);
  return (
    <Screen back="none" title="Ton profil" trailing={<Button small variant="ghost" title="Annuler" onPress={auth.signOut} />}>
      <View style={{ alignItems: 'center', gap: t.space[2] }}>
        <AvatarBubble name={name || '?'} colorIndex={colorIndex} size={88} />
        <Text variant="small" color="textMuted">Tes potes te trouveront grâce à ton pseudo.</Text>
      </View>

      <Field label="PRÉNOM" value={name} onChangeText={setName} placeholder="Ton prénom" textContentType="givenName" autoCorrect={false} />
      <View style={{ gap: t.space[2] }}>
        <Field label="PSEUDO" prefix="@" value={username} onChangeText={(v) => { setUsername(v.toLowerCase()); setAvailability(v ? 'checking' : 'idle'); }} placeholder="pseudo"
          autoCapitalize="none" autoCorrect={false}
          trailing={availability === 'available' ? <Icon name="checkmark" size={16} color={t.color.successText} /> : null} />
        <Text variant="small" color={availability === 'taken' || availability === 'invalid' ? 'danger' : availability === 'available' ? 'successText' : 'textMuted'}>
          {availabilityMessage(availability === 'checking' ? 'idle' : availability, normalized)}
        </Text>
      </View>

      <View style={{ gap: t.space[2] }}>
        <Text variant="label" color="textMuted">COULEUR</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[3] }}>
          {Palette.colors.map((hex, index) => (
            <Pressable key={hex} onPress={() => setColorIndex(index)} accessibilityLabel={`Couleur ${index + 1}`}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: hex, borderWidth: 3, borderColor: index === colorIndex ? t.color.text : 'transparent' }} />
          ))}
        </View>
      </View>

      {error && <Text variant="small" color="danger">{error}</Text>}
      <Button title="C'est parti" loading={busy} disabled={!name.trim() || availability !== 'available'}
        onPress={async () => {
          setBusy(true);
          setError(null);
          try {
            await auth.createProfile(username, name, colorIndex);
          } catch (e) {
            setError(readable(e));
          } finally {
            setBusy(false);
          }
        }} />
    </Screen>
  );
}
