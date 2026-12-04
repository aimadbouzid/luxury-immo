#!/usr/bin/env bash
# ===========================================================
#  LUXURY IMMO — mise à jour du site sur le VPS
#
#  Le serveur est déjà configuré (nginx + certificat).
#  Ce script ne fait QUE remplacer les fichiers du site.
#  Il ne touche pas à nginx, ni aux autres sites hébergés
#  (mylta, admer, azla, takhfid, finance…).
#
#  Usage :  bash deploy/deployer.sh
# ===========================================================
set -euo pipefail

SERVEUR="${1:-169.58.177.255}"
UTILISATEUR="${2:-root}"
RACINE="/var/www/luxury-immo"
PROJET="$(cd "$(dirname "$0")/.." && pwd)"

cd "$PROJET"

echo "==> Envoi des fichiers vers $UTILISATEUR@$SERVEUR:$RACINE"
# COPYFILE_DISABLE évite les fichiers macOS ._*
COPYFILE_DISABLE=1 scp index.html styles.css script.js config.js \
  "$UTILISATEUR@$SERVEUR:$RACINE/"

echo "==> Droits et nettoyage"
ssh "$UTILISATEUR@$SERVEUR" "rm -f $RACINE/._*; chown -R www-data:www-data $RACINE; chmod -R 755 $RACINE"

echo "==> Vérification"
CODE=$(curl -sS -o /dev/null -w '%{http_code}' https://luxury.169-58-177-255.nip.io/)
echo "    https://luxury.169-58-177-255.nip.io/ -> $CODE"

[ "$CODE" = "200" ] && echo "Terminé." || { echo "!! Le site ne répond pas correctement." >&2; exit 1; }
