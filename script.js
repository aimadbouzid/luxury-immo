/* ===========================================================
   LUXURY IMMO — logique de la page
   Les réglages (WhatsApp, vidéos) sont dans config.js
   =========================================================== */

const WHATSAPP_AGENCE = (CONFIG.whatsapp || "").replace(/\D/g, "");

const form        = document.getElementById("leadForm");
const success     = document.getElementById("success");
const successText = document.getElementById("successText");
const successLink = document.getElementById("successLink");
const restartBtn  = document.getElementById("restart");

document.getElementById("year").textContent = new Date().getFullYear();

/* ===========================================================
   1. YOUTUBE — un lien suffit
   =========================================================== */

/* Extrait l'identifiant de n'importe quel format de lien YouTube */
function ytId(url) {
  if (!url) return "";
  const s = String(url).trim();
  const m = s.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^&]*&)*v=|embed\/|shorts\/|live\/|v\/))([A-Za-z0-9_-]{11})/
  );
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  return "";
}

function ytEmbed(id, opts) {
  const p = new URLSearchParams(Object.assign({
    rel: "0", modestbranding: "1", playsinline: "1", iv_load_policy: "3"
  }, opts || {}));
  return "https://www.youtube-nocookie.com/embed/" + id + "?" + p.toString();
}

/* ---------- Vidéo de fond du hero ---------- */
(function heroVideo() {
  const id = ytId(CONFIG.heroVideo);
  if (!id) return;
  const media = document.getElementById("heroMedia");
  const f = document.createElement("iframe");
  f.src = ytEmbed(id, {
    autoplay: "1", mute: "1", loop: "1", playlist: id,
    controls: "0", disablekb: "1", fs: "0", showinfo: "0"
  });
  f.title = "Présentation vidéo";
  f.allow = "autoplay; encrypted-media; picture-in-picture";
  f.setAttribute("tabindex", "-1");
  f.setAttribute("aria-hidden", "true");
  /* la photo reste derrière : si YouTube ne charge pas, le hero garde une image */
  media.appendChild(f);
  media.classList.add("is-video");
})();

/* ---------- Grille des visites filmées ---------- */
(function videoGrid() {
  const liste = (CONFIG.videos || [])
    .map(function (v, i) {
      const src = typeof v === "string" ? { url: v } : v;
      const id = ytId(src.url);
      return id ? { id: id, titre: src.titre || ("Visite n°" + (i + 1)), lieu: src.lieu || "" } : null;
    })
    .filter(Boolean);

  if (!liste.length) return;

  const section = document.getElementById("visites");
  const grid    = document.getElementById("videoGrid");

  document.getElementById("videosTitre").innerHTML = CONFIG.videosTitre || "";
  document.getElementById("videosIntro").textContent = CONFIG.videosIntro || "";

  liste.forEach(function (v, i) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "video-card";
    card.setAttribute("data-reveal", "");
    card.style.setProperty("--d", (i % 3) * 0.1 + "s");
    card.dataset.id = v.id;
    card.innerHTML =
      '<span class="video-thumb">' +
        '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg">' +
        '<span class="play" aria-hidden="true"></span>' +
      '</span>' +
      '<span class="video-info">' +
        '<h3>' + v.titre + '</h3>' +
        (v.lieu ? '<p>' + v.lieu + '</p>' : '') +
      '</span>';
    /* certaines vidéos n'ont pas de miniature HD */
    const img = card.querySelector("img");
    img.addEventListener("error", function () {
      img.src = "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg";
    }, { once: true });
    card.addEventListener("click", function () { openVideo(v.id); });
    grid.appendChild(card);
  });

  section.hidden = false;
  document.querySelectorAll("[data-videos-only]").forEach(function (el) { el.hidden = false; });
})();

/* ---------- Lecteur plein écran ---------- */
const lightbox = document.getElementById("lightbox");
const lbFrame  = document.getElementById("lbFrame");

function openVideo(id) {
  lbFrame.innerHTML =
    '<iframe src="' + ytEmbed(id, { autoplay: "1" }) +
    '" title="Visite vidéo" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>';
  lightbox.hidden = false;
  document.body.classList.add("locked");
}
function closeVideo() {
  lbFrame.innerHTML = "";
  lightbox.hidden = true;
  document.body.classList.remove("locked");
}
document.getElementById("lbClose").addEventListener("click", closeVideo);
lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeVideo(); });
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && !lightbox.hidden) closeVideo();
});

/* ===========================================================
   2. INTERFACE
   =========================================================== */

/* ---------- Rideau ---------- */
const curtain = document.getElementById("curtain");
function lever() {
  if (!curtain.isConnected) return;
  curtain.classList.add("gone");
  setTimeout(function () { curtain.remove(); }, 1100);
}
window.addEventListener("load", function () { setTimeout(lever, 800); });
setTimeout(lever, 3500);

/* ---------- Navigation ---------- */
const nav  = document.getElementById("nav");
const dock = document.getElementById("dock");
window.addEventListener("scroll", function () {
  nav.classList.toggle("solid", window.scrollY > 60);
}, { passive: true });

const burger = document.getElementById("burger");
const drawer = document.getElementById("drawer");
function closeDrawer() {
  drawer.hidden = true;
  burger.setAttribute("aria-expanded", "false");
  document.body.classList.remove("locked");
}
burger.addEventListener("click", function () {
  if (burger.getAttribute("aria-expanded") === "true") { closeDrawer(); return; }
  drawer.hidden = false;
  burger.setAttribute("aria-expanded", "true");
  document.body.classList.add("locked");
});
drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeDrawer); });

