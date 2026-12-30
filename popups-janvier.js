/* Les Essences Parfumées d'Aphrodite : fenêtres de janvier 2027
   1) « Bonne année » : du 1er janvier 00h00 au 31 janvier 23h59 (heure de Paris)
   2) « Tirage au sort » : du 4 janvier 8h00 au 19 janvier 23h59, tant que resultats.json contient les gagnantes
   3) « Parrainage » : du 1er février 7h00 au 28 février 23h59 (bons de 5 € valables jusqu'au 30 juin 2027)
   Ordre : bonne année, puis tirage, puis parrainage, puis les autres fenêtres du site (annonces).
   Chaque fenêtre ne s'ouvre qu'une fois par visite. */
(function () {
  "use strict";
  var BA0 = "2027-01-01", BA1 = "2027-01-31", T0 = "2027-01-04", T1 = "2027-01-19", T0H = 8, P0 = "2027-02-01", P0H = 7, P1 = "2027-02-28";

  function paris() {
    var d = window.__PJ_NOW ? new Date(window.__PJ_NOW) : new Date();
    var p = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(d), o = {};
    p.forEach(function (x) { o[x.type] = x.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, h: parseInt(o.hour, 10) };
  }
  var now = paris();
  var baOn = now.date >= BA0 && now.date <= BA1;
  var tirOn = (now.date > T0 && now.date <= T1) || (now.date === T0 && now.h >= T0H);
  var paOn = (now.date > P0 || (now.date === P0 && now.h >= P0H)) && now.date <= P1;
  if (!baOn && !tirOn && !paOn) return;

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
    ".pj-cadre-pa{border-radius:14px;overflow:hidden;background:#fff8f0}" +
    ".pj-cadre-pa img{display:block;width:100%;height:auto}" +
    ".pj-plus{text-align:left;background:#fff;border:2px solid rgba(201,162,75,.6);border-radius:12px;padding:12px 14px;margin:12px 0 0;font-size:15px;line-height:1.55;color:#2b1220}" +
    ".pj-plus[hidden]{display:none}" +
    ".pj-plus p{margin:0 0 8px;font-size:15px}" +
    ".pj-plus ul{margin:0;padding-left:20px}" +
    ".pj-plus li{margin:0 0 6px}" +
    ".pj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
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

  /* ================= FENÊTRE 2 : TIRAGE AU SORT ================= */
  var R = null;
  var ctx = null, sonOn = true, dernierTic = 0, bufApplaudis = null, applaudisEnCours = false;
  var etat = { tour: 1, cases: [], angle: 0, enCours: false };
  var minuteries = [], ecran = null;
  function attends(fn, ms) { minuteries.push(setTimeout(fn, ms)); }
  function stopTout() { minuteries.forEach(clearTimeout); minuteries = []; etat.enCours = false; }

  function melange(graine) { var s = graine >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* répartit les chances sur la roue : jamais collées entre elles */
  function repartir(liste, graine) {
    var rnd = melange(graine), N = liste.reduce(function (a, p) { return a + p.chances; }, 0);
    var cases = new Array(N).fill(null);
    liste.slice().sort(function (a, b) { return b.chances - a.chances; }).forEach(function (p) {
      var dec = rnd() * N;
      for (var j = 0; j < p.chances; j++) {
        var cible = Math.round(dec + j * N / p.chances) % N, d = 0, place = -1;
        while (place < 0) {
          var a = (cible + d + N) % N, b = (cible - d + N) % N;
          if (cases[a] === null) place = a; else if (cases[b] === null) place = b; else d++;
        }
        cases[place] = p.nom;
      }
    });
    return cases;
  }

  /* sons : cliquetis, fanfare, « ouais » fabriqués dans le navigateur ; applaudissements = vrai enregistrement */
  function initSon() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      if (!bufApplaudis && !applaudisEnCours) {
        applaudisEnCours = true;
        fetch("applaudissements.mp3").then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
          var p = ctx.decodeAudioData(ab, function (b) { bufApplaudis = b; }, function () {});
          if (p && p.catch) p.catch(function () {});
        }).catch(function () {});
      }
    } catch (e) { ctx = null; }
  }
  function tic(force) {
    if (!ctx || !sonOn) return;
    var t = ctx.currentTime, n = Math.floor(ctx.sampleRate * 0.03), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1700 + Math.random() * 500; f.Q.value = 1.2;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * force, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
    var o = ctx.createOscillator(), g2 = ctx.createGain(); o.type = "triangle"; o.frequency.value = 520 + Math.random() * 60;
    g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.12 * force, t + 0.003); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g2); g2.connect(ctx.destination); o.start(t); o.stop(t + 0.06);
  }
  function fanfare() {
    if (!ctx || !sonOn) return;
    [[659, 0], [784, 0.14], [1046, 0.28]].forEach(function (n) {
      var t = ctx.currentTime + n[1], o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.75);
    });
  }
  function ouais() {
    if (!ctx || !sonOn || reduit) return;
    var t00 = ctx.currentTime + 0.1;
    for (var v = 0; v < 6; v++) {
      var t0 = t00 + Math.random() * 0.45, dur = 0.55 + Math.random() * 0.35;
      var f0 = (v % 2 ? 200 : 125) * (0.9 + Math.random() * 0.25);
      var o = ctx.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(f0 * 0.85, t0); o.frequency.exponentialRampToValueAtTime(f0 * 1.18, t0 + dur * 0.6); o.frequency.exponentialRampToValueAtTime(f0 * 1.05, t0 + dur);
      var vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5 + Math.random() * 2; vg.gain.value = f0 * 0.02; vib.connect(vg); vg.connect(o.frequency);
      var a1 = ctx.createBiquadFilter(); a1.type = "bandpass"; a1.Q.value = 5;
      a1.frequency.setValueAtTime(320, t0); a1.frequency.linearRampToValueAtTime(650, t0 + dur * 0.55);
      var a2 = ctx.createBiquadFilter(); a2.type = "bandpass"; a2.Q.value = 7;
      a2.frequency.setValueAtTime(800, t0); a2.frequency.linearRampToValueAtTime(2000, t0 + dur * 0.55);
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(a1); o.connect(a2); a1.connect(g); a2.connect(g); g.connect(ctx.destination);
      o.start(t0); vib.start(t0); o.stop(t0 + dur + 0.05); vib.stop(t0 + dur + 0.05);
    }
  }
  function applaudir() {
    if (!ctx || !sonOn || reduit || !bufApplaudis) return;
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufApplaudis; g.gain.value = 0.9; src.connect(g); g.connect(ctx.destination); src.start(ctx.currentTime + 0.1);
  }

  /* roue : doré une case sur deux, bordeaux et rose se relaient entre les dorés */
  var COUL = ["#7a1f3d", "#c9a24b", "#a3365a"];
  function couleurCase(i) { return (i % 2 === 0) ? 1 : ((i % 4 === 1) ? 0 : 2); }
  function dessiner() {
    var cv = ecran.querySelector("canvas"); if (!cv) return;
    var T = cv.width, c = cv.getContext("2d"), Ray = T / 2 - 6, N = etat.cases.length, a = 2 * Math.PI / N;
    c.clearRect(0, 0, T, T);
    c.save(); c.translate(T / 2, T / 2); c.rotate(etat.angle);
    for (var i = 0; i < N; i++) {
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, Ray, i * a, (i + 1) * a); c.closePath();
      c.fillStyle = COUL[couleurCase(i)]; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = "#fff8f0"; c.stroke();
      if (N <= 40) {
        c.save(); c.rotate((i + 0.5) * a); c.textAlign = "right"; c.textBaseline = "middle";
        c.fillStyle = (couleurCase(i) === 1) ? "#2b1220" : "#fff8f0";
        c.font = "bold " + (N <= 24 ? T * 0.047 : T * 0.036) + "px Lato, sans-serif";
        c.fillText(etat.cases[i], Ray - 10, 0); c.restore();
      }
    }
    c.restore();
    c.beginPath(); c.arc(T / 2, T / 2, T * 0.07, 0, 7); c.fillStyle = "#fff8f0"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#c9a24b"; c.stroke();
    c.beginPath(); c.arc(T / 2, T / 2, Ray + 2, 0, 7); c.lineWidth = 5; c.strokeStyle = "#c9a24b"; c.stroke();
  }

  function dejaGagne() { return R.gagnantes.slice(0, etat.tour - 1).map(function (g) { return g.nom; }); }
  function ligneListe(p, barree) {
    return '<li' + (barree ? ' class="pj-barre"' : "") + "><span>" + esc(p.nom) + "</span><b>" + (barree ? "a déjà gagné" : p.chances + (p.chances > 1 ? " chances" : " chance")) + "</b></li>";
  }
  function gain(g, titreNom) {
    return '<div class="pj-gain">' + (g.image ? '<img src="' + esc(g.image) + '" alt="' + esc(g.titre) + '">' : "") + titreNom +
      '<p class="pj-cad">' + esc(g.titre) + (g.detail ? "<br>" + esc(g.detail) : "") + "</p></div>";
  }

  function ecranInvitation() {
    ecran.innerHTML =
      '<div class="pj-miniroue" aria-hidden="true"></div><h2 id="pj-t-tir">Le tirage au sort a eu lieu !</h2>' +
      "<p>Le tirage de la roue des cadeaux a été effectué le " + esc(R.tirageLe) + ". Avez-vous participé ?</p>" +
      '<button class="pj-bt" type="button" id="pj-go">J\'ai participé : voir les résultats</button>' +
      '<button class="pj-bt pj-sec" type="button" data-pj-ferme>Fermer</button>';
    var go = ecran.querySelector("#pj-go");
    go.onclick = function () { initSon(); stopTout(); etat.tour = 1; ecranListe(); };
    go.focus();
  }
  function passer() { stopTout(); ecranFinal(); }
  function ecranListe() {
    var out = dejaGagne();
    var h = '<h2 id="pj-t-tir">' + (etat.tour === 1 ? "Les participantes" : etat.tour + "e tirage") + "</h2><p>" +
      (etat.tour === 1 ? "Voici toutes les personnes qui participent, avec leur nombre de chances." : "Les gagnantes déjà tirées sont retirées de la roue. Les autres participantes restent.") +
      '</p><ul class="pj-liste" aria-label="Participantes et nombre de chances">';
    R.participantes.forEach(function (p) { h += ligneListe(p, out.indexOf(p.nom) >= 0); });
    h += '</ul><p class="pj-patiente">La roue démarre dans un instant…</p><button class="pj-bt pj-sec" type="button" id="pj-passer">Passer l\'animation</button>';
    ecran.innerHTML = h;
    ecran.querySelector("#pj-passer").onclick = passer;
    attends(ecranRoue, etat.tour === 1 ? 5000 : 4500);
  }
  function ecranRoue() {
    var out = dejaGagne();
    var en = R.participantes.filter(function (p) { return out.indexOf(p.nom) < 0; });
    etat.cases = repartir(en, 20270104 + etat.tour); etat.angle = 0; etat.enCours = false;
    ecran.innerHTML =
      '<h2 id="pj-t-tir">' + (etat.tour === 1 ? "1er tirage" : etat.tour + "e tirage") + "</h2>" +
      '<div class="pj-zone"><span class="pj-fleche" aria-hidden="true"></span><canvas width="600" height="600" role="img" aria-label="Roue du tirage au sort"></canvas></div>' +
      '<div id="pj-res" aria-live="polite"></div><button class="pj-bt pj-sec" type="button" id="pj-passer">Passer l\'animation</button>';
    dessiner();
    ecran.querySelector("#pj-passer").onclick = passer;
    attends(tourner, 1200);
  }
  function tourner() {
    if (etat.enCours) return; etat.enCours = true;
    var g = R.gagnantes[etat.tour - 1], N = etat.cases.length, a = 2 * Math.PI / N;
    var slots = []; etat.cases.forEach(function (n, i) { if (n === g.nom) slots.push(i); });
    if (!slots.length) { passer(); return; }
    var i = slots[Math.floor(Math.random() * slots.length)];
    var cible = -Math.PI / 2 - (i + 0.5) * a;
    var depart = etat.angle, delta = (((cible - depart) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) + 2 * Math.PI * 5;
    var duree = reduit ? 1 : 5200, t0 = null, caseAvant = -1;
    function pas(t) {
      if (!etat.enCours) return;
      if (t0 === null) t0 = t;
      var x = Math.min(1, (t - t0) / duree), e = 1 - Math.pow(1 - x, 4);
      etat.angle = depart + delta * e; dessiner();
      var q = Math.floor((((-Math.PI / 2 - etat.angle) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / a);
      if (q !== caseAvant) { if (caseAvant >= 0 && !reduit && t - dernierTic > 28) { tic(0.55 + 0.45 * (1 - x)); dernierTic = t; } caseAvant = q; }
      if (x < 1) requestAnimationFrame(pas); else fini();
    }
    requestAnimationFrame(pas);
    function fini() {
      etat.enCours = false; fanfare(); ouais(); applaudir();
      var res = ecran.querySelector("#pj-res");
      if (res) res.innerHTML = gain(g, '<p class="pj-nom">Bravo ' + esc(g.nom) + " !</p>");
      if (etat.tour < R.gagnantes.length) attends(function () { etat.tour++; ecranListe(); }, 5500);
      else attends(ecranFinal, 5500);
    }
  }
  function ecranFinal() {
    stopTout();
    var h = '<h2 id="pj-t-tir">' + (R.gagnantes.length > 1 ? "Les gagnantes" : "La gagnante") + '</h2><ul class="pj-final">';
    R.gagnantes.forEach(function (g, k) {
      h += "<li>" + gain({ image: g.image, titre: (k + 1) + (k ? "e" : "er") + " tirage : " + g.titre, detail: g.detail }, '<p class="pj-nom">' + esc(g.nom) + "</p>") + "</li>";
    });
    h += "</ul>" +
      '<p class="pj-lim">Contactez Zulay, des Essences Parfumées d\'Aphrodite, par téléphone avant le ' + esc(R.limite) + ". Passé ce délai, le cadeau sera perdu.</p>" +
      '<a class="pj-tel" href="tel:' + esc(String(R.telephone).replace(/\s+/g, "")) + '">' + esc(R.telephone) + "</a>" +
      '<button class="pj-bt pj-sec" type="button" data-pj-ferme>Fermer</button>';
    ecran.innerHTML = h;
    var t = ecran.querySelector("h2"); t.setAttribute("tabindex", "-1"); t.focus();
  }

  function popTirage(apres) {
    marque("pj_tir");
    var f = fenetre('<button class="pj-minison" type="button" aria-pressed="true">🔊 Son activé</button><div id="pj-ecran"></div>',
      { titreId: "pj-t-tir", apres: apres, avantFermer: stopTout });
    ecran = f.racine.querySelector("#pj-ecran");
    var ms = f.racine.querySelector(".pj-minison");
    ms.addEventListener("click", function () {
      sonOn = !sonOn; initSon(); ms.setAttribute("aria-pressed", sonOn ? "true" : "false");
      ms.textContent = sonOn ? "🔊 Son activé" : "🔇 Son coupé";
    });
    ecranInvitation();
  }

  function valide(d) {
    return d && Array.isArray(d.participantes) && d.participantes.length && Array.isArray(d.gagnantes) && d.gagnantes.length &&
      d.participantes.every(function (p) { return p && p.nom && p.chances > 0; }) &&
      d.gagnantes.every(function (g) { return g && g.nom && g.titre && d.participantes.some(function (p) { return p.nom === g.nom; }); });
  }

  /* ================= FENÊTRE 3 : PARRAINAGE ================= */
  function allerParrainage() {
    try { sessionStorage.setItem("pj_par", "1"); } catch (e) {}
    try { if (typeof showPage === "function") showPage("compte"); } catch (e) {}
    var essais = 0, iv = setInterval(function () {
      essais++;
      var sec = document.getElementById("cmp-s-par");
      if (sec && typeof cmpAller === "function") {
        clearInterval(iv);
        try { sessionStorage.removeItem("pj_par"); } catch (e) {}
        try { cmpAller("par"); } catch (e) {}
      } else if (essais > 1800) { clearInterval(iv); }
    }, 500);
  }
  function popParrainage(apres) {
    marque("pj_pa");
    var f = fenetre(
      '<h2 id="pj-t-pa" class="pj-sr">Parrainage : 5 € pour vous, 5 € pour votre ami(e)</h2>' +
      '<div class="pj-cadre-pa"><img src="parrainage-fevrier-2027.jpg" width="1080" height="1080" alt="Parlez à vos ami(e)s : 5 € pour vous, 5 € pour votre ami(e). Du 1er au 28 février 2027. Pour toute commande validée en février par votre ami(e), vous recevez un bon de 5 € valable par commande."></div>' +
      '<button class="pj-bt pj-sec" type="button" id="pj-plus-bt" aria-expanded="false" aria-controls="pj-plus">En savoir plus</button>' +
      '<div class="pj-plus" id="pj-plus" hidden>' +
      "<p><b>Comment ça marche ?</b></p><ul>" +
      "<li>Du 1er février au 28 février 2027, vous parrainez un(e) ami(e) depuis votre compte.</li>" +
      "<li>Pour chaque commande validée en février par la personne que vous avez parrainée, vous recevez un bon d'achat de 5&nbsp;€ valable jusqu'au 30 juin 2027.</li>" +
      "<li>La personne parrainée reçoit elle aussi un bon de 5&nbsp;€ valable jusqu'au 30 juin 2027.</li>" +
      "<li>Chaque bon de 5&nbsp;€ est valable pour une commande, sans cumul.</li>" +
      "<li>Ce bon n'est pas cumulable avec une autre offre ni avec un bon de fidélité.</li>" +
      "<li>Pour parrainer, il faut un compte. Connectez-vous ou créez-le gratuitement.</li>" +
      "</ul></div>" +
      '<button class="pj-bt" type="button" id="pj-parrainer">Parrainer</button>',
      { titreId: "pj-t-pa", fondFerme: true, apres: apres });
    var bp = f.racine.querySelector("#pj-plus-bt"), pl = f.racine.querySelector("#pj-plus");
    bp.addEventListener("click", function () {
      var ouvert = pl.hidden; pl.hidden = !ouvert;
      bp.setAttribute("aria-expanded", ouvert ? "true" : "false");
      bp.textContent = ouvert ? "Masquer les détails" : "En savoir plus";
      if (ouvert) { try { pl.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" }); } catch (e) {} }
    });
    f.racine.querySelector("#pj-parrainer").addEventListener("click", function () { f.fin(); allerParrainage(); });
    f.racine.querySelector("#pj-parrainer").focus();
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
  var paPose = false;
  function lancer() {
    if (!paPose) { paPose = true; if (paOn && !vu("pj_pa")) file.push(popParrainage); }
    demarre();
  }
  if (tirOn && !vu("pj_tir")) {
    var delai = setTimeout(lancer, 4000);
    fetch("resultats.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (valide(d)) { R = d; file.push(popTirage); }
    }).catch(function () {}).then(function () { clearTimeout(delai); lancer(); });
  } else {
    lancer();
  }
})();
