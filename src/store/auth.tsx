import { GoogleSignin, isCancelledResponse, isErrorWithCode, statusCodes } from '@react-native-google-signin/google-signin';
import {
  EmailAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, deleteUser, onAuthStateChanged,
  reauthenticateWithCredential, sendPasswordResetEmail, signInWithCredential, signInWithEmailAndPassword,
  signOut as firebaseSignOut, updatePassword, verifyBeforeUpdateEmail, type User,
} from 'firebase/auth';
import {
  collection, deleteDoc, deleteField, doc, getDoc, getDocs, onSnapshot, serverTimestamp, updateDoc, writeBatch,
} from 'firebase/firestore';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { auth, db, googleIosClientId } from '@/lib/firebase';
import { addDaysKey, todayKey } from '@/lib/dates';
import { avatarFrom } from '@/model/catalog';
import type { AvatarConfig, UserProfile } from '@/model/types';

export type AuthState =
  | { kind: 'loading' }
  | { kind: 'signedOut' }
  | { kind: 'needsProfile' }
  | { kind: 'signedIn'; profile: UserProfile };

export class AuthError extends Error {}
export class Cancelled extends Error {}

/** Traduit les erreurs Firebase en messages lisibles. */
export function readable(error: unknown): string {
  if (error instanceof AuthError) return error.message;
  const code = (error as { code?: string })?.code ?? '';
  const messages: Record<string, string> = {
    'auth/invalid-email': 'Adresse e-mail invalide.',
    'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail. Connecte-toi.',
    'auth/weak-password': 'Mot de passe trop faible (6 caractères minimum).',
    'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/user-not-found': 'E-mail ou mot de passe incorrect.',
    'auth/network-request-failed': 'Pas de connexion internet.',
    'auth/too-many-requests': 'Trop de tentatives, réessaie dans quelques minutes.',
    'auth/requires-recent-login': "Pour ça, reconnecte-toi d'abord puis réessaie.",
    'auth/account-exists-with-different-credential':
      'Un compte existe déjà avec cet e-mail via une autre méthode de connexion.',
    'permission-denied': "Action refusée par le serveur.",
    unavailable: 'Pas de connexion internet.',
  };
  return messages[code] ?? (error instanceof Error ? error.message : 'Une erreur est survenue.');
}

export const Username = {
  normalize(raw: string) {
    return raw.trim().replace(/^@+/, '').toLowerCase();
  },
  isValid(username: string) {
    return /^[a-z0-9._]{3,20}$/.test(username);
  },
};

export type Availability = 'idle' | 'checking' | 'available' | 'unchanged' | 'taken' | 'invalid';

export const availabilityMessage = (state: Availability, username: string) => {
  switch (state) {
    case 'available': return `@${username} est disponible.`;
    case 'taken': return `@${username} est déjà pris.`;
    case 'unchanged': return "C'est ton pseudo actuel.";
    default: return '3 à 20 caractères : lettres minuscules, chiffres, point ou tiret bas.';
  }
};

function profileFrom(uid: string, data: any): UserProfile {
  const hundred = data?.hundred;
  return {
    uid,
    username: data.username,
    displayName: data.displayName ?? data.username,
    colorIndex: data.colorIndex ?? 0,
    avatar: avatarFrom(data.avatar),
    hundred: hundred && typeof hundred.start === 'string' ? { start: hundred.start, days: hundred.days ?? '' } : null,
  };
}

type AuthContextValue = ReturnType<typeof useAuthService>;
const AuthContext = createContext<AuthContextValue | null>(null);

GoogleSignin.configure({ iosClientId: googleIosClientId });

