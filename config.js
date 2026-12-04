/* ===========================================================
   LUXURY IMMO — RÉGLAGES
   Le seul fichier à modifier au quotidien.
   =========================================================== */

const CONFIG = {

  /* -------- 1. WhatsApp de l'agence --------
     Format international, sans "+", sans espaces.           */
  whatsapp: "213557940011",


  /* -------- 2. Vidéo de fond du hero --------
     Colle un lien YouTube : il devient le fond animé
     du haut de la page (sans son, en boucle, sans contrôles).
     Laisse "" pour garder la photo.
     Tous les formats de lien marchent :
       https://www.youtube.com/watch?v=XXXXXXXXXXX
       https://youtu.be/XXXXXXXXXXX
       https://www.youtube.com/shorts/XXXXXXXXXXX          */
  heroVideo: "",


  /* -------- 3. Vidéos des biens --------
     Ajoute une ligne par vidéo. Seul "url" est obligatoire :
     la miniature est récupérée automatiquement sur YouTube.
     Liste vide = la section disparaît de la page.           */
  videos: [
    // { url: "https://youtu.be/XXXXXXXXXXX", titre: "Duplex F4 — Hydra", lieu: "Alger" },
    // { url: "https://youtu.be/XXXXXXXXXXX", titre: "F3 vue mer",        lieu: "Oran"  },
  ],


  /* -------- 4. Textes de la section vidéos -------- */
  videosTitre: "Entrez avant<br><em>même de visiter.</em>",
  videosIntro: "Chaque bien filmé en conditions réelles. Pas de retouche, pas de grand-angle trompeur."
};
