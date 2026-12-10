// RiseUp Days theme v1. Generated from tokens.json. Do not edit by hand.
// Usage (React Native / Expo): const theme = useColorScheme() === 'dark' ? darkTheme : lightTheme;

export const brand = {
  "orange": "#FF6B2C",
  "gold": "#FFC24B",
  "lime": "#C6F432",
  "violet": "#8B70FF",
  "night": "#0E1A2B",
  "carbon": "#0B0B0F",
  "sand": "#F4EDE2",
  "cream": "#F5F2EC",
  "ink": "#17140F"
} as const;

const light = {
  "bg": "#F5F2EC",
  "bgSunken": "#EDE8DF",
  "surface": "#FFFFFF",
  "surfaceRaised": "#FFFFFF",
  "surfaceInverse": "#17140F",
  "border": "#E4DED3",
  "borderStrong": "#17140F",
  "text": "#17140F",
  "textMuted": "#6B645A",
  "textOnInverse": "#F4EDE2",
  "textOnAccent": "#17140F",
  "accent": "#FF6B2C",
  "accentPressed": "#E85A1D",
  "accentText": "#B8430F",
  "accentSoft": "#FFE3D6",
  "success": "#C6F432",
  "successText": "#4D7A00",
  "successSoft": "#EEFBC6",
  "duo": "#8B70FF",
  "duoText": "#5B3FD9",
  "duoSoft": "#E9E4FF",
  "reward": "#FFC24B",
  "rewardText": "#8C5A00",
  "rewardSoft": "#FFF1D1",
  "danger": "#D92D20",
  "dangerSoft": "#FDE4E1",
  "neutralLine": "#B9B2A6",
  "dayEmpty": "#E4DED3",
  "dayFuture": "#FFFFFF"
};

const dark: typeof light = {
  "bg": "#0B0B0F",
  "bgSunken": "#060608",
  "surface": "#0E1A2B",
  "surfaceRaised": "#16243A",
  "surfaceInverse": "#F4EDE2",
  "border": "#22304A",
  "borderStrong": "#F4EDE2",
  "text": "#F4EDE2",
  "textMuted": "#9A948A",
  "textOnInverse": "#17140F",
  "textOnAccent": "#17140F",
  "accent": "#FF6B2C",
  "accentPressed": "#FF8550",
  "accentText": "#FF6B2C",
  "accentSoft": "#3A1D10",
  "success": "#C6F432",
  "successText": "#C6F432",
  "successSoft": "#26300B",
  "duo": "#8B70FF",
  "duoText": "#A897FF",
  "duoSoft": "#231D45",
  "reward": "#FFC24B",
  "rewardText": "#FFC24B",
  "rewardSoft": "#3A2C0C",
  "danger": "#FF8A7A",
  "dangerSoft": "#3A1512",
  "neutralLine": "#5A6478",
  "dayEmpty": "#22304A",
  "dayFuture": "#0E1A2B"
};

export type ColorToken = keyof typeof light;

// Font family names as registered with expo-font (@expo-google-fonts/*).
export const fontFamily = {
  brand: { 600: 'Unbounded_600SemiBold', 700: 'Unbounded_700Bold', 800: 'Unbounded_800ExtraBold' },
  display: { 700: 'Archivo_700Bold', 800: 'Archivo_800ExtraBold', 900: 'Archivo_900Black' },
  body: { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' },
} as const;

export const type = {
  "hero": {
    "fontFamily": fontFamily.display[900],
    "fontSize": 120,
    "lineHeight": 104,
    "letterSpacing": -4,
    "fontVariant": ['tabular-nums' as const]
  },
  "numberXL": {
    "fontFamily": fontFamily.display[900],
    "fontSize": 72,
    "lineHeight": 68,
    "letterSpacing": -2.5,
    "fontVariant": ['tabular-nums' as const]
  },
  "numberL": {
    "fontFamily": fontFamily.display[800],
    "fontSize": 44,
    "lineHeight": 44,
    "letterSpacing": -1.5,
    "fontVariant": ['tabular-nums' as const]
  },
  "numberM": {
    "fontFamily": fontFamily.display[800],
    "fontSize": 28,
    "lineHeight": 30,
    "letterSpacing": -0.5,
    "fontVariant": ['tabular-nums' as const]
  },
  "title1": {
    "fontFamily": fontFamily.brand[700],
    "fontSize": 28,
    "lineHeight": 32,
    "letterSpacing": -0.5
  },
  "title2": {
    "fontFamily": fontFamily.brand[700],
    "fontSize": 22,
    "lineHeight": 26,
    "letterSpacing": -0.3
  },
  "title3": {
    "fontFamily": fontFamily.display[800],
    "fontSize": 18,
    "lineHeight": 22,
    "letterSpacing": -0.2
  },
  "body": {
    "fontFamily": fontFamily.body[400],
    "fontSize": 16,
    "lineHeight": 24,
    "letterSpacing": 0
  },
  "bodyStrong": {
    "fontFamily": fontFamily.body[600],
    "fontSize": 16,
    "lineHeight": 24,
    "letterSpacing": 0
  },
  "small": {
    "fontFamily": fontFamily.body[400],
    "fontSize": 14,
    "lineHeight": 20,
    "letterSpacing": 0
  },
  "label": {
    "fontFamily": fontFamily.body[700],
    "fontSize": 12,
    "lineHeight": 16,
    "letterSpacing": 1.2,
    "textTransform": 'uppercase' as const
  },
  "micro": {
    "fontFamily": fontFamily.body[600],
    "fontSize": 11,
    "lineHeight": 14,
    "letterSpacing": 0.6
  },
  "button": {
    "fontFamily": fontFamily.body[700],
    "fontSize": 16,
    "lineHeight": 20,
    "letterSpacing": 0.2
  }
};

export const space = {
  "0": 0,
  "1": 4,
  "2": 8,
  "3": 12,
  "4": 16,
  "5": 20,
  "6": 24,
  "8": 32,
  "10": 40,
  "12": 48,
  "16": 64
} as const;

export const radius = {
  "xs": 6,
  "sm": 10,
  "md": 16,
  "lg": 24,
  "xl": 32,
  "pill": 999
} as const;

export const layout = {
  "screenPadding": 20,
  "cardPadding": 20,
  "cardGap": 12,
  "tabBarHeight": 64,
  "minTouch": 44
} as const;

export const opacity = {
  "disabled": 0.38,
  "pressed": 0.88
} as const;

export const motion = {
  "duration": {
    "fast": 120,
    "base": 220,
    "slow": 400,
    "celebrate": 1200
  },
  "easing": {
    "standard": "cubic-bezier(0.2, 0, 0, 1)",
    "emphasized": "cubic-bezier(0.3, 0, 0, 1.3)"
  }
} as const;

// Chart roles: resolve against the active color set.
export const chartRoles = (c: typeof light) => ({
  me: c.accent,
  duo: c.duo,
  groupAverage: c.neutralLine,
  others: ["#5B8DEF", "#2BB3A3", "#E0619B"],
  daySuccess: c.success,
  daySaved: c.reward,
  dayMissed: c.danger,
  dayToday: c.accent,
  dayEmpty: c.dayEmpty,
  milestone: c.reward,
});

export const lightTheme = { mode: 'light' as const, color: light, brand, type, space, radius, layout, motion, opacity, chart: chartRoles(light) };
export const darkTheme = { mode: 'dark' as const, color: dark, brand, type, space, radius, layout, motion, opacity, chart: chartRoles(dark) };
export type Theme = Omit<typeof lightTheme, "mode"> & { mode: "light" | "dark" };
