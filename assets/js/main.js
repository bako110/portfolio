/* ==========================================================
   main.js — menu, thème, transitions de page, carrousel de projets,
   fiches détaillées, contact, vérification des fichiers (FR + EN)
   ========================================================== */
(function () {
  var SITE = window.SITE || {};
  var PROJECTS = window.PROJECTS || [];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---------- Langue, chemins et textes ---------- */
  var LANG = root.lang === "en" ? "en" : "fr";
  var B = root.dataset.base || "";                                   // "" ou "../" (pages dans en/)
  var U = function (p) { return /^([a-z][a-z0-9+.-]*:|\/)/i.test(p) ? p : B + p; };   // préfixe les chemins relatifs
  var L = function (x) {                                             // choisit le texte {fr, en}
    return (x && typeof x === "object" && !Array.isArray(x) && ("fr" in x || "en" in x)) ? (x[LANG] != null ? x[LANG] : x.fr) : x;
  };
  var S = {
    fr: {
      openMenu: "Ouvrir le menu", closeMenu: "Fermer le menu",
      theme: function (l) { return "Thème : " + l + ". Changer"; }, auto: "Automatique (appareil)", light: "Clair", dark: "Sombre",
      shotOf: "Capture de ", logoOf: "Logo ", osText: "Un environnement numérique à construire.",
      slideOf: function (i, n) { return i + " sur " + n; }, details: "Voir les détails",
      prev: "Projet précédent", next: "Projet suivant", tabs: "Projets", close: "Fermer",
      shotsOf: "Captures d’écran de ", shotAlt: function (i, n) { return "Capture " + i + " de " + n; },
      prevShot: "Capture précédente", nextShot: "Capture suivante",
      emptyTitle: "Captures à venir", emptyText: function (n) { return "Les écrans de " + n + " seront ajoutés ici."; },
      features: "Fonctionnalités", stack: "Stack technique", techs: "Technologies", groups: { "Base de données": "Base de données" },
      cvA: "CV (français)", cvB: "CV (anglais)", soon: "Bientôt disponible", gb: " Go", mb: " Mo"
    },
    en: {
      openMenu: "Open menu", closeMenu: "Close menu",
      theme: function (l) { return "Theme: " + l + ". Change"; }, auto: "Automatic (device)", light: "Light", dark: "Dark",
      shotOf: "Screenshot of ", logoOf: "Logo ", osText: "A digital environment to build.",
      slideOf: function (i, n) { return i + " of " + n; }, details: "View details",
      prev: "Previous project", next: "Next project", tabs: "Projects", close: "Close",
      shotsOf: "Screenshots of ", shotAlt: function (i, n) { return "Screenshot " + i + " of " + n; },
      prevShot: "Previous screenshot", nextShot: "Next screenshot",
      emptyTitle: "Screenshots coming soon", emptyText: function (n) { return n + " screens will be added here."; },
      features: "Features", stack: "Tech stack", techs: "Technologies", groups: { "Base de données": "Databases" },
      cvA: "Resume (French)", cvB: "Resume (English)", soon: "Coming soon", gb: " GB", mb: " MB"
    }
  }[LANG];

  root.classList.remove("no-js");

  /* ---------- Indicateur de chargement des images ----------
     Ajoute la classe .is-loading (spinner + fondu) au conteneur tant que ses images ne sont pas arrivées.
     Une image déjà en cache n'affiche rien. Sécurité : le spinner disparaît au bout de 20 s. */
  function watchImages(container, imgs) {
    var pending = 0, done = false;
    var stop = function () { if (done) return; done = true; container.classList.remove("is-loading"); };
    imgs.forEach(function (img) {
      if (!img) return;
      if (img.complete) return;                     // déjà chargée (cache) ou déjà en erreur
      pending++;
      var fin = function () { if (--pending <= 0) stop(); };
      img.addEventListener("load", fin, { once: true });
      img.addEventListener("error", fin, { once: true });
    });
    if (pending > 0) { container.classList.add("is-loading"); setTimeout(stop, 20000); }
  }

  /* ---------- Compteurs animés (lancés quand la page est prête) ---------- */
  function startCounters() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var end = el.dataset.count === "projects" ? (SITE.projectsCount || PROJECTS.length) : +el.dataset.count, t0 = null;
      if (reduce) { el.textContent = end; return; }
      el.textContent = "0";
      var tick = function (t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0 - 400) / 1400, 1);
        if (p < 0) { requestAnimationFrame(tick); return; }
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- Menu mobile ---------- */
  var toggle = document.getElementById("menuToggle");
  var nav = document.getElementById("nav");
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("open");
    root.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", S.openMenu);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      root.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? S.closeMenu : S.openMenu);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* ---------- Thème : automatique (appareil), clair ou sombre ---------- */
  var themeBtn = document.getElementById("themeToggle");
  var themeMenu = document.getElementById("themeMenu");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  var LABELS = { auto: S.auto, light: S.light, dark: S.dark };

  function readPref() {
    try { var v = localStorage.getItem("theme"); if (v === "light" || v === "dark") return v; } catch (e) {}
    return "auto";
  }
  function applyTheme(pref) {
    var eff = pref === "auto" ? (darkQuery.matches ? "dark" : "light") : pref;
    root.dataset.pref = pref;
    root.dataset.theme = eff;
    if (themeMeta) themeMeta.content = eff === "dark" ? "#0b0a09" : "#f7f3ec";
    if (themeBtn) themeBtn.setAttribute("aria-label", S.theme(LABELS[pref]));
    if (themeMenu) themeMenu.querySelectorAll("[data-pref]").forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.pref === pref)); });
  }
  function setPref(pref) {
    root.classList.add("theme-anim");
    try { if (pref === "auto") localStorage.removeItem("theme"); else localStorage.setItem("theme", pref); } catch (e) {}
    applyTheme(pref);
    setTimeout(function () { root.classList.remove("theme-anim"); }, 600);
  }
  applyTheme(readPref());

  /* L'appareil change de mode (jour/nuit…) : on suit, tant que le choix est « Automatique » */
  var onSystemChange = function () {
    if (readPref() === "auto") { root.classList.add("theme-anim"); applyTheme("auto"); setTimeout(function () { root.classList.remove("theme-anim"); }, 600); }
  };
  if (darkQuery.addEventListener) darkQuery.addEventListener("change", onSystemChange);
  else if (darkQuery.addListener) darkQuery.addListener(onSystemChange);

  if (themeBtn && themeMenu) {
    var closeThemeMenu = function (focusBtn) {
      themeMenu.classList.remove("open");
      themeBtn.setAttribute("aria-expanded", "false");
      if (focusBtn) themeBtn.focus();
    };
    themeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = themeMenu.classList.toggle("open");
      themeBtn.setAttribute("aria-expanded", String(open));
      if (open) { var cur = themeMenu.querySelector('[aria-checked="true"]'); if (cur) cur.focus(); }
    });
    themeMenu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pref]");
      if (!b) return;
      setPref(b.dataset.pref);
      closeThemeMenu(true);
    });
    themeMenu.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      var items = [].slice.call(themeMenu.querySelectorAll("[data-pref]"));
      var i = items.indexOf(document.activeElement);
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    });
    document.addEventListener("click", function (e) { if (!themeMenu.contains(e.target)) closeThemeMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && themeMenu.classList.contains("open")) closeThemeMenu(true); });
  }

  var isDesktop = function () { return window.matchMedia("(min-width: 761px)").matches; };

  /* ---------- Rideau de transition entre les pages ---------- */
  var curtainEl = document.querySelector(".curtain");
  var VT = ("onpagereveal" in window) && location.protocol !== "file:";   /* transitions de page natives */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (a.target === "_blank" || a.hasAttribute("download") || /^mailto:|^tel:/i.test(a.getAttribute("href"))) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (url.pathname === location.pathname) { e.preventDefault(); closeMenu(); return; }
    if (VT) return;                       /* le navigateur gère la transition, sans délai */
    e.preventDefault();
    closeMenu();
    try { sessionStorage.setItem("nav", "1"); } catch (err) {}
    if (curtainEl) { curtainEl.classList.remove("exit"); curtainEl.classList.add("cover"); }
    setTimeout(function () { location.href = a.href; }, 650);
  });
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && curtainEl) curtainEl.className = "curtain";
  });

  /* Avatar de l'en-tête : repli sur « RB » si l'image manque */
  document.querySelectorAll(".brand-mark img").forEach(function (img) {
    var fail = function () { img.parentElement.classList.add("no-avatar"); };
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  /* ---------- Photo de profil ---------- */
  document.querySelectorAll(".photo-frame img").forEach(function (img) {
    var fail = function () { img.closest(".photo-frame").classList.add("no-photo"); };
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  document.querySelectorAll(".photo-frame").forEach(function (f) { watchImages(f, [].slice.call(f.querySelectorAll("img"))); });

  /* Lien CV : le CV dans la langue de la page, téléchargé en PDF */
  document.querySelectorAll("[data-cv]").forEach(function (a) {
    var f = LANG === "en" ? (SITE.cvEn || SITE.cv) : SITE.cv;
    if (f) {
      a.href = U(f);
      a.setAttribute("download", f.split("/").pop());   // force le téléchargement du fichier
      a.setAttribute("type", "application/pdf");
    }
  });

  /* ---------- Logos des technologies ---------- */
  var TECH = {"Python":"python","FastAPI":"fastapi","Node.js":"nodejs","Java":"java","Spring":"spring","React":"react","React.js":"react","React Native":"react","Angular":"angular","JavaScript":"javascript","HTML / CSS":"html5","Figma":"figma","TensorFlow":"tensorflow","Pandas":"pandas","NumPy":"numpy","Docker":"docker","Linux / CLI":"linux","Nginx":"nginx","Git":"git","OBS Studio":"obsstudio","MongoDB":"mongodb","PostgreSQL":"postgresql","Android":"android","iOS":"apple"};
  var chip = function (name) {
    var f = TECH[name];
    return "<span>" + (f ? '<img src="' + U("assets/images/tech/" + f + ".svg") + '" alt="" width="16" height="16" loading="lazy">' : "") + name + "</span>";
  };

  var tagsOf = function (p) {
    if (!p.stack) return L(p.tags) || [];
    var out = [];
    Object.keys(p.stack).forEach(function (k) { p.stack[k].forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); });
    return out;
  };

  /* ---------- Carrousel de projets ---------- */
  var slider = document.getElementById("slider");
  if (slider && PROJECTS.length) {
    var slideHTML = function (p, i) {
      var shot = '<div class="shot ' + p.theme + (p.logo ? " has-logo" : "") + '"><img class="shot-cap" src="' + U(p.image) + '" alt="' + S.shotOf + p.name + '" loading="lazy">' +
        (p.logo ? '<img class="shot-logo" src="' + U(p.logo) + '" alt="' + S.logoOf + p.name + '">' : "") +
        (p.logo ? "" : p.os
          ? '<div class="os-win"><div class="os-bar"><i></i><i></i><i></i></div><div class="os-body"><b>' + p.name + "</b><span>" + S.osText + "</span></div></div>"
          : '<span class="shot-word">' + p.word + "</span>") + "</div>";
      var actions = (p.links || []).map(function (l) {
        return l.download
          ? '<a class="dl" href="' + U(l.href) + '" download data-file="' + U(l.href) + '"><b>' + L(l.label) + "</b><small>" + (L(l.kind) || "") + "</small></a>"
          : '<a class="link-out' + (l.primary ? " primary" : "") + '" href="' + l.href + '" target="_blank" rel="noopener">' + L(l.label) + " ↗</a>";
      }).join("") + (p.hint ? '<span class="hint">' + L(p.hint) + "</span>" : "");
      return '<article class="card slide" id="' + p.id + '" role="tabpanel" aria-roledescription="slide" aria-label="' + S.slideOf(i + 1, PROJECTS.length) + '">' + shot +
        '<div class="p-body"><div class="p-meta"><span>' + L(p.category) + '</span><span class="status' + (p.live ? " live" : "") + '">' + L(p.status) + "</span></div>" +
        "<h3>" + p.name + "</h3><p>" + L(p.summary) + "</p>" +
        '<div class="chips">' + tagsOf(p).map(chip).join("") + "</div>" +
        '<div class="p-actions"><button type="button" class="link-out detail-btn" data-open="' + p.id + '">' + S.details + ' <span aria-hidden="true">→</span></button>' + actions + "</div></div></article>";
    };

    slider.innerHTML =
      '<div class="slides">' + PROJECTS.map(slideHTML).join("") + "</div>";

    slider.querySelectorAll(".shot-cap").forEach(function (img) {
      var fail = function () { img.closest(".shot").classList.add("no-img"); };
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener("error", fail);
    });

    slider.querySelectorAll(".shot").forEach(function (s) { watchImages(s, [].slice.call(s.querySelectorAll("img"))); });

    /* Lien direct #id : fait défiler jusqu'au projet */
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 60);
    }
  }

  /* ---------- Fiche détaillée d'un projet ---------- */
  if (slider && PROJECTS.length) {
    var dlg = document.createElement("dialog");
    dlg.className = "detail";
    dlg.setAttribute("data-lenis-prevent", "");
    dlg.setAttribute("aria-labelledby", "dTitle");
    document.body.appendChild(dlg);
    var lastFocus = null;

    var detailHTML = function (p, links) {
      var stack = p.stack
        ? Object.keys(p.stack).map(function (k) {
            return '<div class="stack-row"><h4>' + (S.groups[k] || k) + '</h4><div class="chips">' + p.stack[k].map(chip).join("") + "</div></div>";
          }).join("")
        : '<div class="stack-row"><h4>' + S.techs + '</h4><div class="chips">' + (L(p.tags) || []).map(chip).join("") + "</div></div>";
      var shots = (p.screens && p.screens.length)
        ? '<div class="d-track" tabindex="0" aria-label="' + S.shotsOf + p.name + '">' + p.screens.map(function (s, i) {
            return '<span class="d-fig"><img src="' + U("assets/images/projects/" + p.id + "/" + s) + '" alt="' + S.shotAlt(i + 1, p.name) + '" loading="lazy"></span>';
          }).join("") + '</div><div class="d-arrows"><button type="button" class="arrow" data-dir="-1" aria-label="' + S.prevShot + '">←</button><button type="button" class="arrow" data-dir="1" aria-label="' + S.nextShot + '">→</button></div>'
        : '<div class="d-empty"><strong>' + S.emptyTitle + "</strong><span>" + S.emptyText(p.name) + "</span></div>";
      var feats = L(p.features);
      var features = (feats && feats.length)
        ? "<h3>" + S.features + '</h3><ul class="d-features">' + feats.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>"
        : "";
      var tile = p.logo ? '<img src="' + U(p.logo) + '" alt="">' : "<b>" + p.name.slice(0, 2) + "</b>";
      return '<div class="d-card"><button type="button" class="d-close" aria-label="' + S.close + '">×</button>' +
        '<div class="d-head"><span class="d-tile">' + tile + '</span><div><span class="d-cat">' + L(p.category) + '</span><h2 id="dTitle">' + p.name + '</h2></div><span class="status' + (p.live ? " live" : "") + '">' + L(p.status) + "</span></div>" +
        '<div class="d-grid"><div class="d-shots">' + shots + '</div><div class="d-info"><p>' + (L(p.details) || L(p.summary)) + "</p>" + features + "<h3>" + S.stack + "</h3>" + stack +
        (links ? '<div class="p-actions">' + links + "</div>" : "") + "</div></div></div>";
    };

    var openDetail = function (id) {
      var i = PROJECTS.findIndex(function (p) { return p.id === id; });
      if (i < 0) return;
      var links = [].map.call(slider.querySelectorAll("#" + id + " .p-actions a"), function (a) { return a.outerHTML; }).join("");
      dlg.innerHTML = detailHTML(PROJECTS[i], links);
      dlg.querySelectorAll(".d-tile").forEach(function (t) { watchImages(t, [].slice.call(t.querySelectorAll("img"))); });
      lastFocus = document.activeElement;
      root.classList.add("modal-open");
      if (window.__lenis) window.__lenis.stop();
      dlg.showModal();
      requestAnimationFrame(function () { dlg.classList.add("show"); });
      dlg.querySelector(".d-close").focus();
      var track = dlg.querySelector(".d-track");
      if (track) {
        track.querySelectorAll(".d-fig").forEach(function (fig) {
          var img = fig.querySelector("img");
          watchImages(fig, [img]);
          img.addEventListener("error", function () { fig.remove(); });
        });
        dlg.querySelectorAll(".d-arrows .arrow").forEach(function (b) {
          b.addEventListener("click", function () { track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: "smooth" }); });
        });
      }
    };
    var closeDetail = function () {
      if (!dlg.open) return;
      dlg.classList.remove("show");
      setTimeout(function () {
        dlg.close();
        root.classList.remove("modal-open");
        if (window.__lenis) window.__lenis.start();
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }, reduce ? 0 : 380);
    };

    slider.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-open]");
      if (btn) { openDetail(btn.dataset.open); return; }
      var card = e.target.closest(".slide");
      if (card && !e.target.closest("a, button")) openDetail(card.id);
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest(".d-close")) closeDetail(); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); closeDetail(); });
  }

  /* ---------- Contact ---------- */
  var box = document.getElementById("contactLinks");
  if (box) {
    var out = [];
    if (SITE.email) out.push('<a class="btn btn-primary" href="mailto:' + SITE.email + '">' + SITE.email + "</a>");
    if (SITE.whatsapp) out.push('<a class="btn btn-ghost" href="https://wa.me/' + SITE.whatsapp.replace(/\D/g, "") + '" target="_blank" rel="noopener">WhatsApp</a>');
    if (SITE.cv) out.push('<a class="btn btn-ghost" href="' + U(SITE.cv) + '" download="' + SITE.cv.split("/").pop() + '" type="application/pdf">' + S.cvA + "</a>");
    if (SITE.cvEn) out.push('<a class="btn btn-ghost" href="' + U(SITE.cvEn) + '" download="' + SITE.cvEn.split("/").pop() + '" type="application/pdf">' + S.cvB + "</a>");
    if (SITE.linkedin) out.push('<a class="btn btn-ghost" href="' + SITE.linkedin + '" target="_blank" rel="noopener">LinkedIn</a>');
    if (SITE.github) out.push('<a class="btn btn-ghost" href="' + SITE.github + '" target="_blank" rel="noopener">GitHub</a>');
    box.innerHTML = out.join("");
  }

  /* ---------- Fichiers à télécharger : taille ou « Bientôt disponible » (en ligne) ---------- */
  var fmt = function (b) { return b > 1e9 ? (b / 1e9).toFixed(1) + S.gb : (b / 1e6).toFixed(1) + S.mb; };
  if (/^https?:$/.test(location.protocol)) {
    document.querySelectorAll("a[data-file]").forEach(function (a) {
      fetch(a.dataset.file, { method: "HEAD" }).then(function (r) {
        var type = r.headers.get("content-type") || "";
        if (!r.ok || type.indexOf("text/html") === 0) throw 0;
        var len = parseInt(r.headers.get("content-length"), 10), s = a.querySelector("small");
        if (len && s) s.textContent += " · " + fmt(len);
      }).catch(function () {
        a.classList.add("is-off"); a.removeAttribute("download"); a.setAttribute("aria-disabled", "true");
        var s = a.querySelector("small"); if (s) s.textContent = S.soon;
      });
    });
  }

  /* ==========================================================
     Mouvement : Lenis (défilement fluide) + GSAP / ScrollTrigger
     Sans ces bibliothèques (hors ligne) ou avec « réduire les animations »,
     le site reste complet : apparitions CSS simples, défilement natif.
     ========================================================== */
  var header = document.getElementById("site-header");
  var bar = document.getElementById("progress");
  var lastY = 0, ticking = false, maxScroll = 1;
  var calcMax = function () { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
  calcMax();
  window.addEventListener("resize", calcMax);
  window.addEventListener("load", calcMax);
  if ("ResizeObserver" in window) new ResizeObserver(calcMax).observe(document.body);
  var onScroll = function () {
    var y = window.pageYOffset || 0;
    if (bar) bar.style.transform = "scaleX(" + Math.min(1, y / maxScroll).toFixed(4) + ")";
    if (header) {
      header.classList.toggle("scrolled", y > 8);
      header.classList.toggle("hide", y > lastY && y > 160 && !root.classList.contains("menu-open"));
    }
    lastY = y; ticking = false;
  };
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var useGSAP = !!(window.gsap && window.ScrollTrigger) && !reduce;
  var lenis = null;
  var $ = function (sel, ctx) { return [].slice.call((ctx || document).querySelectorAll(sel)); };

  /* Bandeau défilant sur l'accueil */
  if ((document.body.dataset.page || "") === "accueil") {
    var words = LANG === "en"
      ? ["Full Stack", "Mobile apps", "Artificial intelligence", "Python", "React", "FastAPI", "DevOps"]
      : ["Full Stack", "Applications mobiles", "Intelligence artificielle", "Python", "React", "FastAPI", "DevOps"];
    var one = "<span>" + words.map(function (w) { return w + " <em>✦</em>"; }).join(" ") + "</span>";
    var mq = document.createElement("div");
    mq.className = "marquee"; mq.setAttribute("aria-hidden", "true");
    mq.innerHTML = '<div class="marquee-track">' + one + one + "</div>";
    var main = document.getElementById("contenu");
    if (main) main.appendChild(mq);
  }

  /* Lien « page suivante » en bas de chaque page */
  (function () {
    var pages = ["accueil", "apropos", "competences", "projets", "parcours", "contact"];
    var files = ["index.html", "apropos.html", "competences.html", "projets.html", "parcours.html", "contact.html"];
    var names = LANG === "en" ? ["Home", "About", "Skills", "Projects", "Journey", "Contact"] : ["Accueil", "À propos", "Compétences", "Projets", "Parcours", "Contact"];
    var i = pages.indexOf(document.body.dataset.page || "");
    var main = document.getElementById("contenu");
    if (i < 0 || !main) return;
    var n = (i + 1) % pages.length;
    var a = document.createElement("a");
    a.className = "next-page"; a.href = files[n];
    a.innerHTML = "<small>" + (LANG === "en" ? "Next page" : "Page suivante") + "</small><b><span>" + names[n] + "</span><i aria-hidden=\"true\">→</i></b>";
    main.appendChild(a);
  })();

  /* Découpe les titres en mots (chaque mot monte depuis un masque) */
  function splitWords(el) {
    var label = el.textContent.replace(/\s+/g, " ").trim();
    var walk = function (node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/( )/).forEach(function (part) {
            if (part === "") return;
            if (part === " ") { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var i = document.createElement("span"); i.className = "wi"; i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
    el.setAttribute("aria-label", label);
  }

  var SPLIT = $(".hero h1, .page-head h1, .about-quote, .contact h2");
  var INTRO = $(".hero-copy, .hero-photo, .page-head");
  var SCROLLED = $(".about-quote, .about-body p, .pillars li, .skill, .step, .contact h2, .contact > p, .contact-links .btn, .slide, .marquee, .next-page");

  if (useGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    SPLIT.forEach(splitWords);

    /* Lenis : défilement fluide, branché sur le ticker de GSAP */
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.3, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, wheelMultiplier: 1, touchMultiplier: 1.5, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    /* États de départ (avant que la page ne soit visible) */
    var introEls = [];
    INTRO.forEach(function (box) {
      var kids = box.classList.contains("hero-photo") ? [box] : $(":scope > *", box);
      kids.forEach(function (k) {
        if (k.querySelector(".wi")) gsap.set($(".wi", k), { yPercent: 118 });
        else gsap.set(k, { opacity: 0, y: 40 });
        introEls.push(k);
      });
    });
    var inIntro = function (el) { return INTRO.some(function (b) { return b.contains(el); }); };
    var later = SCROLLED.filter(function (el) { return !inIntro(el); });
    later.forEach(function (el) {
      var wi = $(".wi", el);
      if (wi.length) gsap.set(wi, { yPercent: 118 }); else gsap.set(el, { opacity: 0, y: 56 });
    });
    $(".hero-photo .photo-frame").forEach(function (f) { gsap.set(f, { clipPath: "inset(100% 0% 0% 0%)" }); });
  } else {
    root.classList.add("no-gsap");
  }

  /* Anime tout ce qui est visible au chargement, puis arme les animations de défilement */
  var started = false;
  function startMotion() {
    if (started) return; started = true;
    root.classList.remove("is-loading-page");
    root.classList.add("is-ready");
    startCounters();

    if (!useGSAP) {
      /* Repli : apparition simple par IntersectionObserver */
      var fb = $(".hero-copy > *, .hero-photo, .page-head > *, .about-quote, .about-body p, .pillars li, .skill, .step, .contact h2, .contact > p, .contact-links .btn, .slide, .marquee, .next-page, .footer");
      var idx = new Map();
      fb.forEach(function (el) {
        var n = idx.get(el.parentNode) || 0; idx.set(el.parentNode, n + 1);
        el.style.setProperty("--d", Math.min(n * 0.09, 0.45).toFixed(2) + "s");
        el.classList.add("m-reveal");
      });
      $(".steps").forEach(function (st) { st.style.setProperty("--tl", "1"); });
      $(".step").forEach(function (st) { st.classList.add("is-on"); });
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
        }, { threshold: 0.1 });
        fb.forEach(function (el) { io.observe(el); });
      } else fb.forEach(function (el) { el.classList.add("in"); });
      return;
    }

    /* 1. Entrée de la page */
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    INTRO.forEach(function (box) {
      var isPhoto = box.classList.contains("hero-photo");
      if (isPhoto) {
        tl.set(box, { opacity: 1, y: 0 }, 0.2);
        tl.to($(".photo-frame", box), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power4.inOut" }, 0.2);
        tl.from($(".photo-frame img", box), { scale: 1.35, duration: 1.8, ease: "power3.out" }, 0.2);
        tl.from($(".badge", box), { opacity: 0, scale: 0.6, duration: 0.9, stagger: 0.15, ease: "back.out(1.6)" }, 1.1);
        return;
      }
      var at = 0;
      $(":scope > *", box).forEach(function (k) {
        var wi = $(".wi", k);
        if (wi.length) { tl.to(wi, { yPercent: 0, duration: 1.25, stagger: 0.07 }, at); at += 0.15; }
        else {
          tl.to(k, { opacity: 1, y: 0, duration: 1.1, clearProps: "transform,opacity" }, at + 0.25);
          if (k.classList.contains("actions") || k.classList.contains("hero-facts")) at += 0.08;
          at += 0.12;
        }
      });
    });

    /* 2. Apparition pendant le défilement */
    var ST = { start: "top 90%", once: true };
    later.forEach(function (el) {
      var wi = $(".wi", el);
      if (wi.length) {
        gsap.to(wi, { yPercent: 0, duration: 1.25, stagger: 0.06, ease: "power4.out", scrollTrigger: Object.assign({ trigger: el }, ST) });
      } else {
        gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: Object.assign({ trigger: el }, ST) });
      }
    });
    gsap.from($(".footer"), { opacity: 0, y: 30, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".footer", start: "top 98%", once: true } });

    /* 3. Parallaxe douce */
    $(".hero-photo .photo-frame img").forEach(function (img) {
      gsap.to(img, { yPercent: -13, ease: "none", scrollTrigger: { trigger: img.closest(".hero-photo"), start: "top bottom", end: "bottom top", scrub: 0.9 } });
    });
    $(".shot-cap").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: img.closest(".shot"), start: "top bottom", end: "bottom top", scrub: 0.9 } });
    });
    if ($(".hero-copy").length) {
      gsap.to(".hero-copy", { y: -70, opacity: 0.1, ease: "none", scrollTrigger: { trigger: ".hero", start: "top 12%", end: "bottom top", scrub: 0.9 } });
    }
    /* 4. Frise du parcours : la ligne se dessine, les points s'allument */
    $(".steps").forEach(function (st) {
      ScrollTrigger.create({ trigger: st, start: "top 60%", end: "bottom 60%", scrub: 0.6, onUpdate: function (self) { st.style.setProperty("--tl", self.progress.toFixed(4)); } });
      $(".step", st).forEach(function (step) {
        ScrollTrigger.create({ trigger: step, start: "top 62%", toggleClass: { targets: step, className: "is-on" } });
      });
    });
    ScrollTrigger.refresh();
  }

  /* Haut de page */
  var topBtn = document.getElementById("toTop");
  if (topBtn) topBtn.addEventListener("click", function (e) {
    e.preventDefault();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  window.addEventListener("load", function () { if (useGSAP) ScrollTrigger.refresh(); });


  /* ---------- Curseur : point + cercle qui suit, zone d'ombre au survol ---------- */
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var aura = document.createElement("div"); aura.className = "c-aura"; aura.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div"); ring.className = "c-ring"; ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = '<div class="c-in"><span class="c-label">' + (LANG === "en" ? "View" : "Voir") + "</span></div>";
    var dot = document.createElement("div"); dot.className = "c-dot"; dot.setAttribute("aria-hidden", "true");
    document.body.prepend(aura);
    document.body.appendChild(ring); document.body.appendChild(dot);
    root.classList.add("has-cursor");

    var mx = -200, my = -200, rx = mx, ry = my, ax = mx, ay = my, run = false, shown = false;
    var paint = function () {
      rx += (mx - rx) * 0.22; ry += (my - ry) * 0.22;
      ax += (mx - ax) * 0.08; ay += (my - ay) * 0.08;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      aura.style.transform = "translate3d(" + ax.toFixed(1) + "px," + ay.toFixed(1) + "px,0)";
      if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1 || Math.abs(mx - ax) > 0.1 || Math.abs(my - ay) > 0.1) requestAnimationFrame(paint);
      else run = false;
    };
    var setOn = function (on) { root.classList.toggle("cursor-on", on); shown = on; };
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      if (!shown) { rx = ax = mx; ry = ay = my; setOn(true); }
      if (!run) { run = true; requestAnimationFrame(paint); }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { setOn(false); });
    document.addEventListener("mouseenter", function () { if (mx > -100) setOn(true); });

    var HOVER = "a[href], button, [role=button], [role=tab], summary, .shot, .slide, .pillars li, .skill, .step, .chips span, .next-page";
    var cl = root.classList;
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      var view = !!t.closest(".shot");
      var hov = !view && !!t.closest(HOVER);
      cl.toggle("cursor-view", view);
      cl.toggle("cursor-hover", hov);
    }, { passive: true });
    document.addEventListener("pointerdown", function () { cl.add("cursor-down"); });
    document.addEventListener("pointerup", function () { cl.remove("cursor-down"); });
  }

  /* ---------- Séquence d'ouverture : préchargeur, rideau ou rien ---------- */
  var intro = root.dataset.intro || "none";
  var preEl = document.querySelector(".preloader");
  if (intro === "preloader" && preEl && !reduce) {
    if (lenis) lenis.stop();
    var numEl = document.getElementById("plNum"), barEl = document.getElementById("plBar");
    var t0 = performance.now(), loaded = document.readyState === "complete", end = false;
    window.addEventListener("load", function () { loaded = true; });
    var frame = function (now) {
      var p = Math.min((now - t0) / 1500, 1);
      var shown = loaded ? p : Math.min(p, 0.9);
      numEl.textContent = ("00" + Math.round(shown * 100)).slice(-3);
      barEl.style.transform = "scaleX(" + shown.toFixed(3) + ")";
      if (shown >= 1 || now - t0 > 6000) {
        if (end) return; end = true;
        numEl.textContent = "100"; barEl.style.transform = "scaleX(1)";
        setTimeout(function () {
          preEl.classList.add("done");
          setTimeout(startMotion, 450);
          setTimeout(function () { preEl.remove(); if (lenis) lenis.start(); }, 1100);
        }, 250);
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } else if (intro === "curtain" && curtainEl && !reduce) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      curtainEl.classList.remove("instant", "cover");
      curtainEl.classList.add("exit");
      setTimeout(startMotion, 300);
      setTimeout(function () {
        curtainEl.classList.add("instant"); curtainEl.classList.remove("exit");
        void curtainEl.offsetWidth; curtainEl.classList.remove("instant");
      }, 900);
    }); });
  } else {
    if (preEl) preEl.remove();
    root.classList.remove("is-loading-page");
    startMotion();
  }
  /* Filet de sécurité : si quelque chose bloque, le contenu s'affiche quand même */
  setTimeout(startMotion, 9000);
})();
