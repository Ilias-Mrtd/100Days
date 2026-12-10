import * as Haptics from 'expo-haptics';
import { type ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, Text as RNText, TextInput, View, type StyleProp, type TextInputProps, type TextProps,
  type TextStyle, type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme, type Theme } from '@/theme';
import { Palette, initials } from '@/model/catalog';
import { Icon } from './Icon';

type Variant = keyof Theme['type'];
type ColorName = keyof Theme['color'];

/** Texte avec un style de l'échelle typographique et une couleur du thème. */
export function Text({ variant = 'body', color = 'text', style, ...props }: TextProps & {
  variant?: Variant;
  color?: ColorName;
}) {
  const t = useTheme();
  return <RNText {...props} style={[t.type[variant] as TextStyle, { color: t.color[color] }, style]} />;
}

export function Card({ children, style, padded = true, inverse = false }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  inverse?: boolean;
}) {
  const t = useTheme();
  return (
    <View style={[{
      backgroundColor: inverse ? t.color.surfaceInverse : t.color.surface,
      borderRadius: t.radius.lg,
      padding: padded ? t.layout.cardPadding : 0,
      borderWidth: t.mode === 'dark' ? 0 : 1,
      borderColor: t.color.border,
      ...(t.mode === 'light' ? { shadowColor: '#17140F', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } } : null),
    }, style]}>
      {children}
    </View>
  );
}

export function Button({ title, onPress, variant = 'primary', icon, loading = false, disabled = false, small = false, style, textColor }: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  textColor?: string;
}) {
  const t = useTheme();
  const palette = {
    primary: { bg: t.color.accent, fg: t.color.textOnAccent, border: 'transparent' },
    secondary: { bg: t.color.surfaceInverse, fg: t.color.textOnInverse, border: 'transparent' },
    ghost: { bg: 'transparent', fg: t.color.text, border: t.color.border },
    danger: { bg: 'transparent', fg: t.color.danger, border: t.color.border },
  }[variant];
  const colors = textColor ? { ...palette, fg: textColor } : palette;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      disabled={disabled || loading}
      style={({ pressed }) => [{
        height: small ? 40 : 56,
        paddingHorizontal: small ? t.space[4] : t.space[5],
        borderRadius: t.radius.md,
        backgroundColor: pressed && variant === 'primary' ? t.color.accentPressed : colors.bg,
        borderWidth: variant === 'ghost' || variant === 'danger' ? 1 : 0,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: t.space[2],
        opacity: disabled ? t.opacity.disabled : pressed ? t.opacity.pressed : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      }, style]}
    >
      {loading ? <ActivityIndicator color={colors.fg} /> : icon ? <Icon name={icon} size={small ? 15 : 17} color={colors.fg} /> : null}
      <RNText style={[t.type.button as TextStyle, { color: colors.fg, fontSize: small ? 14 : 16 }]}>{title}</RNText>
    </Pressable>
  );
}

/** Bouton rond avec une icône (barre du haut, actions). */
export function IconButton({ icon, onPress, label, tone = 'surface', size = 40, color }: {
  icon: string;
  onPress: () => void;
  label: string;
  tone?: 'surface' | 'accent' | 'clear';
  size?: number;
  color?: string;
}) {
  const t = useTheme();
  const bg = tone === 'accent' ? t.color.accent : tone === 'clear' ? 'transparent' : t.color.surface;
  const fg = color ?? (tone === 'accent' ? t.color.textOnAccent : t.color.text);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => ({
        width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center',
        justifyContent: 'center', opacity: pressed ? t.opacity.pressed : 1,
        borderWidth: tone === 'surface' && t.mode === 'light' ? 1 : 0, borderColor: t.color.border,
      })}
    >
      <Icon name={icon} size={size * 0.42} color={fg} />
    </Pressable>
  );
}

export function Chip({ label, selected = false, onPress, tone = 'neutral' }: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'neutral' | 'success' | 'reward' | 'duo';
}) {
  const t = useTheme();
  const toneBg = { neutral: t.color.bgSunken, success: t.color.successSoft, reward: t.color.rewardSoft, duo: t.color.duoSoft }[tone];
  const toneFg = { neutral: t.color.textMuted, success: t.color.successText, reward: t.color.rewardText, duo: t.color.duoText }[tone];
  return (
    <Pressable
      disabled={!onPress}
      onPress={() => {
        Haptics.selectionAsync();
        onPress?.();
      }}
      style={{
        paddingHorizontal: t.space[3], paddingVertical: 7, borderRadius: t.radius.pill,
        backgroundColor: selected ? t.color.accentSoft : toneBg,
        borderWidth: 1, borderColor: selected ? t.color.accent : 'transparent',
      }}
    >
      <RNText style={[t.type.label as TextStyle, { color: selected ? t.color.accentText : toneFg }]}>{label}</RNText>
    </Pressable>
  );
}

