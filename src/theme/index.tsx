import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type Theme } from './tokens';

export type Appearance = 'system' | 'light' | 'dark';

type ThemeContextValue = {
  theme: Theme;
  appearance: Appearance;
  setAppearance: (value: Appearance) => void;
};

const STORAGE_KEY = 'appearance';
const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Clair / sombre / système, mémorisé sur le téléphone. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [appearance, setAppearanceState] = useState<Appearance>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value === 'light' || value === 'dark' || value === 'system') setAppearanceState(value);
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const mode = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
    return {
      theme: mode === 'dark' ? darkTheme : lightTheme,
      appearance,
      setAppearance: (next) => {
        setAppearanceState(next);
        AsyncStorage.setItem(STORAGE_KEY, next);
      },
    };
  }, [appearance, system]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const context = useContext(ThemeContext);
  return context?.theme ?? lightTheme;
}

export function useAppearance() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('ThemeProvider manquant');
  return context;
}

export { darkTheme, lightTheme, type Theme };
