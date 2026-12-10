import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterView, useCharacterControls } from '@/character/CharacterView';
import { GoalCard } from '@/components/GoalCard';
import { HundredCard } from '@/components/HundredCard';
import { Icon } from '@/components/Icon';
import { TaskSection } from '@/components/TaskSection';
import { AvatarBubble, IconButton, SectionTitle, Text } from '@/components/ui';
import { Format, startOfDay } from '@/lib/dates';
import { defaultAvatar } from '@/model/catalog';
import { applies, isDone } from '@/model/progress';
import { useAuth } from '@/store/auth';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

const STAGE = '#0B0B0F';

/** Accueil : le perso en fond plein écran, puis le menu qui monte par-dessus (défi 100 jours, objectifs, agenda). */
export default function Today() {
  const t = useTheme();
  const auth = useAuth();
  const session = useSession();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [scrollY] = useState(() => new Animated.Value(0));
  const character = useCharacterControls();
  const today = useMemo(() => startOfDay(new Date()), []);
  const goals = session.goals.filter((g) => applies(g, today));
  const daily = goals.filter((g) => g.period === 'day');
  const doneDaily = daily.filter((g) => isDone(g, today, session.logs)).length;
  const done = goals.filter((g) => isDone(g, today, session.logs)).length;
  const asked = useRef(false);

  // Premier passage : on crée son perso
  useEffect(() => {
    if (!session.profile.avatar && !asked.current) {
      asked.current = true;
      router.push({ pathname: '/character-editor', params: { first: '1' } });
    }
  }, [session.profile.avatar]);

  const menuStart = height * 0.64;
  const headerOpacity = scrollY.interpolate({ inputRange: [0, 200], outputRange: [1, 0], extrapolate: 'clamp' });
  const stageOpacity = scrollY.interpolate({ inputRange: [0, 500], outputRange: [1, 0.45], extrapolate: 'clamp' });

  return (
    <View style={{ flex: 1, backgroundColor: STAGE }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: menuStart + 60, opacity: stageOpacity }}>
        <CharacterView avatar={session.profile.avatar ?? defaultAvatar()} state={session.character} background={STAGE}
          external={character} style={{ flex: 1 }} />
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        <View style={{ height: menuStart }} {...character.panHandlers} accessibilityLabel="Ton perso : glisse pour le faire tourner, touche pour le faire danser" />
        <View style={{
          backgroundColor: t.color.bg, borderTopLeftRadius: t.radius.xl, borderTopRightRadius: t.radius.xl,
          paddingHorizontal: t.layout.screenPadding, paddingBottom: t.space[12], gap: t.space[6], minHeight: height * 0.8,
        }}>
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: t.color.border, marginTop: t.space[3] }} />

          <HundredCard state={session.hundred} doneToday={doneDaily} totalToday={daily.length} onStart={auth.startHundred} />

          <View style={{ gap: t.space[3] }}>
            <SectionTitle title="Aujourd'hui" trailing={goals.length ? (
              <Text variant="bodyStrong" color={done === goals.length ? 'successText' : 'textMuted'} style={{ fontVariant: ['tabular-nums'] }}>{done}/{goals.length}</Text>
            ) : null} />
            {session.isLoaded && goals.length === 0 && (
              <Pressable onPress={() => router.push('/templates')} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3], padding: t.space[3], borderRadius: t.radius.lg, backgroundColor: t.color.surface, borderWidth: 1, borderColor: t.color.border, borderStyle: 'dashed' }}>
                <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: t.color.accent, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="plus" size={18} color={t.color.textOnAccent} weight="bold" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Ajoute ton premier objectif</Text>
                  <Text variant="small" color="textMuted">Prière, sport, lecture… ton perso évolue avec</Text>
                </View>
              </Pressable>
            )}
            {goals.map((goal) => <GoalCard key={goal.id} goal={goal} date={today} />)}
            {goals.length > 0 && (
              <Text variant="small" color="textMuted" style={{ textAlign: 'center' }}>Appui long sur un objectif pour le modifier</Text>
            )}
          </View>

          <TaskSection date={today} />
        </View>
      </Animated.ScrollView>

      {/* Haut de l'écran, posé sur le perso */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top + t.space[2], paddingHorizontal: t.layout.screenPadding }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[2] }}>
          <Pressable onPress={() => router.push('/account')} accessibilityLabel="Mon compte">
            <AvatarBubble name={session.profile.displayName} colorIndex={session.profile.colorIndex} size={40} ring="rgba(255,255,255,0.5)" />
          </Pressable>
          <View style={{ flex: 1 }} />
          <IconButton icon="calendar" label="Agenda" onPress={() => router.push('/agenda')} tone="clear" color={t.brand.cream} />
          <IconButton icon="plus" label="Ajouter un objectif" onPress={() => router.push('/templates')} tone="accent" />
        </View>
        <Animated.View pointerEvents="none" style={{ opacity: headerOpacity, marginTop: t.space[4], flexDirection: 'row', alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <Text variant="label" style={{ color: t.brand.cream, opacity: 0.6 }}>{Format.longDate(today).toUpperCase()}</Text>
            <Text variant="title1" style={{ color: t.brand.cream }} numberOfLines={1}>Salut {session.profile.displayName}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name="flame.fill" size={20} color={t.brand.orange} />
              <Text variant="numberM" style={{ color: t.brand.cream }}>{session.stats.streak}</Text>
            </View>
            <Text variant="micro" style={{ color: t.brand.cream, opacity: 0.6 }}>JOURS PARFAITS</Text>
          </View>
        </Animated.View>
        {!session.character.awake && (
          <Animated.View pointerEvents="none" style={{ opacity: headerOpacity, marginTop: t.space[3], alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: t.radius.pill, paddingHorizontal: t.space[3], paddingVertical: 6 }}>
            <Text variant="small" style={{ color: t.brand.cream }}>💤 Coche un truc pour le réveiller</Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}