function useAuthService() {
  const [state, setState] = useState<AuthState>({ kind: 'loading' });
  const [user, setUser] = useState<User | null>(null);
  const suggestedName = useRef('');

  useEffect(() => onAuthStateChanged(auth, (next) => {
    setUser(next);
    if (!next) {
      setState({ kind: 'signedOut' });
      suggestedName.current = '';
    } else if (!suggestedName.current) {
      suggestedName.current = next.displayName ?? '';
    }
  }), []);

  // Le profil en direct : avatar, défi 100 jours, prénom…
  useEffect(() => {
    if (!user) return;
    return onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      const data = snapshot.data();
      if (data && typeof data.username === 'string') {
        setState({ kind: 'signedIn', profile: profileFrom(user.uid, data) });
      } else if (!snapshot.metadata.hasPendingWrites) {
        setState({ kind: 'needsProfile' });
      }
    }, () => setState({ kind: 'needsProfile' }));
  }, [user]);

  const profile = state.kind === 'signedIn' ? state.profile : null;

  return useMemo(() => {
    async function isAvailable(username: string): Promise<boolean | null> {
      if (!Username.isValid(username)) return null;
      try {
        const snapshot = await getDoc(doc(db, 'usernames', username));
        return !snapshot.exists();
      } catch {
        return null;
      }
    }

    async function reauthenticate(password: string) {
      const current = auth.currentUser;
      if (!current?.email) throw new AuthError('La connexion a échoué, réessaie.');
      const credential = EmailAuthProvider.credential(current.email, password);
      return (await reauthenticateWithCredential(current, credential)).user;
    }

    return {
      state,
      profile,
      suggestedName: () => suggestedName.current,

      get email() {
        return auth.currentUser?.email ?? null;
      },
      get usesPassword() {
        return auth.currentUser?.providerData.some((p) => p.providerId === 'password') ?? false;
      },
      get providerName() {
        const ids = auth.currentUser?.providerData.map((p) => p.providerId) ?? [];
        if (ids.includes('apple.com')) return 'Apple';
        if (ids.includes('google.com')) return 'Google';
        return null;
      },

      async signUp(email: string, password: string, confirmation: string) {
        if (password !== confirmation) throw new AuthError('Les mots de passe ne correspondent pas.');
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      },

      async signIn(email: string, password: string) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      },

      async resetPassword(email: string) {
        await sendPasswordResetEmail(auth, email.trim());
      },

      async signInWithGoogle() {
        try {
          await GoogleSignin.hasPlayServices();
          const response = await GoogleSignin.signIn();
          if (isCancelledResponse(response)) throw new Cancelled();
          const { idToken, user: googleUser } = response.data;
          if (!idToken) throw new AuthError('La connexion a échoué, réessaie.');
          if (googleUser.name) suggestedName.current = googleUser.name;
          await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
        } catch (error) {
          if (isErrorWithCode(error) && error.code === statusCodes.SIGN_IN_CANCELLED) throw new Cancelled();
          throw error;
        }
      },

      isAvailable,

      async checkAvailability(raw: string, current?: string): Promise<Availability> {
        const username = Username.normalize(raw);
        if (!username) return 'idle';
        if (username === current) return 'unchanged';
        if (!Username.isValid(username)) return 'invalid';
        return (await isAvailable(username)) === false ? 'taken' : 'available';
      },

      async createProfile(rawUsername: string, rawName: string, colorIndex: number) {
        const uid = auth.currentUser?.uid;
        if (!uid) throw new AuthError('La connexion a échoué, réessaie.');
        const username = Username.normalize(rawUsername);
        const displayName = rawName.trim();
        if (!displayName) throw new AuthError('Entre ton prénom.');
        if (!Username.isValid(username)) throw new AuthError(availabilityMessage('invalid', username));
        if ((await isAvailable(username)) === false) throw new AuthError('Ce pseudo est déjà pris.');
        const batch = writeBatch(db);
        batch.set(doc(db, 'usernames', username), { uid });
        batch.set(doc(db, 'users', uid), { username, displayName, colorIndex, createdAt: serverTimestamp() });
        try {
          await batch.commit();
        } catch (error) {
          if ((error as { code?: string }).code === 'permission-denied') throw new AuthError('Ce pseudo est déjà pris.');
          throw error;
        }
      },

      async updateProfile(rawName: string, rawUsername: string, colorIndex: number) {
        if (!profile) return;
        const username = Username.normalize(rawUsername);
        const displayName = rawName.trim();
        if (!displayName) throw new AuthError('Entre ton prénom.');
        if (!Username.isValid(username)) throw new AuthError(availabilityMessage('invalid', username));
        const batch = writeBatch(db);
        if (username !== profile.username) {
          if ((await isAvailable(username)) === false) throw new AuthError('Ce pseudo est déjà pris.');
          batch.set(doc(db, 'usernames', username), { uid: profile.uid });
          batch.delete(doc(db, 'usernames', profile.username));
        }
        batch.update(doc(db, 'users', profile.uid), { username, displayName, colorIndex });
        try {
          await batch.commit();
        } catch (error) {
          if ((error as { code?: string }).code === 'permission-denied') throw new AuthError('Ce pseudo est déjà pris.');
          throw error;
        }
      },

      async updateAvatar(avatar: AvatarConfig) {
        if (!profile) return;
        await updateDoc(doc(db, 'users', profile.uid), { avatar });
      },

      /** Lance le défi 100 jours : le jour 1, c'est demain. */
      async startHundred() {
        if (!profile) return;
        await updateDoc(doc(db, 'users', profile.uid), { hundred: { start: addDaysKey(todayKey(), 1), days: '' } });
      },

      async stopHundred() {
        if (!profile) return;
        await updateDoc(doc(db, 'users', profile.uid), { hundred: deleteField() });
      },

      async changeEmail(newEmail: string, password: string) {
        const current = await reauthenticate(password);
        await verifyBeforeUpdateEmail(current, newEmail.trim());
      },

      async changePassword(currentPassword: string, next: string, confirmation: string) {
        if (next !== confirmation) throw new AuthError('Les mots de passe ne correspondent pas.');
        const current = await reauthenticate(currentPassword);
        await updatePassword(current, next);
      },

      async signOut() {
        try {
          await GoogleSignin.signOut();
        } catch {}
        await firebaseSignOut(auth);
      },

      /** Supprime le profil, les amitiés, les objectifs, l'agenda, le pseudo, puis le compte. */
      async deleteAccount() {
        const current = auth.currentUser;
        if (!current) return;
        const lastSignIn = current.metadata.lastSignInTime ? new Date(current.metadata.lastSignInTime) : null;
        if (lastSignIn && Date.now() - lastSignIn.getTime() > 4 * 60_000) {
          throw new AuthError('Pour supprimer ton compte, déconnecte-toi puis reconnecte-toi, et réessaie tout de suite.');
        }
        const uid = current.uid;
        const userRef = doc(db, 'users', uid);
        const friends = await getDocs(collection(userRef, 'friends'));
        let batch = writeBatch(db);
        for (const friend of friends.docs) {
          batch.delete(friend.ref);
          batch.delete(doc(db, 'users', friend.id, 'friends', uid));
        }
        for (const name of ['goals', 'days', 'tasks']) {
          for (const item of (await getDocs(collection(userRef, name))).docs) batch.delete(item.ref);
          await batch.commit();
          batch = writeBatch(db);
        }
        if (profile) batch.delete(doc(db, 'usernames', profile.username));
        batch.delete(userRef);
        await batch.commit();
        await deleteUser(current);
        await this.signOut();
      },
    };
  }, [state, profile]);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const value = useAuthService();
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider manquant');
  return context;
}

/** Le profil connecté (les écrans de session ne s'affichent que connecté). */
export function useProfile(): UserProfile {
  const { profile } = useAuth();
  if (!profile) throw new Error('Pas de profil');
  return profile;
}

export { deleteDoc };
