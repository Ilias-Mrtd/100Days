/**
 * Jours de l'app : texte "2026-12-01" (identifiant des documents Firestore), semaine du lundi au dimanche,
 * fuseau du téléphone (comme l'ancienne version, pour garder les mêmes données).
 */

export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function addDaysKey(key: DayKey, days: number): DayKey {
  return dayKey(addDays(fromKey(key), days));
}

export function todayKey(): DayKey {
  return dayKey(new Date());
}

/** Nombre de jours entre deux dates (b - a), en jours calendaires. */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000);
}

export function isSameDay(a: Date, b: Date): boolean {
  return dayKey(a) === dayKey(b);
}

/** 1 = dimanche … 7 = samedi (même convention que l'app iOS d'origine). */
export function weekday(date: Date): number {
  return date.getDay() + 1;
}

/** Les 7 jours (lundi → dimanche) de la semaine qui contient `date`. */
export function week(date: Date): Date[] {
  const day = startOfDay(date);
  const offset = (day.getDay() + 6) % 7;
  const monday = addDays(day, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function sameWeek(a: Date, b: Date): boolean {
  return dayKey(week(a)[0]) === dayKey(week(b)[0]);
}

export const Weekday = {
  /** Lundi en premier. */
  ordered: [2, 3, 4, 5, 6, 7, 1],
  letters: { 1: 'D', 2: 'L', 3: 'M', 4: 'M', 5: 'J', 6: 'V', 7: 'S' } as Record<number, string>,
  names: { 1: 'dim.', 2: 'lun.', 3: 'mar.', 4: 'mer.', 5: 'jeu.', 6: 'ven.', 7: 'sam.' } as Record<number, string>,
  short(days: number[]): string {
    return Weekday.ordered.filter((d) => days.includes(d)).map((d) => Weekday.names[d]).join(' ');
  },
};

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const Format = {
  /** « Dimanche 6 décembre » */
  longDate(date: Date): string {
    return capitalize(`${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`);
  },
  /** « 6 déc. » */
  shortDate(date: Date): string {
    return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
  },
  /** « Aujourd'hui », « Demain », « Hier » ou « Mardi 3 décembre ». */
  dayTitle(date: Date): string {
    const diff = daysBetween(new Date(), date);
    if (diff === 0) return "Aujourd'hui";
    if (diff === 1) return 'Demain';
    if (diff === -1) return 'Hier';
    return Format.longDate(date);
  },
  time(date: Date): string {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  },
  percent(value: number): string {
    return `${Math.round(Math.min(Math.max(value, 0), 1) * 100)} %`;
  },
  /** Liste des discussions : « 14:32 », « Hier », « lundi » ou « 12/10 ». */
  listDate(date: Date): string {
    const diff = daysBetween(date, new Date());
    if (diff === 0) return Format.time(date);
    if (diff === 1) return 'Hier';
    if (diff < 7) return DAYS[date.getDay()];
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
  },
  /** Séparateur dans une discussion. */
  separator(date: Date): string {
    const diff = daysBetween(date, new Date());
    if (diff === 0) return `Aujourd'hui ${Format.time(date)}`;
    if (diff === 1) return `Hier ${Format.time(date)}`;
    return `${DAYS[date.getDay()].slice(0, 3)}. ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${Format.time(date)}`;
  },
};
