#!/bin/bash
# Prépare RiseUp pour Xcode : à lancer une fois (et après chaque mise à jour de l'app).
set -e
cd "$(dirname "$0")"

vert() { printf "\n\033[32m✅ %s\033[0m\n" "$1"; }
etape() { printf "\n\033[36m▶ %s\033[0m\n" "$1"; }
stop() { printf "\n\033[31m❌ %s\033[0m\n\n" "$1"; read -r -p "Appuie sur Entrée pour fermer."; exit 1; }

echo "=============================="
echo "   Installation de RiseUp"
echo "=============================="

etape "Vérification de Xcode"
[ -d /Applications/Xcode.app ] || { open "macappstore://apps.apple.com/app/xcode/id497799835"; stop "Xcode n'est pas installé. Installe-le depuis l'App Store (ça vient de s'ouvrir), lance-le une fois, puis relance ce fichier."; }

etape "Vérification de Node.js"
if ! command -v node >/dev/null 2>&1; then
  open "https://nodejs.org/fr/download"
  stop "Node.js n'est pas installé. Télécharge l'installeur « macOS » sur la page qui vient de s'ouvrir, installe-le, puis relance ce fichier."
fi

etape "Vérification de CocoaPods"
if ! command -v pod >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then
    brew install cocoapods
  else
    echo "Installation de CocoaPods (ton mot de passe de Mac peut être demandé, c'est normal, rien ne s'affiche quand tu tapes) :"
    sudo gem install cocoapods || stop "Impossible d'installer CocoaPods. Envoie une capture de cette fenêtre à Ilias."
  fi
fi

# Identifiant d'app unique pour ce Mac (obligatoire avec un compte Apple gratuit).
ID_FILE=".bundle-id"
if [ ! -f "$ID_FILE" ]; then
  nom=$(whoami | tr -cd 'a-zA-Z0-9' | tr 'A-Z' 'a-z')
  echo "com.riseup.${nom}$((RANDOM % 9000 + 1000))" > "$ID_FILE"
fi
export RISEUP_BUNDLE_ID=$(cat "$ID_FILE")

etape "Téléchargement des modules (quelques minutes)"
npm install --no-audit --no-fund

etape "Préparation du projet Xcode (quelques minutes)"
npx expo prebuild --platform ios --clean --no-install
(cd ios && pod install)

# L'app embarque son code et marche sans ordinateur à côté.
sed -i '' '/<LaunchAction/,/>/ s/buildConfiguration = "Debug"/buildConfiguration = "Release"/' ios/RiseUp.xcodeproj/xcshareddata/xcschemes/RiseUp.xcscheme

vert "C'est prêt ! Xcode va s'ouvrir. Suis la suite du guide (étape 3)."
open ios/RiseUp.xcworkspace
