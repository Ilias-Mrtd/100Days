import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HundredCurve, HundredGrid, Legend, RaceChart, type RaceSeries } from '@/charts';
import { FriendSeries } from '@/components/FriendSeries';
import { GoalBadge, Text, AvatarBubble, Button, Card, Chip, Segmented, SectionTitle, StatTile } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { Palette } from '@/model/catalog';
import { HUNDRED, cumulative, hundredCurve } from '@/model/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

/** Progrès : mon défi 100 jours, la course avec mes potes, le classement, les défis communs. */
export default function ProgressTab() {
  const t = useTheme();
  const session = useSession();
  const insets = useSafeAreaInsets();
  const [days, setDays] = useState<7 | 30>(7);
  const [friendValues, setFriendValues] = useState<Record<string, number[]>>({});
  const onData = useCallback((id: string, values: number[]) => setFriendValues((v) => ({ ...v, [id]: values })), []);

  const publicGoals = session.goals.filter((g) => g.isPublic);
  const mine = useMemo(() => cumulative(days, publicGoals, session.logs).map((p) => p.total), [days, publicGoals, session.logs]);
  const series: RaceSeries[] = [
    { id: session.uid, name: 'Moi', color: t.chart.me, values: mine, isMe: true },
    ...session.friends.filter((f) => friendValues[f.id]?.length === days).map((f, i) => ({
      id: f.id, name: f.name, color: t.chart.others[i % t.chart.others.length] ?? Palette.color(f.colorIndex), values: friendValues[f.id],
    })),
  ];
  const ranking = [...series].sort((a, b) => (b.values[b.values.length - 1] ?? 0) - (a.values[a.values.length - 1] ?? 0));
  const hundred = session.hundred;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.color.bg }} contentContainerStyle={{ paddingTop: insets.top + t.space[3], padding: t.layout.screenPadding, gap: t.space[6], paddingBottom: t.space[12] }}>
      {session.friends.map((f) => <FriendSeries key={`${f.id}-${days}`} id={f.id} days={days} onData={onData} />)}
      <Text variant="title1">Progrès</Text>

      <View style={{ flexDirection: 'row', gap: t.space[2] }}>
        <StatTile label="SÉRIE" value={String(session.stats.streak)} unit="jours" />
        <StatTile label="RECORD" value={String(session.stats.bestStreak)} unit="jours" />
        <StatTile label="SEMAINE" value={String(Math.round(session.stats.weekRate * 100))} unit="%" />
      </View>

      {hundred && hundred.day >= 1 ? (
        <Card style={{ gap: t.space[4] }}>
          <Pressable onPress={() => router.push('/hundred')} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text variant="label" style={{ color: t.color.accentText }}>DÉFI 100 JOURS</Text>
              <Text variant="title2">Jour {Math.min(hundred.day, HUNDRED)} · {hundred.successes} réussis</Text>
            </View>
            <Icon name="chevron.right" size={14} color={t.color.textMuted} />
          </Pressable>
          <HundredCurve values={hundredCurve(hundred)} />
          <HundredGrid statuses={hundred.statuses} day={hundred.day} />
          <Legend />
        </Card>
      ) : null}

      <View style={{ gap: t.space[3] }}>
        <SectionTitle title="La course" />
        <Segmented value={days} onChange={setDays} options={[{ value: 7, label: '7 jours' }, { value: 30, label: '30 jours' }]} />
        {session.friends.length === 0 ? (
          <Card style={{ gap: t.space[2], alignItems: 'center' }}>
            <Text variant="title3" style={{ textAlign: 'center' }}>Ajoute des potes pour lancer la course</Text>
            <Text variant="small" color="textMuted" style={{ textAlign: 'center' }}>Onglet Amis → ajouter avec leur pseudo.</Text>
            <Button small title="Ajouter un ami" icon="person.badge.plus" onPress={() => router.push('/add-friend')} style={{ marginTop: t.space[2] }} />
          </Card>
        ) : (
          <Card>
            <RaceChart series={series} />
          </Card>
        )}
        <Card padded={false}>
          {ranking.map((s, index) => {
            const friend = session.friends.find((f) => f.id === s.id);
            return (
              <Pressable key={s.id} disabled={!friend} onPress={() => friend && router.push({ pathname: '/friend/[id]', params: { id: friend.id } })}
                style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3], borderTopWidth: index ? 1 : 0, borderTopColor: t.color.border, backgroundColor: s.isMe ? t.color.accentSoft : 'transparent', borderRadius: s.isMe ? t.radius.md : 0 }}>
                <Text variant="numberM" style={{ width: 32, color: index === 0 ? t.color.rewardText : t.color.textMuted }}>{index + 1}</Text>
                <AvatarBubble name={friend?.name ?? session.profile.displayName} colorIndex={friend?.colorIndex ?? session.profile.colorIndex} size={36} ring={s.color} />
                <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>{s.isMe ? 'Moi' : s.name}</Text>
                <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>{s.values[s.values.length - 1] ?? 0} pts</Text>
              </Pressable>
            );
          })}
        </Card>
        <Text variant="small" color="textMuted">1 point par validation sur les objectifs visibles par tes amis.</Text>
      </View>

      <View style={{ gap: t.space[3] }}>
        <SectionTitle title="Défis communs" trailing={
          <Pressable onPress={() => router.push('/new-challenge')} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="plus" size={13} color={t.color.accentText} />
            <Text variant="small" style={{ color: t.color.accentText, fontFamily: t.type.bodyStrong.fontFamily }}>Nouveau</Text>
          </Pressable>
        } />
        {session.invitations.map((challenge) => (
          <Card key={challenge.id} style={{ gap: t.space[3] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
              <GoalBadge icon={challenge.icon} colorIndex={challenge.colorIndex} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">{challenge.title}</Text>
                <Text variant="small" color="textMuted">Invitation de {challenge.ownerName}</Text>
              </View>
              <Chip label="NOUVEAU" tone="reward" />
            </View>
            <View style={{ flexDirection: 'row', gap: t.space[2] }}>
              <Button small title="Rejoindre" style={{ flex: 1 }} onPress={() => session.acceptChallenge(challenge)} />
              <Button small variant="ghost" title="Refuser" style={{ flex: 1 }} onPress={() => session.declineChallenge(challenge)} />
            </View>
          </Card>
        ))}
        {session.challenges.length === 0 && session.invitations.length === 0 && (
          <Text variant="small" color="textMuted">Lance un objectif commun (prière, sport…) avec tes potes et suivez qui avance le mieux.</Text>
        )}
        {session.challenges.map((challenge) => (
          <Pressable key={challenge.id} onPress={() => router.push({ pathname: '/challenge/[id]', params: { id: challenge.id } })}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3] }}>
              <GoalBadge icon={challenge.icon} colorIndex={challenge.colorIndex} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">{challenge.title}</Text>
                <Text variant="small" color="textMuted">{challenge.members.length} membre{challenge.members.length > 1 ? 's' : ''} · {challenge.target} {challenge.period === 'day' ? '/ jour' : '/ semaine'}</Text>
              </View>
              <Icon name="chevron.right" size={14} color={t.color.textMuted} />
            </Card>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
