import { router } from 'expo-router';
import { Alert, View } from 'react-native';
import { HundredCurve, HundredGrid, Legend, MILESTONES } from '@/charts';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { AvatarBubble, Button, Card, StatTile, Text } from '@/components/ui';
import { Format, fromKey } from '@/lib/dates';
import { HUNDRED, hundredCurve, hundredFromSummary } from '@/model/progress';
import { useAuth } from '@/store/auth';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Détail du défi 100 jours : grille, courbe, potes qui le font aussi. */
export default function Hundred() {
  const t = useTheme();
  const auth = useAuth();
  const session = useSession();
  const state = session.hundred;
  const start = session.profile.hundred?.start;
  const friends = session.friends.filter((f) => f.hundred).map((f) => ({ friend: f, state: hundredFromSummary(f.hundred!) }))
    .filter((x) => x.state.day >= 1);

  if (!state || !start) {
    return (
      <Screen title="Défi 100 jours">
        <Text variant="body" color="textMuted">Tu n'as pas encore lancé ton défi.</Text>
        <Button title="Je relève le défi" icon="flame.fill" onPress={async () => { await auth.startHundred(); }} />
      </Screen>
    );
  }
  const day = Math.min(state.day, HUNDRED);
  return (
    <Screen title="Défi 100 jours">
      <Card inverse style={{ gap: t.space[2] }}>
        <Text variant="label" style={{ color: t.brand.orange }}>{state.day < 1 ? 'COMMENCE DEMAIN' : state.finished ? 'TERMINÉ 🏆' : 'EN COURS'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: t.space[2] }}>
          <Text variant="numberXL" style={{ color: t.color.textOnInverse }}>{Math.max(day, 0)}</Text>
          <Text variant="title3" style={{ color: t.color.textOnInverse, opacity: 0.6 }}>/ 100</Text>
        </View>
        <Text variant="small" style={{ color: t.color.textOnInverse, opacity: 0.7 }}>Commencé le {Format.longDate(fromKey(start)).toLowerCase()}</Text>
      </Card>

      <View style={{ flexDirection: 'row', gap: t.space[2] }}>
        <StatTile label="RÉUSSIS" value={String(state.successes)} unit="jours" />
        <StatTile label="D'AFFILÉE" value={String(state.streak)} unit="jours" />
        <StatTile label="RATÉS" value={String(state.statuses.filter((s) => s === 'missed').length)} />
      </View>

      <Card style={{ gap: t.space[3] }}>
        <Text variant="title3">Tes 100 jours</Text>
        <HundredGrid statuses={state.statuses} day={state.day} />
        <Legend />
      </Card>

      <Card style={{ gap: t.space[3] }}>
        <Text variant="title3">Ta courbe</Text>
        <Text variant="small" color="textMuted">Jours réussis cumulés. La ligne pointillée, c'est le sans-faute.</Text>
        <HundredCurve values={hundredCurve(state)} />
      </Card>

      <Card style={{ gap: t.space[3] }}>
        <Text variant="title3">Badges du défi</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] }}>
          {MILESTONES.map((m) => {
            const unlocked = state.successes >= m;
            return (
              <View key={m} style={{ width: '31%', alignItems: 'center', gap: 4, padding: t.space[3], borderRadius: t.radius.md, backgroundColor: unlocked ? t.color.rewardSoft : t.color.bgSunken }}>
                <Icon name={unlocked ? 'medal.fill' : 'lock.fill'} size={20} color={unlocked ? t.color.rewardText : t.color.textMuted} />
                <Text variant="numberM" style={{ color: unlocked ? t.color.rewardText : t.color.textMuted }}>{m}</Text>
                <Text variant="micro" color="textMuted">JOURS RÉUSSIS</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={{ gap: t.space[3] }}>
        <Text variant="title3">Tes potes dans le défi</Text>
        {friends.length === 0 && <Text variant="small" color="textMuted">Aucun pote ne l'a encore lancé. Motive-les !</Text>}
        {friends.map(({ friend, state: s }) => (
          <Card key={friend.id} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
            <AvatarBubble name={friend.name} colorIndex={friend.colorIndex} size={40} />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{friend.name}</Text>
              <Text variant="small" color="textMuted">Jour {Math.min(s.day, HUNDRED)} · {s.successes} réussis · 🔥 {s.streak}</Text>
            </View>
            <Button small variant="ghost" title="👊" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: friend.id } })} />
          </Card>
        ))}
      </View>

      <Text variant="small" color="textMuted">
        Un jour est réussi quand tous tes objectifs du jour sont faits. Les jours sans objectif ne cassent pas ta série. Un jour raté ne remet pas le compteur à zéro.
      </Text>
      <Button variant="danger" title="Abandonner le défi" onPress={() => Alert.alert('Abandonner le défi ?', 'Ta progression dans le défi 100 jours sera effacée. Tes objectifs restent.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Abandonner', style: 'destructive', onPress: async () => { await auth.stopHundred(); router.back(); } },
      ])} />
    </Screen>
  );
}
