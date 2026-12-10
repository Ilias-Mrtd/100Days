import type { AvatarConfig, BeardStyle, BodyType, GoalPeriod, HairStyle, SceneKind, Stats } from './types';

/** Couleurs perso des objectifs et des profils (index stocké dans Firestore). */
export const Palette = {
  colors: ['#5B5BD6', '#FF8A3D', '#2BB3A3', '#E0619B', '#3FB950', '#9B6BFF', '#3B82F6', '#E5484D'],
  color(index: number) {
    const list = Palette.colors;
    return list[Math.abs(index) % list.length];
  },
};

export const AvatarColors = {
  skins: ['#FFDEC4', '#F5C7A3', '#DEA880', '#BD855C', '#8C5E40', '#61402B'],
  hairColors: ['#1F1714', '#543621', '#9E6633', '#E6BF73', '#B34026', '#BFBFC7'],
  eyeColors: ['#40291A', '#734D26', '#40804D', '#4073BF'],
  outfits: ['#4F61F5', '#FF9500', '#30B0C7', '#FF2D55', '#34C759', '#AF52DE', '#333333', '#FF3B30'],
};

export const bodyTypes: { id: BodyType; label: string }[] = [
  { id: 'male', label: 'Homme' },
  { id: 'female', label: 'Femme' },
];
export const hairStyles: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Court' },
  { id: 'buzzed', label: 'Rasé' },
  { id: 'long', label: 'Long' },
  { id: 'bun', label: 'Chignons' },
  { id: 'bald', label: 'Chauve' },
];
export const beardStyles: { id: BeardStyle; label: string }[] = [
  { id: 'none', label: 'Non' },
  { id: 'full', label: 'Oui' },
];
export const sceneKinds: { id: SceneKind; label: string; color: string }[] = [
  { id: 'mountains', label: 'Glacier', color: '#5C8FFA' },
  { id: 'city', label: 'Néon', color: '#9E61FF' },
  { id: 'beach', label: 'Lagon', color: '#2ECCD1' },
  { id: 'forest', label: 'Jungle', color: '#4DC775' },
  { id: 'desert', label: 'Dune', color: '#FFA34D' },
];

export const defaultAvatar = (): AvatarConfig => ({
  body: 'male', skin: 2, hair: 'short', hairColor: 0, beard: 'none', eyeColor: 0, outfit: 0, scene: 'mountains',
});

const clamp = (value: number, max: number) => Math.min(Math.max(value | 0, 0), max - 1);

export function avatarFrom(data: any): AvatarConfig | null {
  if (!data || typeof data !== 'object') return null;
  const hair = data.hair === 'fade' ? 'buzzed' : data.hair;
  return {
    body: data.body === 'female' ? 'female' : 'male',
    skin: clamp(data.skin ?? 2, AvatarColors.skins.length),
    hair: hairStyles.some((h) => h.id === hair) ? hair : 'short',
    hairColor: clamp(data.hairColor ?? 0, AvatarColors.hairColors.length),
    beard: data.beard === 'full' ? 'full' : 'none',
    eyeColor: clamp(data.eyeColor ?? 0, AvatarColors.eyeColors.length),
    outfit: clamp(data.outfit ?? 0, AvatarColors.outfits.length),
    scene: sceneKinds.some((s) => s.id === data.scene) ? data.scene : 'mountains',
  };
}

/** Apparence par défaut d'un ami qui n'a pas encore créé son perso. */
export function placeholderAvatar(seed: number): AvatarConfig {
  const s = Math.abs(seed);
  const female = seed % 3 === 0;
  return {
    body: female ? 'female' : 'male',
    skin: s % 6,
    hair: female ? (['long', 'bun'] as const)[s % 2] : (['short', 'buzzed'] as const)[s % 2],
    hairColor: Math.floor(s / 2) % 4,
    beard: 'none',
    eyeColor: 0,
    outfit: s % AvatarColors.outfits.length,
    scene: sceneKinds[s % sceneKinds.length].id,
  };
}

export function seedOf(id: string) {
  let seed = 0;
  for (const char of id) seed = (seed + char.charCodeAt(0)) | 0;
  return seed;
}

export function initials(name: string) {
  const letters = name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('');
  return letters ? letters.toUpperCase() : '?';
}

export type GoalTemplate = {
  title: string;
  icon: string;
  colorIndex: number;
  period: GoalPeriod;
  target: number;
  slots: string[];
};

