#!/usr/bin/env bash
# ===========================================================
#  LUXURY IMMO — déploiement vers le VPS
#  À exécuter depuis CE Mac, dans le dossier du projet :
#     bash deploy/deployer.sh
#  Ou vers l'autre serveur :
#     bash deploy/deployer.sh 169.58.185.35
# ===========================================================
set -euo pipefail

SERVEUR="${1:-169.58.177.255}"
UTILISATEUR="${2:-root}"
PROJET="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Préparation de l'archive"
cd "$PROJET"
tar -czf deploy/luxury-immo.tar.gz index.html styles.css script.js config.js
echo "    $(du -h deploy/luxury-immo.tar.gz | cut -f1)"

echo "==> Envoi vers $UTILISATEUR@$SERVEUR"
scp deploy/luxury-immo.tar.gz "$UTILISATEUR@$SERVEUR:/tmp/luxury-immo.tar.gz"
scp deploy/install-serveur.sh "$UTILISATEUR@$SERVEUR:/tmp/install-serveur.sh"

echo "==> Installation sur le serveur"
ssh "$UTILISATEUR@$SERVEUR" 'bash /tmp/install-serveur.sh && rm -f /tmp/luxury-immo.tar.gz /tmp/install-serveur.sh'

echo
echo "Terminé : http://$SERVEUR/"