/** Barre de progression (avec repères optionnels). */
export function ProgressBar({ value, color, height = 8, marks = [] }: {
  value: number;
  color?: string;
  height?: number;
  /** Positions (0…1) des repères. */
  marks?: number[];
}) {
  const t = useTheme();
  const clamped = Math.min(Math.max(value, 0), 1);
  return (
    <View style={{ height, borderRadius: t.radius.pill, backgroundColor: t.color.bgSunken, overflow: 'visible', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${clamped * 100}%`, borderRadius: t.radius.pill, backgroundColor: color ?? t.color.accent, minWidth: clamped > 0 ? height : 0 }} />
      {marks.map((mark) => (
        <View key={mark} style={{ position: 'absolute', left: `${mark * 100}%`, width: 6, height: 6, marginLeft: -3, borderRadius: 3, backgroundColor: mark <= clamped ? t.color.reward : t.color.border }} />
      ))}
    </View>
  );
}

export function ProgressRing({ value, size = 32, stroke = 3, color, track }: {
  value: number;
  size?: number;
  stroke?: number;
  color: string;
  track?: string;
}) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(value, 0), 1);
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={track ?? t.color.bgSunken} strokeWidth={stroke} fill="none" />
      {clamped > 0 && (
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * clamped} ${c}`} />
      )}
    </Svg>
  );
}

/** Tuile chiffre : libellé en haut, gros chiffre, unité. */
export function StatTile({ label, value, unit, children }: { label: string; value?: string; unit?: string; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.color.bgSunken, borderRadius: t.radius.md, padding: t.space[3], gap: 4 }}>
      <Text variant="label" color="textMuted">{label}</Text>
      {value !== undefined && (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
          <Text variant="numberM">{value}</Text>
          {unit ? <Text variant="small" color="textMuted">{unit}</Text> : null}
        </View>
      )}
      {children}
    </View>
  );
}

/** Bulle ronde avec initiales, contour de la couleur du rôle. */
export function AvatarBubble({ name, colorIndex, size = 40, ring }: { name: string; colorIndex: number; size?: number; ring?: string }) {
  const t = useTheme();
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2, backgroundColor: Palette.color(colorIndex),
      alignItems: 'center', justifyContent: 'center', borderWidth: ring ? 2 : 0, borderColor: ring,
    }}>
      <RNText style={{ fontFamily: t.type.bodyStrong.fontFamily, fontSize: size * 0.36, color: '#FFFFFF' }}>{initials(name)}</RNText>
    </View>
  );
}

/** Pastille avec l'icône d'un objectif. */
export function GoalBadge({ icon, colorIndex, size = 40, done = false }: { icon: string; colorIndex: number; size?: number; done?: boolean }) {
  const t = useTheme();
  return (
    <View style={{
      width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center',
      backgroundColor: done ? t.color.success : Palette.color(colorIndex),
    }}>
      <Icon name={done ? 'checkmark' : icon} size={size * 0.46} color={done ? t.brand.ink : '#FFFFFF'} />
    </View>
  );
}

export function SectionTitle({ title, trailing }: { title: string; trailing?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <Text variant="title3">{title}</Text>
      {trailing}
    </View>
  );
}

export function Field({ label, prefix, trailing, ...props }: TextInputProps & { label?: string; prefix?: string; trailing?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.space[2] }}>
      {label ? <Text variant="label" color="textMuted">{label}</Text> : null}
      <View style={{
        flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: t.space[4], gap: 4,
        borderRadius: t.radius.md, backgroundColor: t.color.surface, borderWidth: 1, borderColor: t.color.border,
      }}>
        {prefix ? <Text color="textMuted">{prefix}</Text> : null}
        <TextInput
          placeholderTextColor={t.color.textMuted}
          {...props}
          style={[t.type.body as TextStyle, { flex: 1, color: t.color.text, paddingVertical: 12 }, props.style]}
        />
        {trailing}
      </View>
    </View>
  );
}

/** Choix exclusif en segments (Jour / Semaine, 7 / 30 jours…). */
export function Segmented<T extends string | number>({ options, value, onChange }: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.color.bgSunken, borderRadius: t.radius.md, padding: 4 }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(option.value);
            }}
            style={{
              flex: 1, height: 36, borderRadius: t.radius.sm, alignItems: 'center', justifyContent: 'center',
              backgroundColor: selected ? t.color.surface : 'transparent',
            }}
          >
            <Text variant="small" style={{ fontFamily: t.type.bodyStrong.fontFamily }} color={selected ? 'text' : 'textMuted'}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Ligne de réglage avec interrupteur. */
export function ToggleRow({ label, value, onChange, detail }: { label: string; value: boolean; onChange: (v: boolean) => void; detail?: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => onChange(!value)} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space[3], paddingVertical: t.space[2] }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{label}</Text>
        {detail ? <Text variant="small" color="textMuted">{detail}</Text> : null}
      </View>
      <View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: value ? t.color.accent : t.color.bgSunken, alignItems: value ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' }} />
      </View>
    </Pressable>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  const t = useTheme();
  return (
    <Card style={{ alignItems: 'center', gap: t.space[2], paddingVertical: t.space[8] }}>
      <Text variant="title2" style={{ textAlign: 'center' }}>{title}</Text>
      <Text variant="small" color="textMuted" style={{ textAlign: 'center' }}>{message}</Text>
      {action ? <View style={{ marginTop: t.space[3], alignSelf: 'stretch' }}>{action}</View> : null}
    </Card>
  );
}

/** Pastille compteur de série. */
export function StreakLabel({ streak, size = 'small' }: { streak: number; size?: 'small' | 'large' }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }} accessibilityLabel={`Série de ${streak} jours`}>
      <Icon name="flame.fill" size={size === 'large' ? 20 : 13} color={streak > 0 ? t.color.accent : t.color.textMuted} />
      <Text variant={size === 'large' ? 'numberM' : 'small'} style={size === 'small' ? { fontFamily: t.type.bodyStrong.fontFamily, fontVariant: ['tabular-nums'] } : undefined}>{streak}</Text>
    </View>
  );
}
