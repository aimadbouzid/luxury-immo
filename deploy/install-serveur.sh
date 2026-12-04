#!/usr/bin/env bash
# ===========================================================
#  LUXURY IMMO — installation sur le serveur
#  À exécuter SUR le VPS, en root.
#  Installe nginx, publie le site, ouvre le pare-feu.
# ===========================================================
set -euo pipefail

RACINE="/var/www/luxury-immo"
ARCHIVE="/tmp/luxury-immo.tar.gz"

echo "==> 1/5  Installation de nginx"
if command -v apt-get >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y -qq nginx
elif command -v dnf >/dev/null 2>&1; then
  dnf install -y -q nginx
elif command -v yum >/dev/null 2>&1; then
  yum install -y -q nginx
else
  echo "!! Gestionnaire de paquets non reconnu. Installe nginx à la main." >&2
  exit 1
fi

echo "==> 2/5  Publication des fichiers dans $RACINE"
mkdir -p "$RACINE"
rm -rf "${RACINE:?}"/*
tar -xzf "$ARCHIVE" -C "$RACINE"
chown -R www-data:www-data "$RACINE" 2>/dev/null || chown -R nginx:nginx "$RACINE" 2>/dev/null || true
chmod -R 755 "$RACINE"

echo "==> 3/5  Configuration nginx"
CONF="/etc/nginx/sites-available/luxury-immo"
if [ ! -d /etc/nginx/sites-available ]; then
  CONF="/etc/nginx/conf.d/luxury-immo.conf"
fi

cat > "$CONF" <<'NGINX'
server {
    listen 80 default_server;
    listen [::]:80 default_server;

    server_name _;
    root /var/www/luxury-immo;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # cache des fichiers statiques
    location ~* \.(css|js|svg|jpg|jpeg|png|webp|woff2?)$ {
        expires 7d;
        add_header Cache-Control "public";
    }

    gzip on;
    gzip_types text/css application/javascript image/svg+xml;
    gzip_min_length 512;
}
NGINX

if [ -d /etc/nginx/sites-enabled ]; then
  ln -sf "$CONF" /etc/nginx/sites-enabled/luxury-immo
  rm -f /etc/nginx/sites-enabled/default
fi

echo "==> 4/5  Vérification et redémarrage"
nginx -t
systemctl enable nginx >/dev/null 2>&1 || true
systemctl restart nginx

echo "==> 5/5  Pare-feu"
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 'Nginx Full' || ufw allow 80/tcp
elif command -v firewall-cmd >/dev/null 2>&1; then
  firewall-cmd --permanent --add-service=http || true
  firewall-cmd --reload || true
fi

IP=$(hostname -I 2>/dev/null | awk '{print $1}')
echo
echo "============================================"
echo "  Site en ligne : http://${IP:-votre-ip}/"
echo "============================================"
