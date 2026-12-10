import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { IconButton, Text } from './ui';

/** Page standard : barre du haut (retour / fermer, titre, action) et contenu qui défile. */
export function Screen({ title, back = 'back', trailing, children, scroll = true, contentStyle, footer }: {
  title?: string;
  back?: 'back' | 'close' | 'none';
  trailing?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const modal = back === 'close';
  const top = Math.max(insets.top, t.space[3]);
  const content = [{ padding: t.layout.screenPadding, gap: t.space[5], paddingBottom: insets.bottom + t.space[8] }, contentStyle];
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.color.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: top, paddingHorizontal: t.layout.screenPadding, paddingBottom: t.space[2], flexDirection: 'row', alignItems: 'center', gap: t.space[3], minHeight: top + 52 }}>
        {back !== 'none' && (
          <IconButton icon={modal ? 'xmark' : 'chevron.left'} label={modal ? 'Fermer' : 'Retour'} onPress={() => router.back()} />
        )}
        <Text variant="title2" numberOfLines={1} style={{ flex: 1 }}>{title ?? ''}</Text>
        {trailing}
      </View>
      {scroll ? (
        <ScrollView contentContainerStyle={content} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">{children}</ScrollView>
      ) : (
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={{ paddingHorizontal: t.layout.screenPadding, paddingTop: t.space[3], paddingBottom: insets.bottom + t.space[3], borderTopWidth: 1, borderTopColor: t.color.border, backgroundColor: t.color.bg }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}
