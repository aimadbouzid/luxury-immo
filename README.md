# Luxury Immo — landing page

Page d'accueil statique pour la capture de demandes clients.
Le visiteur laisse nom, prénom et numéro WhatsApp, choisit F2 / F3 / F4,
et sa demande part en message WhatsApp pré-rempli chez l'agence.

## Modifier le site

Tout se règle dans **`config.js`** :

| Réglage | Rôle |
|---|---|
| `whatsapp` | numéro de l'agence, format international sans `+` |
| `heroVideo` | lien YouTube utilisé en fond animé du haut de page (vide = photo) |
| `videos` | une ligne par visite filmée, miniature récupérée automatiquement |

Les autres fichiers :

- `index.html` — structure de la page
- `styles.css` — mise en forme (Archivo, noir profond, verre liquide)
- `script.js` — validation du formulaire, YouTube, interactions

## Développement local

```bash
python3 -m http.server 4173
```

Puis ouvrir http://localhost:4173

## Déploiement sur un serveur dédié

Le dossier `deploy/` (non publié ici) contient `deployer.sh` et
`install-serveur.sh` pour installer le site derrière nginx sur un VPS.
