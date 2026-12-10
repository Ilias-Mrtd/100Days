import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SymbolView, type SymbolWeight } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

type MaterialName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Équivalents Android des symboles iOS utilisés dans l'app. */
const android: Record<string, MaterialName> = {
  'star.fill': 'star', 'moon.stars.fill': 'moon-waning-crescent', 'sun.max.fill': 'white-balance-sunny',
  'book.closed.fill': 'book', 'book.fill': 'book-open-variant', 'dumbbell.fill': 'dumbbell', 'figure.run': 'run',
  'figure.walk': 'walk', 'figure.strengthtraining.traditional': 'weight-lifter', bicycle: 'bike',
  'figure.pool.swim': 'swim', soccerball: 'soccer', 'basketball.fill': 'basketball', 'drop.fill': 'water',
  'fork.knife': 'silverware-fork-knife', 'carrot.fill': 'carrot', 'bed.double.fill': 'bed', 'leaf.fill': 'leaf',
  'heart.fill': 'heart', 'brain.head.profile': 'head-cog', 'graduationcap.fill': 'school', pencil: 'pencil',
  laptopcomputer: 'laptop', 'music.note': 'music-note', 'paintbrush.fill': 'brush', 'iphone.slash': 'cellphone-off',
  'dollarsign.circle.fill': 'currency-usd', 'hands.and.sparkles.fill': 'hand-heart', 'house.fill': 'home',
  'checkmark.seal.fill': 'check-decagram', 'flag.fill': 'flag', calendar: 'calendar', 'bolt.fill': 'lightning-bolt',
  'medal.fill': 'medal', 'crown.fill': 'crown', 'person.3.fill': 'account-group', 'person.2.fill': 'account-multiple',
  'chart.line.uptrend.xyaxis': 'chart-line', 'bubble.left.and.bubble.right.fill': 'forum', plus: 'plus',
  minus: 'minus', checkmark: 'check', xmark: 'close', 'chevron.right': 'chevron-right', 'chevron.left': 'chevron-left',
  'lock.fill': 'lock', 'person.crop.circle': 'account-circle', 'flame.fill': 'fire', 'paintbrush.pointed.fill': 'brush',
  'person.badge.plus': 'account-plus', 'square.and.pencil': 'square-edit-outline', 'arrow.up': 'arrow-up',
  'bell.fill': 'bell', clock: 'clock-outline', trash: 'delete', 'hand.point.right.fill': 'hand-pointing-right',
  'flag.2.crossed.fill': 'flag-checkered', 'sparkles': 'creation', 'target': 'target', checklist: 'format-list-checks',
  'gearshape.fill': 'cog', 'ellipsis': 'dots-horizontal', 'person.fill': 'account', 'trophy.fill': 'trophy',
  'square.grid.3x3.fill': 'grid', 'arrow.right': 'arrow-right',
};

export function Icon({ name, size = 20, color, weight = 'semibold' }: {
  name: string;
  size?: number;
  color: string;
  weight?: SymbolWeight;
}) {
  if (Platform.OS === 'ios') {
    return <SymbolView name={name as SFSymbol} size={size} tintColor={color} weight={weight} resizeMode="scaleAspectFit" style={{ width: size, height: size }} />;
  }
  return <MaterialCommunityIcons name={android[name] ?? 'circle-small'} size={size} color={color} />;
}
