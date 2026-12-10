import { Archivo_700Bold, Archivo_800ExtraBold, Archivo_900Black } from '@expo-google-fonts/archivo';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Unbounded_600SemiBold, Unbounded_700Bold, Unbounded_800ExtraBold } from '@expo-google-fonts/unbounded';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@/theme';
import { AuthProvider, useAuth } from '@/store/auth';

SplashScreen.preventAutoHideAsync();

// Déconnecté : l'accueil d'abord, la connexion s'ouvre par-dessus.
export const unstable_settings = { anchor: 'welcome' };

export default function RootLayout() {
  const [loaded] = useFonts({
    Archivo_700Bold, Archivo_800ExtraBold, Archivo_900Black,
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
    Unbounded_600SemiBold, Unbounded_700Bold, Unbounded_800ExtraBold,
  });
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <Root />
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}


function Root() {
  const t = useTheme();
  const { state } = useAuth();
  if (state.kind === 'loading') return null;
  return (
    <>
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.color.bg } }}>
        <Stack.Protected guard={state.kind === 'signedOut'}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="auth" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={state.kind === 'needsProfile'}>
          <Stack.Screen name="profile-setup" />
        </Stack.Protected>
        <Stack.Protected guard={state.kind === 'signedIn'}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
