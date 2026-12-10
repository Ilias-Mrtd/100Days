import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { AvatarBubble, Button, Card, Field, Segmented, Text } from '@/components/ui';
import { Palette, badges } from '@/model/catalog';
import { availabilityMessage, readable, useAuth, type Availability } from '@/store/auth';
import { useSession } from '@/store/session';
import { useAppearance } from '@/theme';

/** Mon compte : profil, perso, badges, apparence, sécurité. */
export default function Account() {
  const { theme: t, appearance, setAppearance } = useAppearance();
  const auth = useAuth();
  const session = useSession();
  const profile = session.profile;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.displayName);
  const [username, setUsername] = useState(profile.username);
  const [colorIndex, setColorIndex] = useState(profile.colorIndex);
  const [availability, setAvailability] = useState<Availability>('unchanged');
  const [security, setSecurity] = useState<'email' | 'password' | null>(null);
  const [fields, setFields] = useState({ email: '', current: '', next: '', confirmation: '' });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    const timer = setTimeout(() => auth.checkAvailability(username, profile.username).then(setAvailability), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, editing]);

  const run = async (action: () => Promise<void>, ok: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ ok: true, text: ok });
      return true;
    } catch (e) {
      setMessage({ ok: false, text: readable(e) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const list = badges(session.stats, session.challenges.length > 0, session.hundred?.successes ?? 0);

  return (
    <Screen title="Mon compte">
      <Card style={{ gap: t.space[4] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
          <AvatarBubble name={editing ? name : profile.displayName} colorIndex={editing ? colorIndex : profile.colorIndex} size={60} />
          <View style={{ flex: 1 }}>
            <Text variant="title2">{profile.displayName}</Text>
            <Text variant="small" color="textMuted">@{profile.username}</Text>
          </View>
          {!editing && <Button small variant="ghost" title="Modifier" onPress={() => setEditing(true)} />}
        </View>
        {editing && (
          <>
            <Field label="PRÉNOM" value={name} onChangeText={setName} />
            <Field label="PSEUDO" prefix="@" value={username} onChangeText={(v) => { setUsername(v.toLowerCase()); setAvailability('checking'); }} autoCapitalize="none" autoCorrect={false} />
            {availability !== 'checking' && availability !== 'unchanged' && (
              <Text variant="small" color={availability === 'available' ? 'successText' : 'danger'}>{availabilityMessage(availability, username)}</Text>
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[3] }}>
              {Palette.colors.map((hex, i) => (
                <Pressable key={hex} onPress={() => setColorIndex(i)} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: hex, borderWidth: 3, borderColor: i === colorIndex ? t.color.text : 'transparent' }} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: t.space[2] }}>
              <Button small variant="ghost" title="Annuler" style={{ flex: 1 }} onPress={() => { setEditing(false); setName(profile.displayName); setUsername(profile.username); setColorIndex(profile.colorIndex); }} />
              <Button small title="Enregistrer" style={{ flex: 1 }} loading={busy} disabled={!(availability === 'available' || availability === 'unchanged')}
                onPress={async () => { if (await run(() => auth.updateProfile(name, username, colorIndex), 'Profil mis à jour ✓')) setEditing(false); }} />
            </View>
          </>
        )}
      </Card>

      <Pressable onPress={() => router.push('/character-editor')}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: t.color.surfaceInverse, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="paintbrush.pointed.fill" size={18} color={t.brand.orange} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">Mon perso</Text>
            <Text variant="small" color="textMuted">Silhouette, cheveux, sweat, ambiance</Text>
          </View>
          <Icon name="chevron.right" size={14} color={t.color.textMuted} />
        </Card>
      </Pressable>

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">Badges</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] }}>
          {list.map((b) => (
            <View key={b.id} style={{ width: '31.5%', padding: t.space[3], gap: 6, borderRadius: t.radius.md, alignItems: 'center', backgroundColor: b.isUnlocked ? t.color.rewardSoft : t.color.bgSunken }}>
              <Icon name={b.isUnlocked ? b.icon : 'lock.fill'} size={20} color={b.isUnlocked ? t.color.rewardText : t.color.textMuted} />
              <Text variant="small" style={{ textAlign: 'center', fontFamily: t.type.bodyStrong.fontFamily }} color={b.isUnlocked ? 'text' : 'textMuted'} numberOfLines={1}>{b.title}</Text>
              <Text variant="micro" color="textMuted" style={{ textAlign: 'center', textTransform: 'none', letterSpacing: 0 }} numberOfLines={2}>{b.detail}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">Apparence</Text>
        <Segmented value={appearance} onChange={setAppearance} options={[{ value: 'system', label: 'Auto' }, { value: 'light', label: 'Clair' }, { value: 'dark', label: 'Sombre' }]} />
      </View>

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">Connexion</Text>
        <Text variant="small" color="textMuted">{auth.email ?? ''}{auth.providerName ? ` · via ${auth.providerName}` : ''}</Text>
        {auth.usesPassword && security === null && (
          <View style={{ flexDirection: 'row', gap: t.space[2] }}>
            <Button small variant="ghost" title="Changer d'e-mail" style={{ flex: 1 }} onPress={() => setSecurity('email')} />
            <Button small variant="ghost" title="Mot de passe" style={{ flex: 1 }} onPress={() => setSecurity('password')} />
          </View>
        )}
        {security === 'email' && (
          <Card style={{ gap: t.space[3] }}>
            <Field label="NOUVEL E-MAIL" value={fields.email} onChangeText={(email) => setFields({ ...fields, email })} autoCapitalize="none" keyboardType="email-address" />
            <Field label="MOT DE PASSE ACTUEL" value={fields.current} onChangeText={(current) => setFields({ ...fields, current })} secureTextEntry />
            <Button small title="Envoyer le lien de confirmation" loading={busy} onPress={async () => {
              if (await run(() => auth.changeEmail(fields.email, fields.current), 'Regarde ta nouvelle boîte mail pour confirmer ✓')) setSecurity(null);
            }} />
          </Card>
        )}
        {security === 'password' && (
          <Card style={{ gap: t.space[3] }}>
            <Field label="MOT DE PASSE ACTUEL" value={fields.current} onChangeText={(current) => setFields({ ...fields, current })} secureTextEntry />
            <Field label="NOUVEAU" value={fields.next} onChangeText={(next) => setFields({ ...fields, next })} secureTextEntry />
            <Field label="CONFIRMATION" value={fields.confirmation} onChangeText={(confirmation) => setFields({ ...fields, confirmation })} secureTextEntry />
            <Button small title="Changer le mot de passe" loading={busy} onPress={async () => {
              if (await run(() => auth.changePassword(fields.current, fields.next, fields.confirmation), 'Mot de passe changé ✓')) setSecurity(null);
            }} />
          </Card>
        )}
        {message && <Text variant="small" color={message.ok ? 'successText' : 'danger'}>{message.text}</Text>}
      </View>

      <Button variant="ghost" title="Se déconnecter" onPress={() => Alert.alert('Se déconnecter ?', undefined, [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déconnexion', style: 'destructive', onPress: auth.signOut },
      ])} />
      <Button variant="danger" title="Supprimer mon compte" onPress={() => Alert.alert('Supprimer ton compte ?', 'Ton profil, tes objectifs, ton agenda et tes amitiés seront effacés. C\'est définitif.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => auth.deleteAccount().catch((e) => Alert.alert('Impossible', readable(e))) },
      ])} />
      <Text variant="micro" color="textMuted" style={{ textAlign: 'center' }}>RISEUP 2.0</Text>
    </Screen>
  );
}
