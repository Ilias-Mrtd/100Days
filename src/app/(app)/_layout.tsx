import { Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { Notifier } from '@/lib/notifier';
import { useAuth } from '@/store/auth';
import { SessionProvider } from '@/store/session';
import { useTheme } from '@/theme';

/** Tout ce qui demande d'être connecté : les données de la session sont chargées une seule fois ici. */
export default function AppLayout() {
  const t = useTheme();
  const { profile } = useAuth();
  useEffect(() => {
    Notifier.requestPermission();
    Notifier.setOpenChat((friendID) => router.push({ pathname: '/chat/[id]', params: { id: friendID } }));
    return () => Notifier.setOpenChat(null);
  }, []);
  const modal = { presentation: 'modal' as const };
  // Juste après une déconnexion, le temps que la navigation se mette à jour
  if (!profile) return null;
  return (
    <SessionProvider profile={profile}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.color.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="templates" options={modal} />
        <Stack.Screen name="goal-editor" options={modal} />
        <Stack.Screen name="task-editor" options={modal} />
        <Stack.Screen name="character-editor" options={modal} />
        <Stack.Screen name="new-challenge" options={modal} />
        <Stack.Screen name="add-friend" options={modal} />
        <Stack.Screen name="nudge" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.5, 0.9], sheetGrabberVisible: true }} />
      </Stack>
    </SessionProvider>
  );
}
