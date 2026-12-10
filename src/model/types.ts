import type { DayKey } from '@/lib/dates';

export type GoalPeriod = 'day' | 'week';

/** Un objectif récurrent : « 5 prières par jour », « 4 séances de sport par semaine »… */
export type Goal = {
  id: string;
  title: string;
  /** Nom de symbole SF (« dumbbell.fill »), gardé tel quel pour rester compatible avec les données existantes. */
  icon: string;
  colorIndex: number;
  period: GoalPeriod;
  target: number;
  /** Étapes nommées à cocher (ex. Fajr, Dhuhr…). Vide = un simple compteur. */
  slots: string[];
  /** Objectifs quotidiens : jours concernés (1 = dimanche … 7 = samedi). Vide = tous les jours. */
  weekdays: number[];
  isPublic: boolean;
  challengeID?: string;
  createdAt: Date;
  order: number;
};

/** Ce que j'ai validé un jour donné : users/{uid}/days/{yyyy-MM-dd}. */
export type DayLog = {
  key: DayKey;
  counts: Record<string, number>;
  checked: Record<string, number[]>;
};

/** Une tâche ponctuelle dans l'agenda. */
export type TaskItem = {
  id: string;
  title: string;
  day: DayKey;
  time: Date | null;
  notes: string;
  isDone: boolean;
  remind: boolean;
};

/** Un défi commun entre amis : challenges/{id}. */
export type Challenge = {
  id: string;
  title: string;
  icon: string;
  colorIndex: number;
  period: GoalPeriod;
  target: number;
  slots: string[];
  owner: string;
  members: string[];
  invited: string[];
  ownerName: string;
  createdAt: Date;
};

/** La progression d'un membre dans un défi : challenges/{id}/members/{uid}. */
export type ChallengeEntry = {
  id: string;
  name: string;
  username: string;
  colorIndex: number;
  counts: Record<string, number>;
  streak: number;
};

/** Résumé publié dans users/{uid}.stats, lisible par les amis. */
export type Stats = {
  streak: number;
  bestStreak: number;
  weekRate: number;
  todayRate: number;
  weekPoints: number;
  muscle: number;
  belly: number;
  updatedAt: Date;
};

export const emptyStats = (): Stats => ({
  streak: 0, bestStreak: 0, weekRate: 0, todayRate: 0, weekPoints: 0, muscle: 0, belly: 0.4, updatedAt: new Date(0),
});

/** Le défi 100 jours : users/{uid}.hundred. */
export type Hundred = {
  /** Jour 1 (le lendemain du lancement). */
  start: DayKey;
  /** Statut de chaque jour écoulé, publié pour les amis : s = réussi, m = raté, r = sans objectif, p = en cours. */
  days: string;
};

export type BodyType = 'male' | 'female';
export type HairStyle = 'short' | 'buzzed' | 'long' | 'bun' | 'bald';
export type BeardStyle = 'none' | 'full';
export type SceneKind = 'mountains' | 'city' | 'beach' | 'forest' | 'desert';

/** L'apparence du perso : users/{uid}.avatar. */
export type AvatarConfig = {
  body: BodyType;
  skin: number;
  hair: HairStyle;
  hairColor: number;
  beard: BeardStyle;
  eyeColor: number;
  outfit: number;
  scene: SceneKind;
};

/** Ce qui fait évoluer le perso : silhouette (sport) et humeur du jour. */
export type CharacterState = {
  /** 0 = pas musclé, 1 = très musclé. */
  muscle: number;
  /** 0 = affûté, 1 = petit ventre. */
  belly: number;
  /** Avancement du jour (0…1) : danse quand la journée est complète. */
  today: number;
  /** false tant que rien n'est coché aujourd'hui : il flotte dans sa cuve. */
  awake: boolean;
};

export type UserProfile = {
  uid: string;
  username: string;
  displayName: string;
  colorIndex: number;
  avatar: AvatarConfig | null;
  hundred: Hundred | null;
};

export type Friend = {
  id: string;
  realName: string;
  username: string;
  colorIndex: number;
  stats: Stats;
  avatar: AvatarConfig;
  hundred: Hundred | null;
  nickname?: string;
  isFavorite: boolean;
  /** Nom affiché : le surnom s'il y en a un. */
  name: string;
};

export type FriendRequest = {
  id: string;
  fromID: string;
  name: string;
  username: string;
  colorIndex: number;
};

export type Conversation = {
  id: string;
  members: string[];
  lastMessage: string;
  lastSender: string;
  lastAt: Date;
  readAt: Record<string, Date>;
  lastKind?: string;
};

export type ChatMessage = {
  id: string;
  senderID: string;
  text: string;
  date: Date;
  isPending: boolean;
  kind?: string;
};

export const NUDGE_KIND = 'nudge';