/* ---------- Barre fixe : masquée devant le formulaire ---------- */
document.getElementById("dockCall").href =
  "https://wa.me/" + WHATSAPP_AGENCE +
  "?text=" + encodeURIComponent("Bonjour, je suis intéressé par un bien.");

if ("IntersectionObserver" in window) {
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { dock.classList.toggle("hide", e.isIntersecting); });
  }, { threshold: 0.12 }).observe(document.getElementById("demande"));
}

/* ---------- Révélations au scroll ---------- */
function observeReveals(root) {
  const cibles = (root || document).querySelectorAll("[data-reveal]:not(.in)");
  if (!("IntersectionObserver" in window)) {
    cibles.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
  cibles.forEach(function (el) { io.observe(el); });
}
observeReveals();


/* ===========================================================
   3. FORMULAIRE
   =========================================================== */

/* ---------- Téléphone : on ne garde que le numéro local ---------- */
function phoneLocal(raw) {
  let d = String(raw).replace(/\D/g, "");
  if (d.indexOf("00213") === 0) d = d.slice(5);
  else if (d.indexOf("213") === 0) d = d.slice(3);
  d = d.replace(/^0+/, "");
  return d;
}
function phonePretty(local) {
  if (!local) return "";
  return (local[0] + " " + (local.slice(1).match(/.{1,2}/g) || []).join(" ")).trim();
}

const telInput = form.whatsapp;
telInput.addEventListener("input", function () {
  const pos = telInput.selectionStart === telInput.value.length;
  const local = phoneLocal(telInput.value).slice(0, 10);
  telInput.value = phonePretty(local);
  if (pos) telInput.setSelectionRange(telInput.value.length, telInput.value.length);
  setError("whatsapp", "");
});

/* ---------- Validation ---------- */
function setError(name, msg) {
  const box = document.querySelector('[data-error-for="' + name + '"]');
  if (box) box.textContent = msg || "";
  const input = form.elements[name];
  if (input && input.closest) {
    const field = input.closest(".field");
    if (field) field.classList.toggle("invalid", Boolean(msg));
  }
}

function clearErrors() {
  document.querySelectorAll(".error").forEach(function (e) { e.textContent = ""; });
  document.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid"); });
  document.querySelector(".choice-grid").classList.remove("invalid");
}

function validate() {
  clearErrors();
  let ok = true, firstBad = null;

  if (form.nom.value.trim().length < 2) {
    setError("nom", "Merci d'indiquer votre nom.");
    ok = false; firstBad = firstBad || form.nom;
  }
  if (form.prenom.value.trim().length < 2) {
    setError("prenom", "Merci d'indiquer votre prénom.");
    ok = false; firstBad = firstBad || form.prenom;
  }

  const local = phoneLocal(telInput.value);
  if (local.length < 8 || local.length > 10) {
    setError("whatsapp", "Numéro incomplet. Exemple : 5 57 94 00 11");
    ok = false; firstBad = firstBad || telInput;
  }

  if (!form.querySelector('input[name="type"]:checked')) {
    setError("type", "Merci de choisir un type de bien (F2, F3, F4 ou Autre).");
    document.querySelector(".choice-grid").classList.add("invalid");
    ok = false; firstBad = firstBad || document.querySelector('input[name="type"]');
  }

  if (!ok && firstBad) {
    firstBad.focus({ preventScroll: true });
    firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return ok;
}

["nom", "prenom"].forEach(function (name) {
  form.elements[name].addEventListener("input", function () { setError(name, ""); });
});
form.querySelectorAll('input[name="type"]').forEach(function (r) {
  r.addEventListener("change", function () {
    setError("type", "");
    document.querySelector(".choice-grid").classList.remove("invalid");
  });
});

/* ---------- Message WhatsApp ---------- */
function buildMessage() {
  const carac = Array.prototype.map.call(
    form.querySelectorAll('input[name="carac"]:checked'),
    function (c) { return c.value; }
  );

  const lignes = [
    "Nouvelle demande — LUXURY IMMO",
    "",
    "Nom : " + form.nom.value.trim(),
    "Prénom : " + form.prenom.value.trim(),
    "WhatsApp : +213 " + phonePretty(phoneLocal(telInput.value)),
    "Type de bien : " + form.querySelector('input[name="type"]:checked').value
  ];

  const ville  = form.ville.value.trim();
  const budget = form.budget.value;
  const note   = form.message.value.trim();

  if (ville)        lignes.push("Ville / quartier : " + ville);
  if (budget)       lignes.push("Budget : " + budget);
  if (carac.length) lignes.push("Caractéristiques : " + carac.join(", "));
  if (note)         lignes.push("Précisions : " + note);

  return lignes.join("\n");
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  if (!validate()) return;

  const url = "https://wa.me/" + WHATSAPP_AGENCE + "?text=" + encodeURIComponent(buildMessage());

  successText.textContent =
    "Merci " + form.prenom.value.trim() +
    ", votre demande est prête. Appuyez sur le bouton pour l'envoyer à notre conseiller sur WhatsApp.";
  successLink.href = url;

  form.hidden = true;
  success.hidden = false;
  success.classList.add("in");
  success.scrollIntoView({ behavior: "smooth", block: "center" });

  window.open(url, "_blank", "noopener");
});

restartBtn.addEventListener("click", function () {
  success.hidden = true;
  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
});

if (!WHATSAPP_AGENCE) {
  console.warn("[Luxury Immo] Numéro WhatsApp manquant dans config.js");
}
