# RiseUp 🔥

L'app pour se lancer des défis de 100 jours entre potes : objectifs, agenda, et on se motive ensemble.

---

## 📲 Installer l'app sur ton iPhone

Tu as besoin d'un **Mac**, de ton **iPhone**, de son **câble**, et d'un **compte Apple** (celui de ton iPhone suffit, c'est gratuit).
Compte environ 30 minutes la première fois (surtout du téléchargement).

### Étape 1 : Télécharger l'app

1. Sur cette page, clique sur le bouton vert **`<> Code`** en haut, puis sur **Download ZIP**.
2. Ouvre le fichier téléchargé : ça crée un dossier **`100Days-main`** dans ton dossier Téléchargements.

### Étape 2 : Lancer l'installeur

1. Si tu n'as pas **Xcode**, installe-le depuis l'App Store (c'est gros, ça peut prendre un moment), puis ouvre-le une fois et accepte ce qu'il demande.
2. Ouvre l'app **Terminal** (tape `Terminal` dans la recherche Spotlight, ⌘ + Espace).
3. Copie-colle cette ligne dedans, puis appuie sur Entrée :

   ```
   bash ~/Downloads/100Days-main/installer.command
   ```

4. Laisse tourner. Si un message te dit d'installer quelque chose (Node.js par exemple), fais-le, puis recolle la même ligne.
5. Quand c'est fini, **Xcode s'ouvre tout seul**.

### Étape 3 : Installer sur ton iPhone avec Xcode

1. **Branche ton iPhone** au Mac avec le câble. Sur l'iPhone, appuie sur **Se fier à cet ordinateur**.
2. Dans Xcode, à gauche, clique sur **RiseUp** (l'icône bleue tout en haut), puis sur l'onglet **Signing & Capabilities**.
3. Dans **Team**, choisis **Add an Account…** et connecte-toi avec ton compte Apple. Puis sélectionne ton nom (« *Ton Nom (Personal Team)* »).
4. Tout en haut au milieu de la fenêtre, clique sur le nom de l'appareil et choisis **ton iPhone**.
5. Appuie sur le bouton **▶︎** (en haut à gauche). La première compilation prend quelques minutes.

### Étape 4 : Autoriser l'app sur l'iPhone (la première fois)

- Si l'iPhone parle de **Mode développeur** : va dans **Réglages → Confidentialité et sécurité → Mode développeur**, active-le, et laisse l'iPhone redémarrer. Puis rappuie sur ▶︎ dans Xcode.
- Si l'app refuse de s'ouvrir (« développeur non approuvé ») : va dans **Réglages → Général → VPN et gestion de l'appareil**, appuie sur ton adresse mail, puis sur **Faire confiance**.

C'est bon, l'app est sur ton écran d'accueil 🎉

---

## ⚠️ À savoir

- **Tous les 7 jours, l'app arrête de s'ouvrir.** C'est la limite des comptes Apple gratuits. Pas de panique, tes données ne sont pas perdues : rebranche ton iPhone, ouvre Xcode (le projet est dans `100Days-main/ios/RiseUp.xcworkspace`) et rappuie sur ▶︎.
- **Mettre à jour l'app** : retélécharge le ZIP (étape 1, remplace l'ancien dossier), puis refais les étapes 2 et 3.
- Un problème ? Envoie une capture d'écran du message d'erreur à Ilias.

---

## 🛠️ Pour les devs

App Expo (React Native) + Firebase.

```bash
npm install
npx expo run:ios
```
