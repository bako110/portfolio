/* ==========================================================
   layout.js — préchargeur, rideau de transition, en-tête, menu plein écran
   et pied de page communs (FR + EN). Modifie le menu ici, il change partout.
   ========================================================== */
(function () {
  var root = document.documentElement;
  var SITE = window.SITE || {};
  var LANG = root.lang === "en" ? "en" : "fr";
  var B = root.dataset.base || "";          // "" (français) ou "../" (pages dans en/)
  var page = document.body.dataset.page || "";

  var T = {
    fr: {
      nav: [["accueil", "index.html", "Accueil"], ["apropos", "apropos.html", "À propos"], ["competences", "competences.html", "Compétences"], ["projets", "projets.html", "Projets"], ["parcours", "parcours.html", "Parcours"]],
      cta: "Me contacter", home: "Robert BAKO, accueil", navLabel: "Navigation principale",
      theme: "Choisir le thème", themeMenu: "Thème", auto: "Automatique (appareil)", light: "Clair", dark: "Sombre",
      menu: "Ouvrir le menu", menuOpen: "Menu", menuClose: "Fermer", tag: "Développeur Full Stack &amp; IA<br>Burkina Faso", rights: "Tous droits réservés", top: "Haut de page",
      switchCode: "EN", switchLabel: "Switch to English", switchLang: "en"
    },
    en: {
      nav: [["accueil", "index.html", "Home"], ["apropos", "apropos.html", "About"], ["competences", "competences.html", "Skills"], ["projets", "projets.html", "Projects"], ["parcours", "parcours.html", "Journey"]],
      cta: "Contact me", home: "Robert BAKO, home", navLabel: "Main navigation",
      theme: "Choose theme", themeMenu: "Theme", auto: "Automatic (device)", light: "Light", dark: "Dark",
      menu: "Open menu", menuOpen: "Menu", menuClose: "Close", tag: "Full Stack &amp; AI developer<br>Burkina Faso", rights: "All rights reserved", top: "Back to top",
      switchCode: "FR", switchLabel: "Passer en français", switchLang: "fr"
    }
  }[LANG];

  var store = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };

  /* ---------- Préchargeur (une fois par session) + rideau de transition ---------- */
  var firstVisit = !store("pl") && !/[?&]nopl/.test(location.search);
  var fromNav = !!store("nav");
  store("pl", "1"); store("nav", "");
  root.dataset.intro = firstVisit ? "preloader" : (fromNav ? "curtain" : "none");

  if (firstVisit) {
    var pl = document.createElement("div");
    pl.className = "preloader"; pl.setAttribute("aria-hidden", "true");
    pl.innerHTML = '<div class="pl-in"><div class="pl-count"><span id="plNum">000</span><span>%</span></div><div class="pl-name">' +
      "ROBERT BAKO".split("").map(function (c, i) { return '<span style="animation-delay:' + (i * 0.04).toFixed(2) + 's">' + (c === " " ? "&nbsp;" : c) + "</span>"; }).join("") +
      '</div><div class="pl-bar"><i id="plBar"></i></div></div>';
    document.body.prepend(pl);
    root.classList.add("is-loading-page");
  }

  var curtain = document.createElement("div");
  curtain.className = "curtain" + (fromNav ? " cover instant" : ""); curtain.setAttribute("aria-hidden", "true");
  document.body.prepend(curtain);

  var bar = document.createElement("div");
  bar.className = "progress"; bar.id = "progress"; bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);

  /* ---------- Menu ---------- */
  var link = function (href, label, k, current, cls) {
    return '<a' + (cls ? ' class="' + cls + '"' : "") + ' href="' + href + '"' + (current ? ' aria-current="page"' : "") + ' style="--i:' + k + '"><i>0' + (k + 1) + '</i><span class="nl-mask"><span>' + label + "</span></span></a>";
  };
  var links = T.nav.map(function (i, k) { return link(i[1], i[2], k, i[0] === page); }).join("") +
    link("contact.html", T.cta, T.nav.length, page === "contact", "nav-cta");

  var soc = [];
  if (SITE.linkedin) soc.push('<a href="' + SITE.linkedin + '" target="_blank" rel="noopener">LinkedIn</a>');
  if (SITE.github) soc.push('<a href="' + SITE.github + '" target="_blank" rel="noopener">GitHub</a>');
  if (SITE.whatsapp) soc.push('<a href="https://wa.me/' + SITE.whatsapp.replace(/\D/g, "") + '" target="_blank" rel="noopener">WhatsApp</a>');
  var foot = (SITE.email ? '<a href="mailto:' + SITE.email + '">' + SITE.email + "</a>" : "") + (soc.length ? '<div class="nav-soc">' + soc.join("") + "</div>" : "");

  /* Lien vers la même page dans l'autre langue */
  var file = page === "" ? "index.html" : (location.pathname.split("/").pop() || "index.html");
  var switchHref = (LANG === "fr" ? "en/" : "../") + file;
  var globe = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  var langSwitch = '<a class="lang-switch" id="langSwitch" href="' + switchHref + '" hreflang="' + T.switchLang + '" lang="' + T.switchLang + '" data-lang="' + T.switchLang + '" aria-label="' + T.switchLabel + '">' + globe + "<span>" + T.switchCode + "</span></a>";

  var iAuto = '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>';
  var iSun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var iMoon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  var item = function (pref, label, icon) {
    return '<button type="button" role="menuitemradio" data-pref="' + pref + '" aria-checked="false"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon + "</svg><span>" + label + '</span><i class="tick" aria-hidden="true"></i></button>';
  };

  var header = document.getElementById("site-header");
  if (header) {
    header.className = "header";
    header.innerHTML =
      '<a class="brand" href="index.html" aria-label="' + T.home + '">Robert <b>BAKO</b></a>' +
      '<div class="head-right">' +
      langSwitch +
      '<div class="theme-wrap">' +
      '<button class="icon-btn theme-toggle" id="themeToggle" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="themeMenu" aria-label="' + T.theme + '"><svg class="i-auto" viewBox="0 0 24 24" aria-hidden="true">' + iAuto + '</svg><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true">' + iSun + '</svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true">' + iMoon + "</svg></button>" +
      '<div class="theme-menu" id="themeMenu" role="menu" aria-label="' + T.themeMenu + '">' + item("auto", T.auto, iAuto) + item("light", T.light, iSun) + item("dark", T.dark, iMoon) + "</div>" +
      "</div>" +
      '<button class="menu-toggle" id="menuToggle" type="button" aria-label="' + T.menu + '" aria-expanded="false" aria-controls="nav"><span class="mt-label" aria-hidden="true"><span>' + T.menuOpen + "</span><span>" + T.menuClose + '</span></span><span class="mt-lines" aria-hidden="true"><i></i><i></i></span></button>' +
      "</div>" +
      '<nav class="nav" id="nav" data-lenis-prevent aria-label="' + T.navLabel + '">' +
      '<span class="nav-wipe" aria-hidden="true"></span><span class="nav-glow" aria-hidden="true"></span>' +
      '<div class="nav-in"><div class="nav-links">' + links + "</div>" +
      '<aside class="nav-side"><figure class="nav-photo"><img src="' + B + 'assets/images/robert-bako.jpg" alt="" loading="lazy"></figure><p class="nav-tag">' + T.tag + "</p>" + (foot ? '<div class="nav-foot">' + foot + "</div>" : "") + "</aside></div></nav>";
  }

  var footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "footer";
    footer.innerHTML = "<span>© " + new Date().getFullYear() + " Robert BAKO · " + T.rights + '</span><a href="#" id="toTop">' + T.top + ' <span aria-hidden="true">↑</span></a>';
  }

  /* Mémorise le choix de langue quand on clique sur le sélecteur */
  var sw = document.getElementById("langSwitch");
  if (sw) sw.addEventListener("click", function () { try { localStorage.setItem("lang", sw.dataset.lang); } catch (e) {} });
})();