export const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const goalTemplates: GoalTemplate[] = [
  { title: 'Prière', icon: 'moon.stars.fill', colorIndex: 4, period: 'day', target: 5, slots: prayers },
  { title: 'Salle de sport', icon: 'dumbbell.fill', colorIndex: 1, period: 'week', target: 4, slots: [] },
  { title: 'Coran', icon: 'book.closed.fill', colorIndex: 2, period: 'day', target: 1, slots: [] },
  { title: 'Course à pied', icon: 'figure.run', colorIndex: 7, period: 'week', target: 3, slots: [] },
  { title: 'Lecture', icon: 'book.fill', colorIndex: 5, period: 'day', target: 1, slots: [] },
  { title: "Boire de l'eau", icon: 'drop.fill', colorIndex: 6, period: 'day', target: 8, slots: [] },
  { title: 'Révisions', icon: 'graduationcap.fill', colorIndex: 0, period: 'day', target: 1, slots: [] },
  { title: 'Dormir avant minuit', icon: 'bed.double.fill', colorIndex: 0, period: 'day', target: 1, slots: [] },
  { title: 'Marcher 10 000 pas', icon: 'figure.walk', colorIndex: 4, period: 'day', target: 1, slots: [] },
  { title: 'Méditation', icon: 'leaf.fill', colorIndex: 2, period: 'day', target: 1, slots: [] },
];

export const goalIcons = [
  'star.fill', 'moon.stars.fill', 'sun.max.fill', 'book.closed.fill', 'book.fill', 'dumbbell.fill',
  'figure.run', 'figure.walk', 'figure.strengthtraining.traditional', 'bicycle', 'figure.pool.swim',
  'soccerball', 'basketball.fill', 'drop.fill', 'fork.knife', 'carrot.fill', 'bed.double.fill',
  'leaf.fill', 'heart.fill', 'brain.head.profile', 'graduationcap.fill', 'pencil', 'laptopcomputer',
  'music.note', 'paintbrush.fill', 'iphone.slash', 'dollarsign.circle.fill', 'hands.and.sparkles.fill',
  'house.fill', 'checkmark.seal.fill',
];

export type Badge = { id: string; title: string; detail: string; icon: string; isUnlocked: boolean };

/** Badges du profil : ils ne se perdent jamais. */
export function badges(stats: Stats, inChallenge: boolean, hundredSuccesses: number): Badge[] {
  const best = stats.bestStreak;
  const streakBadge = (days: number, title: string, icon: string): Badge => ({
    id: `streak${days}`, title, detail: `${days} jours parfaits d'affilée`, icon, isUnlocked: best >= days,
  });
  return [
    { id: 'first', title: 'Premier pas', detail: 'Une première journée parfaite', icon: 'figure.walk', isUnlocked: best >= 1 },
    streakBadge(7, 'Une semaine', 'calendar'),
    streakBadge(14, 'Deux semaines', 'bolt.fill'),
    streakBadge(30, 'Un mois', 'medal.fill'),
    { id: 'hundred50', title: 'Mi-parcours', detail: '50 jours réussis dans le défi 100 jours', icon: 'flag.fill', isUnlocked: hundredSuccesses >= 50 },
    { id: 'hundred100', title: 'Finisher', detail: '100 jours réussis', icon: 'crown.fill', isUnlocked: hundredSuccesses >= 100 },
    { id: 'muscle', title: 'Costaud', detail: 'Perso bien musclé (muscu régulière)', icon: 'dumbbell.fill', isUnlocked: stats.muscle >= 0.7 },
    { id: 'lean', title: 'Affûté', detail: 'Plus de ventre (cardio régulier)', icon: 'figure.run', isUnlocked: stats.belly <= 0.05 },
    { id: 'team', title: "Esprit d'équipe", detail: "Faire partie d'un défi commun", icon: 'person.3.fill', isUnlocked: inChallenge },
  ];
}

/** Phrases du jour (une par jour, tour à tour). */
export const dailyQuotes = [
  'Une promesse tenue de plus.',
  "Regarde d'où tu viens.",
  'Petit pas, chaque jour.',
  "Aujourd'hui compte.",
  'Fais-le pour le toi du jour 100.',
  'La régularité bat le talent.',
  'Pas parfait, mais présent.',
];
