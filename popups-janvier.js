/* Les Essences Parfumées d'Aphrodite : fenêtre « Bonne année 2027 »
   Du 1er janvier 00h00 au 31 janvier 23h59 (heure de Paris), une fois par visite.
   Elle passe avant les autres fenêtres du site (annonces). Le tirage au sort viendra plus tard. */
(function () {
  "use strict";
  var BA0 = "2027-01-01", BA1 = "2027-01-31";

  function paris() {
    var d = window.__PJ_NOW ? new Date(window.__PJ_NOW) : new Date();
    var p = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(d), o = {};
    p.forEach(function (x) { o[x.type] = x.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, h: parseInt(o.hour, 10) };
  }
  var now = paris();
  var baOn = now.date >= BA0 && now.date <= BA1;
  if (!baOn) return;

  function vu(k) { try { return sessionStorage.getItem(k) === "1"; } catch (e) { return false; } }
  function marque(k) { try { sessionStorage.setItem(k, "1"); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- on retient les autres fenêtres du site tant que celles-ci n'ont pas fini ---------- */
  var enCours = true, suite = null, roueAttente = false;
  if (typeof afficherAnnonce === "function") { var _aff = afficherAnnonce; afficherAnnonce = function (r) { if (enCours) { suite = function () { _aff(r); }; return; } return _aff(r); }; }
  if (typeof afficherPopupRoue === "function") { var _roue = afficherPopupRoue; afficherPopupRoue = function () { if (enCours) { roueAttente = true; return; } return _roue.apply(this, arguments); }; }
  function liberer() {
    enCours = false;
    if (suite) { var f = suite; suite = null; f(); }
    if (roueAttente) { roueAttente = false; afficherPopupRoue(); }
  }

  /* ---------- style ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".pj-voile{position:fixed;inset:0;z-index:10003;background:rgba(43,18,32,.72);display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}" +
    ".pj-carte{position:relative;background:#fff8f0;border:3px solid #c9a24b;border-radius:20px;width:100%;max-width:440px;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow:auto;padding:22px 18px 20px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4);color:#2b1220;font-family:'Lato',system-ui,sans-serif;line-height:1.5}" +
    ".pj-fermer{position:absolute;top:6px;right:8px;width:48px;height:48px;border:0;background:none;font-size:30px;line-height:1;color:#7a1f3d;cursor:pointer}" +
    ".pj-carte h2{font-family:'Playfair Display',Georgia,serif;font-size:23px;color:#7a1f3d;margin:6px 0 8px;font-weight:700}" +
    ".pj-carte p{margin:0 0 14px;font-size:16px}" +
    ".pj-bt{display:block;width:100%;min-height:50px;margin:10px 0 0;border:0;border-radius:28px;background:#7a1f3d;color:#fff;font-weight:700;font-size:17px;padding:12px 18px;cursor:pointer;font-family:inherit}" +
    ".pj-bt.pj-sec{background:#fff;color:#7a1f3d;border:2px solid #7a1f3d}" +
    ".pj-carte :focus-visible{outline:3px solid #2b1220;outline-offset:3px}" +
    ".pj-cadre{position:relative;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:1/1;width:100%}" +
    ".pj-cadre video{width:100%;height:100%;display:block;object-fit:cover}" +
    ".pj-son{position:absolute;left:10px;bottom:10px;min-height:44px;border:0;border-radius:22px;background:rgba(43,18,32,.82);color:#fff;font-weight:700;padding:8px 14px;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".pj-miniroue{width:92px;height:92px;margin:4px auto 10px;border-radius:50%;border:4px solid #c9a24b;background:conic-gradient(#7a1f3d 0 12.5%,#c9a24b 0 25%,#7a1f3d 0 37.5%,#c9a24b 0 50%,#7a1f3d 0 62.5%,#c9a24b 0 75%,#7a1f3d 0 87.5%,#c9a24b 0);animation:pj-tourne 6s linear infinite}" +
    "@keyframes pj-tourne{to{transform:rotate(360deg)}}" +
    "@media (prefers-reduced-motion:reduce){.pj-miniroue{animation:none}}" +
    ".pj-liste{list-style:none;margin:0 0 6px;padding:0;max-height:260px;overflow:auto;text-align:left;border:2px solid rgba(201,162,75,.6);border-radius:12px;background:#fff}" +
    ".pj-liste li{display:flex;justify-content:space-between;gap:10px;padding:9px 14px;border-bottom:1px solid rgba(201,162,75,.35);font-size:16px}" +
    ".pj-liste li:last-child{border-bottom:0}" +
    ".pj-liste b{color:#7a1f3d;white-space:nowrap}" +
    ".pj-liste li.pj-barre{text-decoration:line-through;color:#6e5560}" +
    ".pj-liste li.pj-barre b{color:#6e5560}" +
    ".pj-zone{position:relative;width:min(300px,78vw);height:min(300px,78vw);margin:6px auto 4px}" +
    ".pj-zone canvas{width:100%;height:100%;display:block}" +
    ".pj-fleche{position:absolute;left:50%;top:-6px;transform:translateX(-50%);width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:26px solid #2b1220;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4));z-index:2}" +
    ".pj-gain{background:#fff;border:2px solid #c9a24b;border-radius:14px;padding:12px;margin:10px 0 0;text-align:center}" +
    ".pj-gain img{width:160px;height:160px;max-width:100%;object-fit:cover;border-radius:10px;display:block;margin:0 auto 8px}" +
    ".pj-gain .pj-nom{font-family:'Playfair Display',Georgia,serif;font-size:22px;color:#7a1f3d;margin:0 0 2px}" +
    ".pj-gain .pj-cad{margin:0;font-size:16px}" +
    ".pj-final{list-style:none;margin:0;padding:0}" +
    ".pj-final li{margin:0 0 12px}" +
    ".pj-lim{background:#fdecee;border:2px solid #9b1c2e;border-radius:12px;color:#6b0f1e;padding:10px 12px;margin:6px 0 0;font-weight:700}" +
    ".pj-minison{position:absolute;top:10px;left:10px;min-height:44px;border:2px solid #c9a24b;background:#fff;color:#7a1f3d;border-radius:22px;font-weight:700;font-size:14px;padding:6px 12px;cursor:pointer;font-family:inherit}" +
    ".pj-patiente{font-style:italic;color:#5a3a46}" +
    ".pj-tel{display:inline-block;margin-top:6px;font-size:20px;color:#7a1f3d;font-weight:700}";
  document.head.appendChild(css);

  /* ---------- gestion commune d'une fenêtre ---------- */
  function fenetre(html, opts) {
    var avant = document.activeElement;
    var o = document.createElement("div");
    o.className = "pj-voile"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", opts.titreId);
    o.innerHTML = '<div class="pj-carte"><button class="pj-fermer" type="button" aria-label="Fermer">×</button>' + html + "</div>";
    document.body.appendChild(o);
    var ferme = false;
    function fin() {
      if (ferme) return; ferme = true;
      document.removeEventListener("keydown", clavier, true);
      if (opts.avantFermer) opts.avantFermer();
      o.remove();
      try { if (avant && avant.focus) avant.focus(); } catch (e) {}
      opts.apres();
    }
    function clavier(e) {
      if (e.key === "Escape") { e.preventDefault(); fin(); return; }
      if (e.key !== "Tab") return;
      var f = o.querySelectorAll("button:not([disabled]),a[href],[tabindex='-1']:not(h2)");
      var liste = []; for (var i = 0; i < f.length; i++) { if (f[i].offsetParent !== null) liste.push(f[i]); }
      if (!liste.length) return;
      var premier = liste[0], dernier = liste[liste.length - 1];
      if (!o.contains(document.activeElement)) { e.preventDefault(); premier.focus(); }
      else if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    }
    document.addEventListener("keydown", clavier, true);
    o.querySelector(".pj-fermer").addEventListener("click", fin);
    if (opts.fondFerme) o.addEventListener("click", function (e) { if (e.target === o) fin(); });
    o.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-pj-ferme]")) fin(); });
    return { racine: o, fin: fin };
  }

  /* ================= FENÊTRE 1 : BONNE ANNÉE ================= */
  function popBonneAnnee(apres) {
    marque("pj_ba");
    var f = fenetre(
      '<h2 id="pj-t-ba">Bonne année 2027 !</h2>' +
      '<div class="pj-cadre"><video muted playsinline preload="metadata" poster="voeux-2027-carre.jpg" aria-label="Vidéo de vœux des Essences Parfumées d\'Aphrodite"><source src="voeux-2027-carre.mp4" type="video/mp4"></video>' +
      '<button class="pj-son" type="button">🔊 Activer le son</button></div>' +
      '<p style="margin-top:14px">Je vous souhaite une très belle année 2027, pleine de douceur, de bien-être et de jolies surprises. Merci pour votre confiance.</p>' +
      '<button class="pj-bt" type="button" data-pj-ferme>Découvrir le site</button>',
      { titreId: "pj-t-ba", fondFerme: true, apres: apres, avantFermer: function () { try { v.pause(); } catch (e) {} } });
    var v = f.racine.querySelector("video"), b = f.racine.querySelector(".pj-son");
    v.addEventListener("ended", f.fin);
    v.addEventListener("error", f.fin);
    b.addEventListener("click", function () {
      v.muted = !v.muted;
      b.textContent = v.muted ? "🔊 Activer le son" : "🔇 Couper le son";
      if (v.paused) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
    });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    f.racine.querySelector(".pj-fermer").focus();
  }

  /* ---------- déroulement ---------- */
  var file = [], lance = false;
  function suivant() {
    var f = file.shift();
    if (!f) { liberer(); return; }
    f(suivant);
  }
  function demarre() {
    if (lance) return; lance = true;
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", suivant); } else { suivant(); }
  }
  if (baOn && !vu("pj_ba")) file.push(popBonneAnnee);
  demarre();
})();
