import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Button, Text } from '@/components/ui';
import { useTheme } from '@/theme';

/** Premier écran : le logo (la courbe qui monte vers le soleil) et deux boutons. */
export default function Welcome() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.brand.ink, paddingTop: insets.top + t.space[8], paddingBottom: insets.bottom + t.space[5], paddingHorizontal: t.layout.screenPadding }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: t.space[6] }}>
        <Svg width={120} height={120} viewBox="0 0 120 120">
          <Circle cx={90} cy={30} r={14} fill={t.brand.gold} />
          <Path d="M20 96 C 38 94, 47 86, 56 70 C 63 57, 68 50, 74 46" stroke={t.brand.orange} strokeWidth={11} fill="none" strokeLinecap="round" />
        </Svg>
        <View style={{ gap: t.space[3] }}>
          <Text variant="hero" style={{ color: t.brand.cream, fontSize: 64, lineHeight: 64, letterSpacing: -2, fontFamily: t.type.title1.fontFamily }}>RiseUp</Text>
          <Text variant="title3" style={{ color: t.brand.cream, opacity: 0.75 }}>
            Tes objectifs, ton agenda, et tes potes pour te tirer vers le haut. 100 jours pour changer.
          </Text>
        </View>
      </View>
      <View style={{ gap: t.space[3] }}>
        <Button title="Créer un compte" onPress={() => router.push({ pathname: '/auth', params: { mode: 'signUp' } })} />
        <Button title="J'ai déjà un compte" variant="ghost" textColor={t.brand.cream} style={{ borderColor: 'rgba(245,242,236,0.25)' }}
          onPress={() => router.push({ pathname: '/auth', params: { mode: 'signIn' } })} />
      </View>
    </View>
  );
}
