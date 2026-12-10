import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Button, Field, Segmented, Text } from '@/components/ui';
import { Cancelled, readable, useAuth } from '@/store/auth';
import { useTheme } from '@/theme';

/** Connexion / inscription : Google ou e-mail. */
export default function AuthScreen() {
  const t = useTheme();
  const auth = useAuth();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'signIn' | 'signUp'>(params.mode === 'signUp' ? 'signUp' : 'signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState<'google' | 'email' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: 'google' | 'email', action: () => Promise<void>) => {
    setError(null);
    setBusy(kind);
    try {
      await action();
    } catch (e) {
      if (!(e instanceof Cancelled)) setError(readable(e));
    } finally {
      setBusy(null);
    }
  };

  const canSubmit = email.includes('@') && password.length >= 6 && (mode === 'signIn' || confirmation.length >= 6);

  return (
    <Screen back="close" title={mode === 'signUp' ? 'Créer un compte' : 'Connexion'}>
      <Segmented value={mode} onChange={setMode} options={[{ value: 'signIn', label: 'Connexion' }, { value: 'signUp', label: 'Inscription' }]} />

      <Button title="Continuer avec Google" variant="secondary" icon="person.crop.circle" loading={busy === 'google'}
        onPress={() => run('google', auth.signInWithGoogle)} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
        <View style={{ flex: 1, height: 1, backgroundColor: t.color.border }} />
        <Text variant="small" color="textMuted">ou avec ton e-mail</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: t.color.border }} />
      </View>

      <View style={{ gap: t.space[3] }}>
        <Field label="E-MAIL" value={email} onChangeText={setEmail} placeholder="toi@exemple.fr" autoCapitalize="none"
          autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
        <Field label="MOT DE PASSE" value={password} onChangeText={setPassword} placeholder="6 caractères minimum" secureTextEntry
          textContentType={mode === 'signUp' ? 'newPassword' : 'password'} />
        {mode === 'signUp' && (
          <Field label="CONFIRMATION" value={confirmation} onChangeText={setConfirmation} placeholder="Confirme le mot de passe" secureTextEntry textContentType="newPassword" />
        )}
      </View>

      {error && <Text variant="small" color="danger">{error}</Text>}

      <Button title={mode === 'signUp' ? 'Créer mon compte' : 'Se connecter'} disabled={!canSubmit} loading={busy === 'email'}
        onPress={() => run('email', () => mode === 'signUp' ? auth.signUp(email, password, confirmation) : auth.signIn(email, password))} />

      {mode === 'signIn' && (
        <Pressable onPress={() => {
          if (!email.includes('@')) {
            setError("Entre ton e-mail au-dessus, puis touche « Mot de passe oublié ».");
            return;
          }
          auth.resetPassword(email)
            .then(() => Alert.alert('E-mail envoyé', 'Regarde ta boîte mail pour choisir un nouveau mot de passe.'))
            .catch((e) => setError(readable(e)));
        }}>
          <Text variant="small" color="textMuted" style={{ textAlign: 'center', textDecorationLine: 'underline' }}>Mot de passe oublié ?</Text>
        </Pressable>
      )}
    </Screen>
  );
}
