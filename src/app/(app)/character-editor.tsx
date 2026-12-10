import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterView } from '@/character/CharacterView';
import { Button, Chip, IconButton, Text } from '@/components/ui';
import { AvatarColors, beardStyles, bodyTypes, defaultAvatar, hairStyles, sceneKinds } from '@/model/catalog';
import type { AvatarConfig } from '@/model/types';
import { useAuth } from '@/store/auth';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Créer / modifier son perso, avec l'aperçu 3D en direct. */
export default function CharacterEditor() {
  const t = useTheme();
  const auth = useAuth();
  const session = useSession();
  const insets = useSafeAreaInsets();
  const { first } = useLocalSearchParams<{ first?: string }>();
  const [avatar, setAvatar] = useState<AvatarConfig>(session.profile.avatar ?? defaultAvatar());
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<AvatarConfig>) => setAvatar((a) => {
    const next = { ...a, ...patch };
    if (next.body === 'female') next.beard = 'none';
    return next;
  });

  const swatches = (colors: string[], value: number, onChange: (i: number) => void) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[3] }}>
      {colors.map((hex, i) => (
        <Pressable key={hex + i} onPress={() => onChange(i)} accessibilityLabel={`Couleur ${i + 1}`}
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: hex, borderWidth: 3, borderColor: i === value ? t.color.accent : t.color.border }} />
      ))}
    </View>
  );
  const section = (label: string, content: React.ReactNode) => (
    <View style={{ gap: t.space[2] }}>
      <Text variant="label" color="textMuted">{label}</Text>
      {content}
    </View>
  );
  const chips = <T extends string>(options: { id: T; label: string }[], value: T, onChange: (v: T) => void) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] }}>
      {options.map((o) => <Chip key={o.id} label={o.label.toUpperCase()} selected={o.id === value} onPress={() => onChange(o.id)} />)}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.color.bg }}>
      <CharacterView avatar={avatar} state={{ ...session.character, awake: true, today: 0 }} framing="full" background="#0B0B0F" style={{ height: 330 }}>
        <View style={{ position: 'absolute', top: t.space[3], left: t.space[4], right: t.space[4], flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="title2" style={{ color: t.brand.cream }}>{first ? 'Crée ton perso' : 'Ton perso'}</Text>
          {!first && <IconButton icon="xmark" label="Fermer" onPress={() => router.back()} />}
        </View>
      </CharacterView>
      <ScrollView contentContainerStyle={{ padding: t.layout.screenPadding, gap: t.space[5], paddingBottom: t.space[6] }}>
        {first && <Text variant="small" color="textMuted">Il évolue avec toi : la muscu le muscle, le cardio l'affine. Tant que tu n'as rien coché de la journée, il dort dans sa cuve.</Text>}
        {section('SILHOUETTE', chips(bodyTypes, avatar.body, (body) => set({ body, hair: body === 'female' && avatar.hair === 'short' ? 'long' : avatar.hair })))}
        {section('PEAU', swatches(AvatarColors.skins, avatar.skin, (skin) => set({ skin })))}
        {section('CHEVEUX', chips(hairStyles, avatar.hair, (hair) => set({ hair })))}
        {avatar.hair !== 'bald' || avatar.beard === 'full' ? section('COULEUR DES CHEVEUX', swatches(AvatarColors.hairColors, avatar.hairColor, (hairColor) => set({ hairColor }))) : null}
        {avatar.body === 'male' && section('BARBE', chips(beardStyles, avatar.beard, (beard) => set({ beard })))}
        {section('SWEAT', swatches(AvatarColors.outfits, avatar.outfit, (outfit) => set({ outfit })))}
        {section('AMBIANCE', chips(sceneKinds, avatar.scene, (scene) => set({ scene })))}
      </ScrollView>
      <View style={{ paddingHorizontal: t.layout.screenPadding, paddingTop: t.space[3], paddingBottom: insets.bottom + t.space[3], borderTopWidth: 1, borderTopColor: t.color.border }}>
        <Button title={first ? "C'est mon perso" : 'Enregistrer'} loading={busy} onPress={async () => {
          setBusy(true);
          try {
            await auth.updateAvatar(avatar);
            router.back();
          } catch {
            setBusy(false);
            Alert.alert('Oups', "Ton perso n'a pas pu être enregistré.");
          }
        }} />
      </View>
    </View>
  );
}
