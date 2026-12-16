/* ============================================================
   AK Homepage — behaviour for augustkjerland.com root.
   Loaded via homepage-live.snippet.html (defer).
   Pairs with homepage-live.css.

   Does three things:
     1. Tags <body> with .ak-home (scope for About / Framework CSS).
     2. Reveals course cards on scroll (.is-visible).
     3. Toggles .is-scrolled on the systeme.io header after 40px.
   ============================================================ */

/* --- 0. Baner zgody na cookies (consent.js) ------------------
   Dociagany z tego samego miejsca co ten plik (GitHub Pages lub jsDelivr).
   Tresc i logika w consent.js; linijka consent-default w HEAD strony
   musi stac PRZED GA4, inaczej _ga powstaje przed kliknieciem. */
(function () {
  if (window.akConsent || document.querySelector('script[src*="/consent.js"]')) return;
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/homepage-live\.js.*$/, '') : 'https://kacperkijno.github.io/august-styles/';
  var s = document.createElement('script');
  s.src = base + 'consent.js';
  s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  /* --- 1. Body scope class -------------------------------- */
  function applyHomeClass() {
    if (document.body && !document.body.classList.contains('ak-home')) {
      document.body.classList.add('ak-home');
    }
  }

  /* Wpisy blogowe dostaja wlasny zakres: caly blog-post.css siedzi pod
     `body.ak-blogpost`. Sciezka, nie zgadywanie po DOM — szablon wpisu jest
     renderowany przez Reacta i w chwili startu skryptu bywa jeszcze pusty. */
  function applyBlogPostClass() {
    if (!document.body) return;
    if (location.pathname.indexOf('/blog/') !== 0) return;
    document.body.classList.add('ak-blogpost');
  }

  /* --- 2. Course cards entrance reveal -------------------- */
  function initCardReveal() {
    var cards = document.querySelectorAll('#row-4332dc25 > div[size="4"] > div');
    if (!cards.length) return;

    // Fallback: no IO support → show immediately
    if (!('IntersectionObserver' in window)) {
      cards.forEach(function (c) { c.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -80px 0px'   /* trigger ~80px before bottom edge */
    });

    cards.forEach(function (c) { io.observe(c); });
  }

  /* --- 2b. Generic scroll reveal (framework pillars, testimonials) ---
     JS adds .ak-reveal (so without JS nothing is hidden), then the
     observer adds .ak-in to play the rise animation. Staggered per group. */
  function initReveal() {
    var groups = [
      ['#row-feedd8db', '#row-a1582001', '#row-47647d37'],                                   // Framework numbered boxes
      ['#row-90b835d4', '#row-9ba983ac', '#row-db1956fa', '#row-f1101f63', '#row-407010f1']  // Testimonials cards
    ];
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var targets = [];
    groups.forEach(function (sels) {
      sels.forEach(function (sel, i) {
        var el = document.querySelector(sel);
        if (!el) return;
        el.classList.add('ak-reveal');
        el.style.animationDelay = (i * 90) + 'ms';   // stagger within the group
        targets.push(el);
      });
    });
    if (!targets.length) return;

    if (reduce) {
      targets.forEach(function (el) { el.classList.add('ak-in'); });
      return;
    }

    /* Scroll-based detection (more reliable than IntersectionObserver on
       this systeme.io page — IO did not fire for these nodes). Reveal an
       element once its top crosses ~88% of the viewport height. */
    function reveal() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      for (var k = targets.length - 1; k >= 0; k--) {
        var r = targets[k].getBoundingClientRect();
        if (r.top < vh * 0.88 && r.bottom > 0) {
          targets[k].classList.add('ak-in');
          targets.splice(k, 1);
        }
      }
      if (!targets.length) window.removeEventListener('scroll', onScroll);
    }
    var ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () { reveal(); ticking = false; });
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    reveal(); // reveal anything already in view on load

    /* Safety net: never leave content hidden, even if scroll never fires. */
    setTimeout(function () {
      targets.slice().forEach(function (el) { el.classList.add('ak-in'); });
    }, 4000);
  }

  /* --- 3b. Header scroll state — STRONY LEJKA I BLOGA -------
     Website ma <header type="WebsiteHeader">; lejki i blog maja zwykly
     wiersz systeme z blokiem menu w srodku. Ta sama logika, inny nosnik:
     przezroczysty pasek nad ciemnym hero, solidny cream po 40 px.
     Na stronach bez ciemnego hero solidny pasek od razu — inaczej cream
     linki bylyby nieczytelne na jasnym tle. */
  function initFunnelNav() {
    var menu = document.querySelector('[id^="menu-"]');
    if (!menu) return;
    var bar = menu.closest('[id^="row-"]');
    if (!bar) return;
    /* Website ma wlasna obsluge (initHeaderScroll) — nie dublujemy. */
    if (bar.closest('header[type="WebsiteHeader"]')) return;

    /* Strony lejka z CIEMNYM hero — tam pasek ma byc przezroczysty na gorze,
       zeby zdjecie/tlo wchodzilo pod niego jak na stronie glownej.
       Lista jawna, tak samo jak w initHeaderScroll wyzej: prosciej ja
       przejrzec niz zgadywac luminancje bloku, ktory systeme moze
       przebudowac. Nowa strona z ciemnym hero → dopisz sciezke tutaj. */
    var DARK_HERO = ['/cultural-communication', '/pitching-decoded'];
    var path = location.pathname.replace(/\/+$/, '') || '/';
    if (DARK_HERO.indexOf(path) === -1) return;   /* solidny pasek zostaje */

    var threshold = 40, over = null;
    function check() {
      var atTop = window.scrollY <= threshold;
      if (atTop !== over) {
        bar.classList.toggle('ak-nav-over-hero', atTop);
        over = atTop;
      }
    }
    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  /* --- 3. Header scroll state ---------------------------- */
  function initHeaderScroll() {
    var header = document.querySelector('header[type="WebsiteHeader"]');
    if (!header) return;

    /* Homepage has a dark hero behind a transparent nav → reveal the solid
       bar on scroll. Other pages (materials, etc.) have no dark hero, so the
       transparent default is unreadable on a light page — pin the solid bar
       from the top and skip the scroll toggle. */
    /* Transparent nav + scroll-reveal ONLY on pages with a DARK hero behind
       the bar: home, plus the /about (.akb-hero) and /consulting (.akc-hero)
       blocks. Pages without a dark hero (e.g. /academy, /materials) would lose
       the cream nav text on a light hero, so pin the solid bar and skip toggle. */
    var darkHero = location.pathname === '/' ||
                 !!document.getElementById('section-e8a2d9b7') ||
                 !!document.querySelector('.akb-hero, .akc-hero');
    if (!darkHero) {
      header.classList.add('is-scrolled');
      return;
    }

    var threshold = 40;
    var state = false;

    function check() {
      var scrolled = window.scrollY > threshold;
      if (scrolled !== state) {
        header.classList.toggle('is-scrolled', scrolled);
        state = scrolled;
      }
    }

    window.addEventListener('scroll', check, { passive: true });
    check(); // run once on load (in case page restored mid-scroll)
  }

  /* --- 4. Latest writing (auto from the systeme blog RSS) ----
     Drop <div id="ak-latest-writing" data-count="3"></div> anywhere
     (a raw-HTML widget). This fetches /blog/feed (same-origin, no CORS),
     renders the newest N posts as fully-clickable cards, and auto-updates
     whenever August publishes — no manual editing. */
  function initLatestWriting() {
    var host = document.getElementById('ak-latest-writing');
    if (!host) return;
    var count = parseInt(host.getAttribute('data-count'), 10) || 3;

    fetch('/blog/feed', { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
      .then(function (xml) {
        var doc = new DOMParser().parseFromString(xml, 'application/xml');
        var items = [].slice.call(doc.querySelectorAll('item')).slice(0, count);
        if (!items.length) return;

        host.classList.add('ak-writing-list');
        host.innerHTML = '';

        var ARROW = '<svg class="post__arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        var fixedEyebrow = host.getAttribute('data-eyebrow') || '';

        items.forEach(function (it) {
          var get = function (t) { var n = it.querySelector(t); return n ? n.textContent : ''; };
          var a = document.createElement('a');
          a.className = 'post';
          a.href = get('link');

          var main = document.createElement('span');
          main.className = 'post__main';
          /* systeme's RSS has no <category>; fall back to data-eyebrow if set. */
          var cat = get('category') || fixedEyebrow;
          if (cat) {
            var c = document.createElement('span');
            c.className = 'post__cat';
            c.textContent = cat;
            main.appendChild(c);
          }
          var t = document.createElement('span');
          t.className = 'post__title';
          t.textContent = get('title');
          main.appendChild(t);

          a.appendChild(main);
          a.insertAdjacentHTML('beforeend', ARROW);
          host.appendChild(a);
        });
      })
      .catch(function () { /* on failure leave whatever is in the host (static fallback) */ });
  }


  /* --- H1 na /blog -----------------------------------------
     Strona listy wpisow nie ma naglowka: edytor bloga w systeme
     sklada sie z paska, komponentu "Blog content" i stopki, a
     dolozenie elementu wymaga przeciagniecia myszka (drag & drop,
     ktorego nie da sie wykonac programowo). Do czasu recznego
     dodania go w systeme wstawiamy prawdziwy <h1> tutaj.
     Zabezpieczenie: jesli strona kiedys dostanie wlasny H1,
     ta funkcja sama sie wycofa. --------------------------- */
  function initBlogHeading() {
    var path = location.pathname.replace(/\/+$/, '') || '/';
    if (path !== '/blog') return;
    if (document.querySelector('h1')) return;      /* strona ma juz H1 */
    /* lista wpisow jest renderowana przez Reacta juz po DOMContentLoaded,
       wiec probujemy przez chwile, zamiast raz */
    var prob = 0;
    var wstaw = function () {
      if (document.querySelector('h1')) return true;
      var list = document.querySelector('[id^="blogpostlisting-"]');
      if (!list || !list.parentNode) return false;
      var h = document.createElement('h1');
      h.className = 'ak-blog-h1';
      h.textContent = 'Practical notes on pitching and cross-cultural business.';
      /* naglowek ma stac nad CALA trescia bloga, nie miedzy karuzela
         wyroznionego wpisu a siatka pozostalych */
      var wew = list.closest('[id^="section-"]');
      var zew = wew && wew.parentElement ? wew.parentElement.closest('[id^="section-"]') : null;
      var kotwica = zew ? zew.querySelector('[id^="section-"]') : null;
      if (!kotwica || !kotwica.parentNode) kotwica = list;
      kotwica.parentNode.insertBefore(h, kotwica);
      return true;
    };
    if (wstaw()) return;
    var timer = setInterval(function () {
      if (wstaw() || ++prob > 40) clearInterval(timer);   /* max 8 s */
    }, 200);
  }


  /* --- alt dla logotypow klientow -------------------------------
     35 logotypow w marquee nie ma atrybutu alt — dla czytnika ekranu
     to 35 pustych obrazkow, a Google nie wie, co przedstawiaja.
     HTML marquee jest wklejony jako Raw HTML na kilku stronach, wiec
     zamiast poprawiac go w kazdej z osobna nadajemy alt tutaj.
     Nazwy wlasne z mapy; reszta z nazwy pliku. ------------------- */
  var LOGO_ALT = {
    'bi-norwegian': 'BI Norwegian Business School',
    'uia': 'University of Agder',
    'palantir': 'Palantir',
    'grieg-seafood': 'Grieg Seafood',
    'ncc': 'NCC',
    'friele': 'Friele',
    'dale-of-norway': 'Dale of Norway',
    'synnove-finden': 'Synnove Finden',
    'hansa-borg': 'Hansa Borg Bryggerier',
    'bergen-naringsrad': 'Bergen Naringsrad',
    'bergens-rederiforening': 'Bergens Rederiforening',
    'maritimt-forum': 'Maritimt Forum',
    'stromberg-gruppen': 'Stromberg Gruppen',
    'olden': 'Olden',
    'necon': 'Necon',
    'moderne-transport': 'Moderne Transport',
    'samarbeidsradet-sunnhordland': 'Samarbeidsradet for Sunnhordland',
    'frydeno-sabb-motor': 'Frydenbo Sabb Motor',
    'bjarne-johnsen': 'Bjarne Johnsen',
    'forinnova': 'Forinnova',
    'havstad-tinn': 'Havstad Tinn',
    'mecmar': 'Mecmar',
    'metasystems': 'MetaSystems',
    'nera-networks': 'Nera Networks',
    'bygge-kompaniet': 'Bygge Kompaniet',
    'byggservice': 'Byggservice',
    'energi-teknikk': 'Energi Teknikk',
    'fitjar-mekaniske': 'Fitjar Mekaniske Verksted',
    'hmr-elektro': 'HMR Elektro',
    'kvinnherad-elektro': 'Kvinnherad Elektro',
    'risnes-sonner': 'Risnes & Sonner',
    'smv': 'SMV',
    'trucknor': 'Trucknor',
    'boardbrain': 'Boardbrain',
    'sirius-act': 'Sirius ACT'
  };

  function initLogoAlt() {
    var loga = document.querySelectorAll(
      '.marquee__track img, .logo-slot img,' +      /* home, kursy */
      '.akb-mq__group img, .akb-slot img,' +        /* /about */
      '.akc-mq__group img, .akc-slot img'           /* /consulting */
    );
    if (!loga.length) return;
    for (var i = 0; i < loga.length; i++) {
      var img = loga[i];
      if ((img.getAttribute('alt') || '').trim()) continue;
      var src = (img.currentSrc || img.src || '');
      var plik = src.split('/').pop().replace(/\.(png|svg|jpe?g|webp)$/i, '').toLowerCase();
      var nazwa = LOGO_ALT[plik];
      if (!nazwa) {
        /* z nazwy pliku: "bygge-kompaniet" -> "Bygge Kompaniet" */
        nazwa = plik.replace(/[-_]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      }
      img.setAttribute('alt', nazwa + ' logo');
    }
  }


  /* --- alt dla pozostalych obrazow ------------------------------
     Widgety Image w systeme nie maja atrybutu alt. Mapujemy po nazwie
     pliku, bo ten sam obraz wraca na kilku stronach pod roznymi id
     (avatary opinii sa i na home, i na /academy).
     Docelowo do wpisania w panelu systeme, przy kazdym obrazie
     osobno — dopoki tego nie ma, opisy ida stad. ---------------- */
  var IMG_ALT = {
    'C45D5D7C-DED7-4089-8039-040BB51F1FC7': 'Greta N., interior designer',
    '564532217_10161734967827681': 'Ingunn E., baker',
    '1772914831569': 'Preethy M. J., Norstellar',
    '432136413_1867835113645540': 'Elise U. L., Norstellar',
    '1681044482483': 'Kacper K., freelance graphic designer',
    'augustlogowhite': 'August Kjerland',
    '3L3A3140': 'August Kjerland teaching a cross-cultural communication session',
    '3L3A3811': 'August Kjerland during a workshop',
    '3L3A3308': 'August Kjerland presenting the pitching webinar',
    'TheCross-CulturalNegotiationPlaybook': 'Cover of The Cross-Cultural Negotiation Playbook',
    'presentation-room-podium': 'A presentation room with a podium',
    'klarna': 'Klarna'
  };

  function initImageAlt() {
    var przejscie = function () {
      var brakuje = 0;
      var obrazy = document.querySelectorAll('img');
      for (var i = 0; i < obrazy.length; i++) {
        var img = obrazy[i];
        if ((img.getAttribute('alt') || '').trim()) continue;
        var src = (img.currentSrc || img.src || '');
        if (!src) { brakuje++; continue; }          /* jeszcze sie nie zaladowal */
        var trafiony = false;
        for (var klucz in IMG_ALT) {
          if (src.indexOf(klucz) > -1) { img.setAttribute('alt', IMG_ALT[klucz]); trafiony = true; break; }
        }
        if (!trafiony) brakuje++;
      }
      return brakuje;
    };
    /* Czesc obrazow systeme pojawia sie w DOM dopiero po chwili.
       NIE wolno konczyc, gdy akurat nie ma nic do zrobienia — obraz
       moze sie jeszcze nie wyrenderowac. Chodzimy przez pelne 10 s. */
    przejscie();
    var prob = 0;
    var timer = setInterval(function () {
      przejscie();
      if (++prob > 50) clearInterval(timer);   /* 50 x 200 ms = 10 s */
    }, 200);
  }

  /* --- Boot ---------------------------------------------- */
  function init() {
    applyHomeClass();
    applyBlogPostClass();
    initCardReveal();
    initReveal();
    initHeaderScroll();
    initFunnelNav();
    initLatestWriting();
    initBlogHeading();
    initLogoAlt();
    initImageAlt();
  }

  applyHomeClass(); // earliest possible, before paint where we can
  applyBlogPostClass();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // systeme.io can re-render body classes — keep .ak-home pinned.
  if (window.MutationObserver) {
    var pin = function () {
      if (document.body) {
        new MutationObserver(applyHomeClass).observe(document.body, {
          attributes: true, attributeFilter: ['class']
        });
      }
    };
    if (document.body) pin();
    else document.addEventListener('DOMContentLoaded', pin);
  }
})();

/* ============================================================================
   SYSTEM PRZYCISKOW — nadawanie wariantu (2026-08-28)
   ----------------------------------------------------------------------------
   Specyfikacja i uzasadnienie: "August Kjerland Design System/buttons.html",
   reguly: blok "SYSTEM PRZYCISKOW" w homepage-live.css i sales-page.css.

   systeme nie daje przyciskom klas. Tlo trzyma w styled-components
   (`sc-dUYLmI epEwHm`), a te nazwy zmieniaja sie przy kazdym rebuildzie
   platformy — nie da sie na nich oprzec. Zostaje ID, ale ono ginie, gdy ktos
   skasuje i doda blok w edytorze; wczesniejsza wersja CSS miala z tego powodu
   wpisana na sztywno liste 18 ID-kow tylko po to, zeby ustawic kolor tekstu.

   Ten skrypt patrzy na to, co widac: wyliczone tlo przycisku i jasnosc tla pod
   nim. Na tej podstawie doklada `.akb--forest|terra|ghost|ghost-light`, a w
   pasku nawigacji rowniez `.akb--sm`. Nowy przycisk dodany w edytorze zalapie
   wariant sam.
   ============================================================================ */
(function () {
  /* Celujemy najpierw w prefiksy ID (systeme), potem w recznie budowane
     przyciski w blokach Raw HTML (.ak-btn na /academy, .pdk-btn na
     /pitching-decoded). Na koncu heurystyka lapie te, ktore nie maja ani
     ID, ani wlasnej klasy — jak "Apply" na checkoucie, ktory ma wylacznie
     nazwy styled-components. */
  var SEL = '[id^="button-"],[id^="loginbutton-"],[id^="submit-button-"],'
          + '[id^="payment-button-"],.ak-btn,.pdk-btn';

  function rgb(c) {
    var m = (c || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    return { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] };
  }
  function gcs(el) {
    var d = el.ownerDocument, w = (d && d.defaultView) || window;
    return w.getComputedStyle(el);
  }
  function przezroczyste(c) {
    var v = rgb(c);
    return !v || v.a < 0.05;
  }
  /* luminancja wg WCAG — decyduje, czy ghost stoi na ciemnym czy na jasnym */
  function lum(c) {
    var v = rgb(c); if (!v) return 1;
    var f = function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(v.r) + 0.7152 * f(v.g) + 0.0722 * f(v.b);
  }
  /* pierwsze nieprzezroczyste tlo w gore drzewa */
  function tloPod(el) {
    var p = el.parentElement;
    while (p) {
      var c = gcs(p).backgroundColor;
      if (!przezroczyste(c)) return c;
      p = p.parentElement;
    }
    return 'rgb(249, 247, 241)';   /* domyslnie Cream */
  }
  /* Reczne bloki Raw HTML deklaruja wariant wprost: .pdk-btn--ghost na
     /pitching-decoded, .ak-btn--forest i .ak-btn--terracotta na /academy.
     Ta deklaracja jest wiazaca — na stronie ksiazki regula .pdk-btn maluje
     WSZYSTKIE przyciski terakota, wiec zgadywanie z wyliczonego tla
     zrobiloby z ghosta akcent i oba CTA w hero wygladalyby identycznie. */
  function zadeklarowany(el) {
    var c = ' ' + (el.className || '') + ' ';
    if (/--ghost/.test(c))       return ciemnoPod(el) ? 'ghost-light' : 'ghost';
    if (/--terracotta/.test(c))  return 'terra';
    if (/--forest/.test(c))      return 'forest';
    return null;
  }
  function ciemnoPod(el) { return lum(tloPod(el)) < 0.35; }

  /* Pasek nawigacji, a nie dowolny <header>. Sekcje hero na /about,
     /consulting i /pitching-decoded to <header class="akb-hero|akc-hero|
     pdk-hero"> — semantyczny naglowek sekcji, nie nawigacja. Samo
     closest('header') robilo z tamtejszych CTA male przyciski.
     Pasek poznajemy po tym, ze zawiera menu. */
  function wNawigacji(el) {
    var h = el.closest('header');
    if (h && (h.getAttribute('type') === 'WebsiteHeader' || h.querySelector('[id^="menu-"]'))) return true;
    var row = el.closest('[id^="row-"]');
    return !!(row && row.querySelector('[id^="menu-"]'));
  }

  /* wyglada jak przycisk: <a>/<button> o rozmiarze przycisku, z tlem albo
     ramka, z krotka etykieta i bez zagniezdzonego naglowka (to odsiewa
     karty-linki, ktore tez maja tlo) */
  function wygladaJakPrzycisk(e) {
    var r = e.getBoundingClientRect();
    if (r.height < 24 || r.height > 80 || r.width < 50 || r.width > 560) return false;
    var t = (e.textContent || '').trim();
    if (!t || t.length > 60) return false;
    if (e.querySelector('h1,h2,h3,h4,img,picture')) return false;
    var s2 = gcs(e);
    var maTlo = !przezroczyste(s2.backgroundColor);
    var maRamke = parseFloat(s2.borderTopWidth) > 0 && s2.borderTopStyle !== 'none'
                  && !przezroczyste(s2.borderTopColor);
    return maTlo || maRamke;
  }

  function kandydaci(root) {
    var out = [], widziane = [];
    var dodaj = function (e) { if (widziane.indexOf(e) === -1) { widziane.push(e); out.push(e); } };
    var a = root.querySelectorAll(SEL);
    for (var i = 0; i < a.length; i++) dodaj(a[i]);
    var b = root.querySelectorAll('a,button,input[type="submit"]');
    for (var j = 0; j < b.length; j++) if (wygladaJakPrzycisk(b[j])) dodaj(b[j]);
    return out;
  }

  var WARIANTY = ['akb--forest', 'akb--terra', 'akb--ghost', 'akb--ghost-light', 'akb--light'];

  /* Wariant liczymy przy CHWILOWO ZDJETYCH wlasnych klasach. Inaczej przy
     drugim przebiegu odczytalibysmy kolor, ktory sami przed chwila nalozylismy,
     i pierwszy — czesto bledny — strzal utrwalilby sie na zawsze.
     Tak bylo z "Log in": przy pierwszym pomiarze, zanim arkusz ulozyl pasek,
     przycisk mial tlo terakotowe i dostawal .akb--terra. Widac to bylo jako
     migniecie terakota przed ustabilizowaniem sie strony. */
  function wariantDla(e) {
    var zdjete = [];
    for (var i = 0; i < WARIANTY.length; i++) {
      if (e.classList.contains(WARIANTY[i])) { zdjete.push(WARIANTY[i]); e.classList.remove(WARIANTY[i]); }
    }
    var w = zadeklarowany(e);
    if (!w) {
      var bg = gcs(e).backgroundColor;
      if (przezroczyste(bg)) {
        w = ciemnoPod(e) ? 'ghost-light' : 'ghost';
      } else {
        var v = rgb(bg);                       /* terakota ma przewage czerwieni */
        w = (v && v.r > v.g) ? 'terra' : 'forest';
        /* ⚠️ Forest na sekcji Forest to kontrast 1,00 — przycisk znika, zostaje
           sam tekst. Tak wygladalo glowne CTA na /cc-thanks („Start lesson 1")
           i /cc-playbook-thanks („Download the PDF now") po doklejeniu JS:
           systeme dawal im jasne tlo, a my nadpisywalismy je Forestem.
           Na ciemnym tle primary jest JASNY — `ghost-light` zostaje dla
           drugiego przycisku, zeby hierarchia sie nie splaszczyla. */
        if (w === 'forest' && ciemnoPod(e)) w = 'light';
      }
    }
    for (var j = 0; j < zdjete.length; j++) e.classList.add(zdjete[j]);
    return w;
  }

  function oznacz(root) {
    root = root || document;
    var lista = kandydaci(root);
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i];

      var wariant = wariantDla(e);
      var poprzedni = e.getAttribute('data-akb');
      if (poprzedni && poprzedni !== wariant) e.classList.remove('akb--' + poprzedni);
      e.classList.add('akb', 'akb--' + wariant);
      /* maly rozmiar wylacznie w pasku nawigacji. Wczesniej bylo tu takze
         "albo przycisk jest nizszy niz 40px" — i to zmniejszalo przyciski
         w hero /pitching-decoded, ktore w chwili pomiaru nie mialy jeszcze
         docelowej wysokosci. Wysokosc nie moze decydowac o wariancie,
         skoro to wariant ustala wysokosc. */
      if (wNawigacji(e)) e.classList.add('akb--sm');
      else e.classList.remove('akb--sm');
      e.setAttribute('data-akb', wariant);
    }
  }

  /* Formularze systeme (newsletter w stopce, formularz kontaktowy) siedza
     w <iframe>. Ramka ma wlasny dokument, wiec nasz arkusz do niej nie
     dociera — przyciski w srodku zostawaly poza systemem: "Send message"
     mial 52px, font 18 i jasna terakote, i nie reagowal na hover.
     Ramki sa same-origin, wiec doklejamy im ten sam arkusz i klasyfikujemy
     ich przyciski tak samo jak na stronie. */
  var ARKUSZ = 'https://kacperkijno.github.io/august-styles/homepage-live.css';

  function ramki() {
    var lista = document.querySelectorAll('iframe');
    for (var i = 0; i < lista.length; i++) {
      (function (f) {
        var doc;
        try { doc = f.contentDocument; } catch (e) { return; }   /* cross-origin */
        if (!doc || !doc.head) return;
        if (!doc.getElementById('ak-buttons')) {
          var l = doc.createElement('link');
          l.id = 'ak-buttons'; l.rel = 'stylesheet'; l.href = ARKUSZ;
          doc.head.appendChild(l);
        }
        oznacz(doc);
        if (!f.getAttribute('data-ak-hook')) {
          f.setAttribute('data-ak-hook', '1');
          f.addEventListener('load', function () { setTimeout(function () { ramki(); }, 60); });
        }
      })(lista[i]);
    }
  }

  function przebieg() { oznacz(); ramki(); }

  function start() {
    przebieg();
    /* styled-components i arkusze systeme ustawiaja sie po pierwszym paincie,
       wiec przeliczamy jeszcze raz, gdy kolory sa juz finalne */
    if (document.readyState !== 'complete') {
      window.addEventListener('load', function () { przebieg(); setTimeout(przebieg, 250); });
    }
    setTimeout(przebieg, 600);
    setTimeout(przebieg, 1600);
    setTimeout(przebieg, 3500);
    /* systeme dorenderowuje sekcje (lejki, checkout) po pierwszym paincie */
    if (window.MutationObserver && document.body) {
      var mo = new MutationObserver(function () { oznacz(); ramki(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 10000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ============================================================================
   SYSTEM TYPOGRAFICZNY — nadawanie stopni (2026-08-28)
   ----------------------------------------------------------------------------
   Specyfikacja: "August Kjerland Design System/typography.html".
   Reguly: blok "SYSTEM TYPOGRAFICZNY" w homepage-live.css i sales-page.css.

   Po co JS: systeme wpisuje wlasne nazwy krojow w kontenery `text-*`,
   `headline-*` i `bulletlist-*`, a w `text-*` sa ZAROWNO naglowki (Caslon),
   jak i tekst (Haas). Z samego CSS nie da sie ich odroznic — nie ma selektora
   "element, ktory ma teraz Caslona". Skrypt czyta wyliczony styl i dokleja
   klase stopnia; wartosci siedza w CSS, nie tutaj.

   Czego NIE rusza: przyciskow (maja wlasny system, klasa .akb), paska
   nawigacji, oraz elementow, ktorych rozmiar odbiega od skali o wiecej niz
   4px — to zwykle liczby i znaki firmowe, nie tekst.
   ============================================================================ */
(function () {
  var SERIF = [112, 88, 54, 40, 36, 30, 24, 21];
  var SANS  = [20, 16, 14, 12];   /* 16px tekst podstawowy — decyzja Kacpra 28.08 (15 bylo za male) */
  var TOL   = 4;   /* dalej niz 4px od skali = zostawiamy w spokoju */

  function gcs(el) {
    var d = el.ownerDocument, w = (d && d.defaultView) || window;
    return w.getComputedStyle(el);
  }
  function najblizszy(v, skala) {
    var best = null, dist = 1e9;
    for (var i = 0; i < skala.length; i++) {
      var d = Math.abs(skala[i] - v);
      if (d < dist) { dist = d; best = skala[i]; }
    }
    return dist <= TOL ? best : null;
  }
  function pomijamy(e) {
    if (e.closest('.akb, [id^="button-"], [id^="loginbutton-"], [id^="submit-button-"], [id^="payment-button-"]')) return true;
    if (e.closest('header[type="WebsiteHeader"]')) return true;
    var row = e.closest('[id^="row-"]');
    if (row && row.querySelector('[id^="menu-"]')) return true;
    return false;
  }
  function widoczny(e) {
    var r = e.getBoundingClientRect();
    return r.width >= 16 && r.height >= 6;
  }

  function stopnie() {
    var el = document.querySelectorAll('p,span,li,div,a,em,strong,b,i,h1,h2,h3,h4,h5,h6,td,th,label,figcaption,small');
    for (var i = 0; i < el.length; i++) {
      var e = el[i];
      if (e.children.length) continue;                 /* tylko liscie tekstowe */
      if (!(e.textContent || '').trim()) continue;
      if (e.getAttribute('data-akt')) continue;
      if (pomijamy(e) || !widoczny(e)) continue;

      var s = gcs(e);
      var serif = /caslon/i.test(s.fontFamily);
      var fs = parseFloat(s.fontSize);
      var fw = parseInt(s.fontWeight, 10) || 400;
      var ls = parseFloat(s.letterSpacing) || 0;
      var caps = s.textTransform === 'uppercase';
      var klasy = ['akt', serif ? 'akt-serif' : 'akt-sans'];

      /* eyebrow rozpoznajemy po ksztalcie, nie po miejscu: wersaliki,
         maly stopien i rozstrzelone swiatlo */
      var eyebrow = !serif && caps && fs <= 17 && ls > 1;

      if (eyebrow) {
        klasy.push('akt-eyebrow');
      } else {
        var cel = najblizszy(fs, serif ? SERIF : SANS);
        if (cel) klasy.push((serif ? 'akt-h' : 'akt-t') + cel);
        klasy.push(fw >= 500 ? 'akt-w500' : 'akt-w400');
      }

      /* kolory — tylko scalanie bliskich wariantow tego samego zamiaru */
      var c = (s.color || '').replace(/\s/g, '');
      if (/^rgba?\(45,45,45,0?\.7\d*\)$/.test(c) || c === 'rgb(90,90,90)') klasy.push('akt-ink72');
      else if (/^rgba\(45,45,45,0?\.[45]\d*\)$/.test(c)) klasy.push('akt-ink62');

      e.classList.add.apply(e.classList, klasy);
      e.setAttribute('data-akt', '1');
    }
  }

  function listy() {
    var ul = document.querySelectorAll('ul,ol');
    for (var i = 0; i < ul.length; i++) {
      var l = ul[i];
      if (l.getAttribute('data-akt-list')) continue;
      if (pomijamy(l)) continue;
      var li = l.querySelector('li');
      if (!li || !(li.textContent || '').trim()) continue;
      /* lista numerowana 01-05 na / ma wlasny licznik — nie dotykamy */
      if (l.closest('#section-22d30859')) continue;

      /* Punktor niesie znaczenie, wiec ikona wstawiona w tresci decyduje o typie,
         a nie tylko o tym, ze jakas ikona tam jest. Lista z ✗ to "czego tu nie ma"
         — kropka by to znaczenie zgubila. */
      var typ = 'dot';
      if (l.tagName === 'OL') typ = 'num';
      else if (l.querySelector('i.fa-times, i.fa-xmark, i.fa-close, i.fa-ban')) typ = 'x';
      else if (l.querySelector('i.fa-check, svg')) typ = 'check';

      l.classList.add('akt-list', 'akt-list--' + typ);
      /* jasnosc tla decyduje o kolorze pozycji */
      var p = l.parentElement, bg = null;
      while (p && !bg) {
        var b = gcs(p).backgroundColor;
        if (b && b !== 'rgba(0, 0, 0, 0)' && !/,\s*0\)$/.test(b)) bg = b;
        p = p.parentElement;
      }
      if (bg) {
        var m = bg.match(/[\d.]+/g);
        if (m) {
          var f = function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
          var lum = 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]);
          if (lum < 0.35) l.classList.add('akt-list--dark');
        }
      }
      l.setAttribute('data-akt-list', typ);
    }
  }

  function przebieg() { try { stopnie(); listy(); } catch (e) {} }

  function start() {
    przebieg();
    if (document.readyState !== 'complete') {
      window.addEventListener('load', function () { setTimeout(przebieg, 200); });
    }
    setTimeout(przebieg, 900);
    setTimeout(przebieg, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* ============================================================================
   SYSTEM FORMULARZY — nadawanie wariantu (2026-08-28)
   ----------------------------------------------------------------------------
   Specyfikacja: "August Kjerland Design System/forms.html".
   Reguly: blok "SYSTEM FORMULARZY" w homepage-live.css i sales-page.css.

   O wariancie decyduje jasnosc tla POD polem, a tego nie da sie sprawdzic
   selektorem CSS — stad JS. Obejmuje takze pola w ramkach systeme
   (newsletter w stopce, formularz kontaktowy), bo tam siedzi polowa
   wszystkich pol w serwisie.

   Czego NIE rusza: pol Stripe. Numer karty, data i CVC renderuja sie w ramce
   z js.stripe.com — inna domena, nasz CSS tam nie siega i nie powinien.
   ============================================================================ */
(function () {
  var SEL = 'input[type="text"],input[type="email"],input[type="tel"],input[type="number"],'
          + 'input[type="search"],input:not([type]),textarea,select,[id^="field-"]';

  function gcs(el) {
    var d = el.ownerDocument, w = (d && d.defaultView) || window;
    return w.getComputedStyle(el);
  }
  function lum(c) {
    var m = (c || '').match(/[\d.]+/g); if (!m) return 1;
    var f = function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]);
  }
  function tloWokol(start) {
    var p = start;
    while (p) {
      var c = gcs(p).backgroundColor;
      if (c && c !== 'rgba(0, 0, 0, 0)' && !/,\s*0\)$/.test(c)) return c;
      p = p.parentElement;
    }
    return null;
  }
  /* Pole w ramce systeme ma nad soba wylacznie przezroczyste tla — o tym,
     czy jest na ciemnym, decyduje to, co lezy pod SAMA RAMKA w dokumencie
     nadrzednym. Bez tego newsletter w ciemnej stopce dostawal jasny wariant. */
  function ciemnoPod(el) {
    var c = tloWokol(el.parentElement);
    if (!c) {
      var d = el.ownerDocument, w = d && d.defaultView;
      var ramka = w && w.frameElement;
      if (ramka) { try { c = tloWokol(ramka.parentElement); } catch (e) {} }
    }
    return c ? lum(c) < 0.35 : false;
  }

  function oznacz(root) {
    var l = root.querySelectorAll(SEL);
    for (var i = 0; i < l.length; i++) {
      var e = l[i];
      var t = (e.getAttribute('type') || '').toLowerCase();
      if (t === 'hidden' || t === 'checkbox' || t === 'radio' || t === 'submit' || t === 'button') continue;
      if (e.getBoundingClientRect().height < 10) continue;
      var ciemno = ciemnoPod(e);
      var chce = ciemno ? 'akf-dark' : 'akf-light';
      if (e.getAttribute('data-akf') === chce) continue;
      e.classList.remove('akf-dark', 'akf-light');
      e.classList.add('akf', chce);
      e.setAttribute('data-akf', chce);

      /* Pola newslettera w ramce systeme trzymaja `height:54px` z arkusza,
         ktorego nie da sie odczytac ani przebic selektorem — nawet regula
         z !important przegrywa, bo tamta ma ID. Inline z priorytetem
         "important" jest jedynym, co nad tym wygrywa. Robimy to tylko dla
         pol jednolinijkowych, ktore faktycznie odstaja: textarea i pole
         wiadomosci maja zostac wysokie — stad gorna granica 80px. Pole
         "Message" na /contact to <input>, nie <textarea>, wiec sam tag by
         go nie ochronil: przy pierwszym podejsciu inline sciagnal je
         ze 122px na 49px. */
      var wys = e.getBoundingClientRect().height;
      if (e.tagName !== 'TEXTAREA' && wys > 50 && wys < 80) {
        try {
          e.style.setProperty('height', 'auto', 'important');
          e.style.setProperty('min-height', '48px', 'important');
        } catch (err) {}
      }
    }
  }

  function ramki() {
    var l = document.querySelectorAll('iframe');
    for (var i = 0; i < l.length; i++) {
      try {
        var d = l[i].contentDocument;
        if (d && d.body) oznacz(d);
      } catch (e) { /* cross-origin, np. Stripe */ }
    }
  }

  function przebieg() { try { oznacz(document); ramki(); } catch (e) {} }

  /* Czesc formularzy w lejkach wstawia sie na strone dopiero po zaladowaniu —
     kilka setTimeout by ich nie zlapalo. Obserwujemy wiec drzewo i reagujemy
     na dodane wezly, z krotkim zdlawieniem, zeby nie liczyc przy kazdej
     najmniejszej zmianie. Obserwator zostaje na cale zycie strony:
     formularz moze pojawic sie tez po interakcji (krok lejka, popup). */
  var czeka = null;
  function zaplanuj() {
    if (czeka) return;
    czeka = setTimeout(function () { czeka = null; przebieg(); }, 150);
  }

  function pilnuj(doc) {
    if (!doc || !doc.body || doc.__akfObs) return;
    try {
      var mo = new MutationObserver(function (zm) {
        for (var i = 0; i < zm.length; i++) {
          if (zm[i].addedNodes && zm[i].addedNodes.length) { zaplanuj(); return; }
        }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
      doc.__akfObs = 1;
    } catch (e) {}
  }

  function pilnujRamek() {
    var l = document.querySelectorAll('iframe');
    for (var i = 0; i < l.length; i++) {
      (function (f) {
        try { if (f.contentDocument) pilnuj(f.contentDocument); } catch (e) {}
        if (!f.getAttribute('data-akf-hook')) {
          f.setAttribute('data-akf-hook', '1');
          f.addEventListener('load', function () {
            setTimeout(function () { przebieg(); pilnujRamek(); }, 80);
          });
        }
      })(l[i]);
    }
  }

  function start() {
    przebieg();
    pilnuj(document);
    pilnujRamek();
    if (document.readyState !== 'complete') {
      window.addEventListener('load', function () { setTimeout(function () { przebieg(); pilnujRamek(); }, 200); });
    }
    setTimeout(function () { przebieg(); pilnujRamek(); }, 900);
    setTimeout(function () { przebieg(); pilnujRamek(); }, 2600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* ============================================================================
   SYSTEM POWIERZCHNI — nadawanie klas boksom (2026-08-28)
   ----------------------------------------------------------------------------
   Specyfikacja: "August Kjerland Design System/surfaces.html".
   Reguly: blok "SYSTEM POWIERZCHNI" w homepage-live.css i sales-page.css.

   Po co JS: systeme nie daje boksom klas. Tlo, ramka i cien siedza w
   styled-components (`sc-dUYLmI epEwHm`), a te nazwy zmieniaja sie przy
   kazdym rebuildzie platformy; ID `#section-xxx` ginie przy skasowaniu i
   dodaniu bloku w edytorze. Skrypt czyta wyliczony styl i dokleja klase,
   wartosci siedza w CSS — tak samo jak w przyciskach, typografii i polach.

   Co robi:
     1. dzieli powierzchnie na KARTY (wezsze niz kontener, unosza sie pod
        kursorem) i PANELE (pas na pelna szerokosc, bez uniesienia),
     2. dokleja wejscie `ak-rise` tam, gdzie element nie ma juz wlasnego,
     3. rownia rzedy kart (`align-items: stretch`) i dosuwa CTA do dolu,
     4. sciaga odstepy w siatkach do skali 8/12/16/24/32/48/64,
        a odstep miedzy kartami do 32 px,
     5. dociaga rytm sekcji 120 -> 128 px,
     6. sprowadza czasy i krzywe przejsc systeme do dwoch czasow i jednej
        krzywej (nasze wlasne elementy maja to juz w arkuszu).

   ⚠️ Pulapki, ktore juz raz kosztowaly rundy poprawek przy przyciskach:
     • Nie mierzymy wartosci, ktora sami nalozylismy — przed kazdym pomiarem
       klasy `aks-*` schodza, a caly przebieg (zdjecie, pomiar, nadanie) jest
       synchroniczny, wiec przegladarka nie zdazy odmalowac posredniego stanu.
     • Klasyfikacja za wczesnie = migniecie. Zanim arkusze systeme sie uloza,
       tla sa inne — stad przebiegi na `load` oraz po 900 i 2600 ms.
     • Ramki systeme sa same-origin; arkusz jest im juz doklejany przez system
       przyciskow, wiec wystarczy klasyfikowac ich zawartosc.
     • Pola Stripe zostaja nietkniete (cross-origin, js.stripe.com).
   ============================================================================ */
(function () {
  var SKALA = [8, 12, 16, 24, 32, 48, 64];
  var RUCH = /^(transform|box-shadow|filter|height|max-height|min-height|width|max-width|translate|scale|rotate|all|backdrop-filter|padding|margin|gap)$/;
  var KRZYWA = 'cubic-bezier(.2,.6,.2,1)';
  var KRZYWA_LICZONA = 'cubic-bezier(0.2, 0.6, 0.2, 1)';
  var MOJE = ['aks', 'aks-card', 'aks-panel', 'aks-dark', 'aks-md', 'aks-bd', 'aks-sh', 'aks-bleed', 'aks-col',
              'aks-bg-cream', 'aks-bg-soft', 'aks-bezramy'];
  var CREAM = 'rgb(249, 247, 241)';
  /* Biel i zimne szarosci: trzecie tlo, ktorego paleta nie przewiduje.
     Rozpoznajemy je po NEUTRALNOSCI, nie po dokladnej wartosci — kremy marki
     sa cieple (Cream 249/247/241 ma 8 punktow rozrzutu, Cream-soft 12), wiec
     prog 6 trzyma je z dala od tej reguly nawet przy drobnej zmianie palety. */
  function bielSzarosc(c) {
    var m = (c || '').match(/\d+/g); if (!m || m.length < 3) return false;
    if (m.length > 3 && parseFloat(m[3]) < 0.9) return false;      /* polprzezroczyste zostawiamy */
    var r = +m[0], g = +m[1], bb = +m[2];
    var rozrzut = Math.max(r, g, bb) - Math.min(r, g, bb);
    return rozrzut <= 6 && Math.min(r, g, bb) >= 232;
  }

  function gcs(el) { var d = el.ownerDocument, w = (d && d.defaultView) || window; return w.getComputedStyle(el); }
  function przezr(c) { return !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)' || /,\s*0\)\s*$/.test(c); }
  function lum(c) {
    var m = (c || '').match(/[\d.]+/g); if (!m) return 1;
    var f = function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]);
  }
  function snap(v) {
    if (v <= 4) return v;                       /* wlosowe kreski zostaja */
    if (v > 64) return 64;
    /* remis rozstrzygamy w GORE: rynna 20 px idzie na 24, nie na 16 —
       miedzy kolumnami lepiej czyta sie wiecej powietrza niz mniej */
    var b = SKALA[0], d = 1e9;
    for (var i = 0; i < SKALA.length; i++) { var dd = Math.abs(SKALA[i] - v); if (dd <= d) { d = dd; b = SKALA[i]; } }
    return b;
  }
  function tloPod(e) {                           /* pierwsze nieprzezroczyste tlo nad elementem */
    var p = e;
    while (p) { var c = gcs(p).backgroundColor; if (!przezr(c)) return c; p = p.parentElement; }
    return null;
  }

  /* --- 1. kandydaci na powierzchnie ---------------------------------------- */
  function pomijamy(e) {
    if (e.closest('.akb, button, [id^="button-"], [id^="loginbutton-"], [id^="submit-button-"], [id^="payment-button-"]')) return true;
    if (e.closest('header[type="WebsiteHeader"], nav')) return true;
    var row = e.closest('[id^="row-"]');
    if (row && row.querySelector('[id^="menu-"]')) return true;      /* pasek nawigacji lejka */
    if (e.closest('.ak-marquee, .marquee, [class*="mq__"]')) return true;
    /* FAQ jest z zalozenia lista rozdzielona kreskami — tak wyglada na
       /pitching-decoded i tak ma wygladac wszedzie. Widget systeme daje
       swoim pozycjom cien, wiec bez tego wyjatku kazda pozycja i caly
       pojemnik stawaly sie karta i oba FAQ w serwisie wygladaly inaczej. */
    if (e.closest('[id^="faq-"]')) return true;
    /* Kafelek wideo to zdjecie z podpisem, nie karta: zdjecie samo w sobie
       jest prostokatem, wiec ramka wokol niego niczego nie domyka (decyzja
       Kacpra 21.09). Pomijamy sam kafelek i pojemnik, ktory nie trzyma nic
       poza siatka kafelkow — inaczej rame dostawal `#row-8943a7f1` na `/`. */
    if (e.closest('.material-card, .material-thumb, .materials-grid')) return true;
    if (e.querySelector && e.querySelector('.materials-grid')
        && !e.querySelector('.aks-card, [id^="button-"]')) return true;
    if (e.matches('[id^="section-"]')) return true;                  /* sekcja to nosnik, nie powierzchnia */
    /* Siatka z wlosowa kreska (odstep <= 4 px) to jedna tablica z liniami
       podzialu, a nie rzad kart: /consulting "What you get" ma piec komorek
       rozdzielonych kreska 1 px. Doklejenie kazdej wlasnej ramki i odstepu
       32 px rozbilo tablice na piec pudelek z pasem tla pomiedzy. */
    var rodzic = e.parentElement;
    if (rodzic && rodzic.children.length >= 2) {
      var sr = gcs(rodzic);
      if (sr.display === 'grid' || sr.display === 'flex') {
        var g = parseFloat(sr.gap);
        if (!isNaN(g) && g > 0 && g <= 4) return true;   /* kreska, nie brak odstepu */
      }
    }
    return false;
  }
  function zbierz(root) {
    var l = root.querySelectorAll('div,article,aside,li,form,figure'), out = [];
    for (var i = 0; i < l.length; i++) {
      var e = l[i], r = e.getBoundingClientRect();
      if (r.width < 100 || r.width > 1600) continue;
      if (r.height < 60 || r.height > 1600) continue;                /* powyzej = kontener strony, nie powierzchnia */
      if (pomijamy(e)) continue;
      out.push(e);
    }
    return out;
  }

  /* --- 2. pomiar (po zdjeciu wlasnych klas) --------------------------------- */
  function pomiar(e) {
    var s = gcs(e), r = e.getBoundingClientRect();
    var tlo = s.backgroundColor;
    var maTlo = !przezr(tlo);
    var szer = [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].map(parseFloat);
    var kol = [s.borderTopColor, s.borderRightColor, s.borderBottomColor, s.borderLeftColor];
    var maRamke = s.borderTopStyle !== 'none' && szer[0] > 0 && !przezr(kol[0])
      && szer[1] === szer[0] && szer[2] === szer[0] && szer[3] === szer[0]
      && kol[1] === kol[0] && kol[2] === kol[0] && kol[3] === kol[0];
    var maCien = s.boxShadow !== 'none';
    var podSpodem = e.parentElement ? tloPod(e.parentElement) : null;
    var wlasneTlo = maTlo && tlo !== podSpodem;
    return {
      tlo: maTlo ? tlo : null, podSpodem: podSpodem,
      /* Powierzchnia = element, ktory JUZ byl pudelkiem (pelna ramka albo cien),
         albo taki, ktory udawal pudelko bielą — bo po zamianie bieli na krem
         zniknalby z tla i przestal byc widoczny. Samo tlo z palety (krem na
         kremie, szalwia, Forest) NIE robi pudelka: tak wygladaja pasy sekcji,
         obudowy miniatur i pojemnik FAQ, ktore maja zostac bez ramki. */
      jest: maRamke || maCien || (wlasneTlo && bielSzarosc(tlo)),
      wlasneTlo: wlasneTlo,
      ciemno: lum(maTlo ? tlo : (podSpodem || 'rgb(249,247,241)')) < 0.35,
      maRamke: maRamke, maCien: maCien, w: r.width, h: r.height,
      wyroz: maCien && /0\.0[6-9]|0\.1/.test(s.boxShadow),           /* juz byl wyrozniony */
      wlasneWejscie: s.animationName !== 'none'
        || (/opacity/.test(s.transitionProperty) && parseFloat(s.transitionDuration) >= 0.4)
    };
  }

  /* --- 3. nadanie klas ------------------------------------------------------ */
  function zdejmij(e) { for (var i = 0; i < MOJE.length; i++) e.classList.remove(MOJE[i]); }

  function maWlasneWejscie(e, d) {
    if (d.wlasneWejscie) return true;
    if (e.closest('.ak-anim, .ak-reveal, .ak-book, [class*="pdk-"]')) return true;
    var c = e.className.toString();
    return /\b(rv-in|rv-up|is-in|is-visible|ak-reveal|ak-in)\b/.test(c);
  }

  function klasyfikuj(root) {
    var kand = zbierz(root);
    for (var i = 0; i < kand.length; i++) zdejmij(kand[i]);          /* nie mierzymy siebie */
    var dane = new Array(kand.length);
    for (i = 0; i < kand.length; i++) dane[i] = pomiar(kand[i]);     /* jeden wymuszony przeliczek */

    /* Karta, ktora zawiera inna karte, jest opakowaniem — nie karta. Inaczej
       na stronie glownej wychodzila ramka w ramce: kolumna systeme dostawala
       swoja, a karta kursu w srodku swoja. Warunek jest teraz o zawieraniu,
       nie o proporcji wymiarow: wczesniej wymagalismy, zeby wewnetrzna miala
       85% wysokosci zewnetrznej, a karta kursu ma 70%, miniatura 52%. */
    /* ⚠️ Opakowaniem nie zawsze jest ten ZEWNETRZNY. Karta kursu na stronie
       glownej to `#row-4332dc25 > div[size="4"] > div`: tlo, ramka, cien, hover
       i wejscie ma z arkusza. Pojemnik w jej srodku ma z systeme sam cien.
       Poprzednia wersja pomijala zewnetrzny zawsze, wiec `aks-card` ladowalo na
       tym wewnetrznym i ramki byly dwie — a poniewaz wyrownanie wysokosci
       rozciaga zewnetrzny, pod karta zostawal pusty pas (984 px w 1024 px).
       Rozstrzyga PELNOSC ramy, nie glebokosc: tlo + ramka + cien bije sam cien.
       Przy remisie zostaje wewnetrzny, czyli jak dotad. */
    function pelnosc(d) { return (d.maRamke ? 2 : 0) + (d.wlasneTlo ? 1 : 0) + (d.maCien ? 1 : 0); }
    var pomin = new Array(kand.length);
    for (i = 0; i < kand.length; i++) if (!dane[i].jest) pomin[i] = 1;
    for (i = 0; i < kand.length; i++) {
      if (pomin[i]) continue;
      for (var j = 0; j < kand.length; j++) {
        if (i === j || pomin[j]) continue;
        if (!kand[i].contains(kand[j]) || dane[j].w < dane[i].w * 0.85) continue;
        if (pelnosc(dane[j]) >= pelnosc(dane[i])) { pomin[i] = 1; break; }
        /* ⚠️ Samo odebranie klasy nie wystarcza: pojemnik w karcie kursu ma
           cien z systeme (inline), wiec po zdjeciu ramki nadal rysowal swoja
           krawedz w polowie karty. Przegrany w parze gasi tez wlasna rame. */
        pomin[j] = 1;
        kand[j].classList.add('aks-bezramy');
      }
    }

    for (i = 0; i < kand.length; i++) {
      if (pomin[i]) continue;
      var e = kand[i], d = dane[i], kl = ['aks'];
      if (d.w >= 1000) {                                             /* pas / banda */
        kl.push('aks-panel');
        if (d.w >= 1300) kl.push('aks-bleed');
        if (d.maRamke) kl.push('aks-bd');
        if (d.maCien) kl.push('aks-sh');
      } else {
        kl.push('aks-card');
        if (d.wyroz) kl.push('aks-md');
      }
      if (d.ciemno) kl.push('aks-dark');
      /* Paleta ma dwa jasne tla: Cream na Cream-soft i Cream-soft na Cream.
         Biel jest trzecim, ktorego nie ma w palecie — 29 powierzchni siedzialo
         na niej, glownie na stronach lejka i w `.pdk-section--alt`. */
      if (d.tlo && bielSzarosc(d.tlo)) kl.push(d.podSpodem === CREAM ? 'aks-bg-soft' : 'aks-bg-cream');
      e.classList.add.apply(e.classList, kl);
      if (!e.getAttribute('data-aks-rise') && kl.indexOf('aks-card') > -1 && !maWlasneWejscie(e, d)) {
        e.classList.add('aks-rise');
        e.setAttribute('data-aks-rise', '1');
      }
      e.setAttribute('data-aks', kl.indexOf('aks-card') > -1 ? 'card' : 'panel');
    }
  }

  /* --- 3b. tlo: dwa jasne, nie trzy ---------------------------------------- */
  function tla(root) {
    var l = root.querySelectorAll('div,section,article,aside,main,form,figure'), i;
    for (i = 0; i < l.length; i++) {
      var e = l[i], r = e.getBoundingClientRect();
      if (r.width < 100 || r.height < 60) continue;
      if (e.closest('.akb, button, [id^="button-"], header[type="WebsiteHeader"], nav, .ak-marquee, .marquee')) continue;
      e.classList.remove('aks-bg-cream', 'aks-bg-soft');          /* nie mierzymy siebie */
      var s = gcs(e);
      if (!bielSzarosc(s.backgroundColor)) continue;
      var pod = e.parentElement ? tloPod(e.parentElement) : null;
      e.classList.add('aks', pod === CREAM ? 'aks-bg-soft' : 'aks-bg-cream');
    }
  }

  /* --- 3c. kropki karuzeli --------------------------------------------------- */
  /* Widget karuzeli maluje kropki czysta czernia (poza paleta) i wiesza ich
     pojemnik absolutnie w polowie kolumny tekstowej, wiec leza na tresci
     zamiast pod slajderem.
     ⚠️ Ktora kropka jest aktywna, widac TYLKO po klasie styled-components,
     a ta zmienia sie przy kazdym rebuildzie platformy. Nie wpisujemy jej wiec
     do kodu — zapamietujemy w locie, ZANIM nadpiszemy wyglad (po tym momencie
     wypelnienie czytaloby juz nasze wlasne). */
  function kropki(root) {
    var l = root.querySelectorAll('span'), i, poj = [];
    for (i = 0; i < l.length; i++) {
      var e = l[i], r = e.getBoundingClientRect();
      if (r.width < 6 || r.width > 14 || Math.abs(r.width - r.height) > 2) continue;
      if (parseFloat(gcs(e).borderRadius) < r.width * 0.4) continue;
      var p = e.parentElement;
      if (!p || p.children.length < 3 || p.getAttribute('data-aks-dots')) continue;
      if (poj.indexOf(p) < 0) poj.push(p);
    }
    for (i = 0; i < poj.length; i++) oznaczKropki(poj[i]);
  }
  /* ⚠️ Stanu NIE czytamy z wypelnienia: karuzela zaznacza aktywna kropke
     asynchronicznie, wiec przy pierwszym przebiegu wszystkie bywaja jeszcze
     puste — a po nadaniu naszych klas wypelnienie jest juz nasze i prawdy
     nie da sie odzyskac. Aktywna poznajemy po tym, ze jej klasa widgetu
     wystepuje w grupie TYLKO RAZ; to dziala niezaleznie od momentu i od
     tego, jak klasa sie nazywa po kolejnym rebuildzie platformy. */
  function klasaAktywnej(p) {
    var licz = {}, q, z, kl, k;
    for (q = 0; q < p.children.length; q++) {
      kl = (p.children[q].className || '').toString().split(/\s+/);
      for (z = 0; z < kl.length; z++) {
        if (!kl[z] || kl[z].indexOf('aks-') === 0) continue;
        licz[kl[z]] = (licz[kl[z]] || 0) + 1;
      }
    }
    for (k in licz) if (licz[k] === 1) return k;
    return null;
  }
  function oznaczKropki(p) {
    p.setAttribute('data-aks-dots', '1');
    var d = p.children, j;
    p.classList.add('aks-dots');
    for (j = 0; j < d.length; j++) d[j].classList.add('aks-dot');
    var odswiez = function () {
      var stan = klasaAktywnej(p);
      for (var q = 0; q < p.children.length; q++) {
        var on = stan && (p.children[q].className || '').toString().indexOf(stan) > -1;
        p.children[q].classList.toggle('aks-dot--on', !!on);
      }
    };
    odswiez();
    try { new MutationObserver(odswiez).observe(p, { attributes: true, subtree: true, attributeFilter: ['class'] }); }
    catch (err) { }
  }

  /* --- 4. rzedy: rowne wysokosci, odstep 32, CTA do dolu -------------------- */
  function rzedy(root) {
    var l = root.querySelectorAll('*');
    for (var i = 0; i < l.length; i++) {
      var e = l[i], s = gcs(e);
      if (s.display !== 'grid' && s.display !== 'flex') continue;
      var r = e.getBoundingClientRect(); if (r.width < 200) continue;
      if (e.closest('header[type="WebsiteHeader"], nav, .akb')) continue;

      /* karta bywa o poziom (lub dwa) glebiej: systeme wklada miedzy siatke a
         karte wlasna kolumne. Szukamy wiec w kazdym dziecku pojedynczej karty
         o niemal jego szerokosci i zapamietujemy droge, zeby dala sie rozciagnac. */
      var karty = [], drogi = [];
      for (var k = 0; k < e.children.length; k++) {
        var ch = e.children[k], kt = null;
        if (ch.classList.contains('aks-card')) kt = ch;
        else {
          var w = ch.querySelectorAll('.aks-card');
          if (w.length === 1 && w[0].getBoundingClientRect().width >= ch.getBoundingClientRect().width * 0.9) kt = w[0];
        }
        if (kt) { karty.push(kt); drogi.push(ch); }
      }

      /* ⚠️ Rzad kart to karty o ZBLIZONEJ szerokosci. Na /cc-checkout kolumna
         z opisem (448 px) i kolumna z formularzem (640 px) obie zawieraja karte,
         wiec mechanizm uznal je za rzad i wyrownal wysokosci: opis rozciagnal
         sie do 1649 px i tresc rozlozyla sie na calej wysokosci formularza.
         /pitching-buy tego nie mial, bo do 21.09 nie ladowal naszego JS — czyli
         ujawnilo sie to dopiero po wklejeniu skryptu. Uklad dwoch roznych kolumn
         nie jest rzedem kart. */
      if (karty.length >= 2) {
        var szerD = drogi.map(function (d) { return d.getBoundingClientRect().width; });
        var minD = Math.min.apply(null, szerD), maxD = Math.max.apply(null, szerD);
        if (maxD > 0 && minD / maxD < 0.75) continue;
      }
      if (karty.length >= 2) {
        /* Pojemnik, ktorego dziecmi sa karty, jest ukladem — nie karta.
           Bez tego pojemnik FAQ dostawal ramke dookola rzedu pozycji. */
        e.classList.remove('aks-card', 'aks-md');
        e.classList.add('aks-row');
        /* 32 px tylko tam, gdzie odstep juz byl — wlosowa kreska zostaje kreska */
        var stary = parseFloat(s.gap);
        if (isNaN(stary) || stary >= 8) e.style.setProperty('gap', '32px', 'important');
        for (k = 0; k < karty.length; k++) {
          var kt = karty[k];
          /* rozciagniete dziecko siatki musi przekazac wysokosc az do karty */
          /* wysokosc przekazujemy WRAPPEROM miedzy siatka a karta, nie samej karcie:
             na /materials karta to obudowa miniatury, a rozciagnieta zostawiala
             puste pole pod obrazem (318 px ramki na 288 px obrazu) */
          for (var w2 = kt.parentElement; w2 && w2 !== e; w2 = w2.parentElement) w2.classList.add('aks-fill');
          if (kt.classList.contains('aks-rise')) kt.style.animationDelay = (k * 90) + 'ms';
          var cta = kt.querySelector('.akb, [id^="button-"], [id^="payment-button-"]');
          if (!cta) continue;
          /* ⚠️ Szukamy poziomu, na ktorym CTA MA nad soba rodzenstwo — dopiero
             tam `margin-top:auto` ma co rozepchnac. Dotad rezygnowalismy, gdy
             bezposrednie dziecko karty bylo jedynakiem, a po ujednoliceniu ram
             (21.09) karty kursow wygladaja wlasnie tak: cala tresc siedzi
             w jednym pojemniku. CTA „Join the waitlist" wisialo przez to
             294 px nad dolem karty.
             ⚠️ `margin-top:auto` idzie na element MAJACY rodzenstwo — na jedynaku
             zepchneloby cala tresc na dol (regresja z 28.08). */
          var dz = cta, rodzic = null;
          while (dz.parentElement && dz.parentElement !== kt) {
            if (dz.previousElementSibling) { rodzic = dz.parentElement; break; }
            dz = dz.parentElement;
          }
          if (!rodzic && dz.parentElement === kt && dz.previousElementSibling) rodzic = kt;
          if (!rodzic) continue;
          kt.classList.add('aks-col');
          /* lancuch od karty w dol musi rosnac, inaczej luka ląduje pod pojemnikiem */
          for (var q = rodzic; q && q !== kt; q = q.parentElement) q.classList.add('aks-grow');
          if (rodzic !== kt) rodzic.classList.add('aks-col');
          dz.classList.add('aks-bottom');
        }
      } else if (s.display === 'grid') {
        /* systeme zapisuje rynne jako `normal 20px` (wiersz normal, kolumna 20).
           Poprzednia wersja odrzucala caly zapis i dlatego 20 px zostawalo
           na wszystkich 17 stronach — najczestsze naruszenie skali w serwisie. */
        var g = s.gap || ''; if (!g) continue;
        var czesci = g.split(' ');
        var nowy = czesci.map(function (x) {
          var v = parseFloat(x); return isNaN(v) ? x : snap(v) + 'px';
        }).join(' ');
        if (nowy !== czesci.join(' ')) e.style.setProperty('gap', nowy, 'important');
      }
    }
  }

  /* --- 5. rytm sekcji: 120 -> 128 ------------------------------------------ */
  function sekcje() {
    var szeroko = (window.innerWidth || 1440) >= 900;
    var l = document.querySelectorAll('[id^="section-"], section');
    for (var i = 0; i < l.length; i++) {
      var e = l[i];
      if (!szeroko) {
        if (e.getAttribute('data-aks-pad')) { e.style.removeProperty('padding-top'); e.style.removeProperty('padding-bottom'); e.removeAttribute('data-aks-pad'); }
        continue;
      }
      var s = gcs(e);
      if (parseInt(s.paddingTop, 10) === 120) { e.style.setProperty('padding-top', '128px', 'important'); e.setAttribute('data-aks-pad', '1'); }
      if (parseInt(s.paddingBottom, 10) === 120) { e.style.setProperty('padding-bottom', '128px', 'important'); e.setAttribute('data-aks-pad', '1'); }
    }
  }

  /* --- 6. ruch: dwa czasy, jedna krzywa ------------------------------------
     Dotyczy wylacznie elementow systeme — nasze maja kanon w arkuszu.
     Dominanta w pomiarze to 0.1 s na 671 elementach (sam box-shadow): tak
     krotko, ze zmiany nie widac, wiec przejscie nie spelnia swojej roli. */
  function ruch(root) {
    var l = root.querySelectorAll('*');
    for (var i = 0; i < l.length; i++) {
      var e = l[i];
      if (e.getAttribute('data-aks-ruch')) continue;
      var s = gcs(e);
      if (!s.transitionDuration || s.transitionDuration === '0s') continue;
      var props = s.transitionProperty.split(',');
      var dur = s.transitionDuration.split(',');
      var eas = s.transitionTimingFunction.split(/,(?![^(]*\))/);
      var czasy = [], krzywe = [], trzeba = false;
      for (var k = 0; k < props.length; k++) {
        var prop = (props[k] || props[0] || '').trim();
        var stare = parseFloat(dur[k] !== undefined ? dur[k] : dur[0]) || 0;   /* w sekundach */
        /* dluzsze niz 400 ms to wejscie, a nie reakcja — zostaje 600 ms */
        var cel = stare >= 0.4 ? '600ms' : (RUCH.test(prop) ? '220ms' : '180ms');
        czasy.push(cel); krzywe.push(KRZYWA);
        if (Math.abs(stare - parseFloat(cel) / 1000) > 0.001) trzeba = true;
        if ((eas[k] !== undefined ? eas[k] : eas[0] || '').trim() !== KRZYWA_LICZONA) trzeba = true;
      }
      if (!trzeba) { e.setAttribute('data-aks-ruch', '1'); continue; }
      try {
        e.style.setProperty('transition-duration', czasy.join(', '), 'important');
        e.style.setProperty('transition-timing-function', krzywe.join(', '), 'important');
        e.setAttribute('data-aks-ruch', '1');
      } catch (err) { }
    }
  }



  /* --- 6b. rytm pionowy i kolor eyebrow ------------------------------------
     Pomiar na 16 stronach: eyebrow -> naglowek mial 31 wartosci (od 5 do 250 px),
     naglowek -> tresc 29, naglowek -> rzad kart 9, a sam eyebrow wystepowal
     w 14 kolorach. Ta sama sekcja na dwoch stronach wygladala przez to inaczej.

     Dlaczego JS: odstep nie siedzi na tekscie. systeme opakowuje kazdy blok
     wlasnym <div>, marginesy raz sie skladaja a raz zlepiaja, a naglowek bywa
     o trzy poziomy glebiej niz kontener trzymajacy odstep. Zamiast zerowac
     cala te konstrukcje MIERZYMY rzeczywisty odstep i dokladamy roznice.
     Poprawka jest zbiezna: w kolejnym przebiegu odstep jest juz docelowy,
     roznica wynosi zero i nic sie nie dzieje. */
  var RYTM = {
    eyebrow: 16,     /* pod eyebrow — do naglowka */
    tresc: 48,       /* pod naglowkiem — do tekstu; takze H1 -> lead w hero */
    siatka: 48,      /* pod naglowkiem — do rzedu kart (ta sama wartosc: naglowek
                        oddziela sie tak samo od akapitu jak od kart) */
    nadBlok: 64,     /* nad eyebrow albo naglowkiem, gdy zaczyna kolejny blok W SEKCJI */
    leadCta: 32      /* od akapitu wprowadzajacego do przycisku */
  };
  /* W KARCIE ten sam rytm jest za duzy: 48 pod tytulem i 64 nad podpisem
     rozrywaja mala kompozycje, ktora ma sie czytac jako jedna calosc.
     Skala jest ta sama, tylko o dwa stopnie nizej. */
  var RYTM_KARTA = { eyebrow: 8, tresc: 12, siatka: 24, nadBlok: 24, leadCta: 16 };
  function skala(el) {
    if (el.closest('.aks-card')) return RYTM_KARTA;
    /* ⚠️ Kafelek wideo to JEDNA kompozycja (obraz + tytul + tag), choc od
       21.09 nie jest juz karta — wykluczylismy go z systemu powierzchni, zeby
       zdjac ramke. Bez tego tag pod tytulem dostawal 64 px „nad blokiem"
       i odjezdzal od tytulu: 71 px na /materials przy 49 px na `/`.
       Eyebrow lezy POZA `.materials-grid` (systeme trzyma tytul i tag w osobnym
       bloku), wiec pytamy o wspolny rzad. */
    var w = el, i;
    for (i = 0; i < 8 && w; i++) {
      w = w.parentElement; if (!w) break;
      if (w.querySelector && w.querySelector('.materials-grid')) return RYTM_KARTA;
    }
    return RYTM;
  }

  function blokPo(e) {
    var w = e, i = 0;
    while (w && i++ < 6) {
      var n = w.nextElementSibling;
      while (n) {
        var r = n.getBoundingClientRect();
        if (r.height > 4 && gcs(n).display !== 'none') return n;
        n = n.nextElementSibling;
      }
      w = w.parentElement;
    }
    return null;
  }
  /* Wiersz zawierajacy duza cyfre porzadkowa (112/88 px, sama liczba) jest
     kompozycja dwukolumnowa — rytm nalezy do niej, nie do sekcji. */
  function wRamceKompozycji(e) {
    var w = e.closest ? e.closest('[id^="row-"]') : null; if (!w) return false;
    var l = w.querySelectorAll('[class*="akt-h112"], [class*="akt-h88"]');
    for (var i = 0; i < l.length; i++) if (/^\d{1,2}$/.test((l[i].textContent || '').trim())) return true;
    return false;
  }
  function przytulony(e) {          /* najwyzszy przodek oplywajacy element co do piksela */
    var r = e.getBoundingClientRect(), w = e, i = 0;
    while (w.parentElement && i++ < 4) {
      var pr = w.parentElement.getBoundingClientRect();
      if (Math.abs(pr.top - r.top) > 2 || Math.abs(pr.bottom - r.bottom) > 2) break;
      w = w.parentElement;
    }
    return w;
  }
  function blokPrzed(e) {
    var w = e, i = 0;
    while (w && i++ < 6) {
      var n = w.previousElementSibling;
      while (n) {
        var r = n.getBoundingClientRect();
        if (r.height > 4 && gcs(n).display !== 'none') return n;
        n = n.previousElementSibling;
      }
      w = w.parentElement;
    }
    return null;
  }
  function ustawOdstep(od, docelowy) {
    var nast = blokPo(od); if (!nast) return;
    var a = od.getBoundingClientRect(), b = nast.getBoundingClientRect();
    if (b.top < a.bottom - 2) return;              /* nie sasiaduja pionowo */
    if (Math.abs(b.left - a.left) > 240) return;   /* inna kolumna, nie ten sam watek */
    var roznica = docelowy - (b.top - a.bottom);
    if (Math.abs(roznica) < 3 || Math.abs(roznica) > 200) return;
    var nosnik = przytulony(od);
    /* ⚠️ Element INLINE ignoruje margines pionowy. Naglowki systeme to czesto
       <em>/<span> wewnatrz <p>, ktore nie oplywa ich co do piksela (inny
       wiersz bazowy), wiec `przytulony` zatrzymuje sie na elemencie inline
       i caly rytm szedl w prozne: „August's Brief" mial 2 px na jednej
       stronie, 38 na drugiej i 41 na trzeciej — ten sam blok stopki, trzy
       rozne odstepy, zaleznie od tego, na jakim poziomie skonczylo sie
       wspinanie. Gdy nosnik jest inline, korekte zapisujemy z DRUGIEJ strony:
       marginesem gornym nastepnego bloku, ktory jest zwyklym pojemnikiem. */
    if (gcs(nosnik).display === 'inline') {
      if (gcs(nast).display === 'inline') return;      /* nie ma czego chwycic */
      var majaN = parseFloat(gcs(nast).marginTop) || 0;
      nast.style.setProperty('margin-top', Math.max(0, Math.round(majaN + roznica)) + 'px', 'important');
      return;
    }
    var maja = parseFloat(gcs(nosnik).marginBottom) || 0;
    var chciane = Math.round(maja + roznica);
    nosnik.style.setProperty('margin-bottom', Math.max(0, chciane) + 'px', 'important');
    /* ⚠️ MARGINES NIE SCHODZI PONIZEJ ZERA. Gdy odstep trzeba SKROCIC bardziej,
       niz wynosi wlasny margines nosnika, zapis przycina sie do zera i reszta
       zostaje — a nastepny przebieg liczy dokladnie to samo i znow przycina.
       Zmierzone 22.09 na `/`: „for serious leaders" chcialo -16 px, a „From
       founders" -12 px, w kolko, przy marginesie juz rownym 0. Reszta
       odstepu siedzi po DRUGIEJ stronie — w gornym marginesie nastepnego
       bloku — i stamtad trzeba ja zdjac. */
    if (chciane < 0 && gcs(nast).display !== 'inline') {
      var majaG = parseFloat(gcs(nast).marginTop) || 0;
      nast.style.setProperty('margin-top', Math.max(0, Math.round(majaG + chciane)) + 'px', 'important');
    }
    /* ⚠️ SPRAWDZ, CZY ZAPIS ZADZIALAL. Margines nie zawsze przeklada sie
       na odstep 1:1 — miedzy naglowkiem a nastepnym blokiem stoi zwykle
       owijka sekcji, wiec marginesy sie SKLEJAJA i wygrywa wiekszy z nich.
       Zdarza sie tez, ze uklad w ogole nie reaguje. Zmierzone 22.09:
       „Who it's for" na /about, „Seven parts…" na /pitching-decoded
       i „for serious leaders" na / mialy odstep wiekszy od kanonu
       o 12-26 px MIMO poprawnie policzonej korekty, bo zapis opieral sie
       o prostokaty sprzed przesuniecia zrobionego wczesniej w tym samym
       przebiegu. Jedno domkniecie wystarcza; gdy i ono nie pomoze,
       odstepu nie da sie ustawic marginesem i probowanie dalej tylko
       rozchwialoby uklad. */
    var teraz = nast.getBoundingClientRect().top - od.getBoundingClientRect().bottom;
    var zostalo = docelowy - teraz;
    if (Math.abs(zostalo) < 3 || Math.abs(zostalo) > 200) return;
    var poprawiony = parseFloat(gcs(nosnik).marginBottom) || 0;
    nosnik.style.setProperty('margin-bottom', Math.max(0, Math.round(poprawiony + zostalo)) + 'px', 'important');
  }

  /* Odstep NAD elementem ustawiamy przez margines elementu POPRZEDNIEGO —
     ten sam mechanizm, tylko zaczepiony z drugiej strony. Dotyczy wylacznie
     poczatku kolejnego bloku wewnatrz sekcji: gdy eyebrow albo naglowek
     otwiera sekcje, odstep nad nim daje padding sekcji (128 px) i nie ma
     tam czego poprawiac. */
  /* ⚠️ Jedno zdanie rozbite na dwa elementy NIE jest dwoma blokami. Na stronie
     glownej naglowek „Practical insight / for serious leaders” to dwa <h2>,
     a cytat „Strategy must be lived, / not laminated.” dwa <p>. Regula
     „64 nad blokiem” wchodzila w srodek jednej frazy: 112 px zamiast 48
     w naglowku i 95 px zamiast 31 w cytacie. Kontynuacje poznajemy po tym, ze
     oba wiersze maja ten sam kroj i stopien, a pierwszy nie domyka zdania. */
  function znakTypo(el) {
    var t = el;
    if (!/^H[1-6]$/.test(el.tagName) && !/akt-h/.test((el.className || '').toString())) {
      var w = el.querySelector && el.querySelector('[class*="akt-h"], h1, h2, h3');
      if (w) t = w;
    }
    var s = gcs(t);
    return s.fontSize + '|' + s.fontFamily + '|' + s.fontStyle + '|' + s.fontWeight;
  }
  function taSamaFraza(p, el) {
    if (!p || !el) return false;
    var tp = (p.textContent || '').trim();
    if (!tp || tp.length > 120) return false;        /* akapit, nie wiersz frazy */
    if (/[.!?]$/.test(tp)) return false;             /* zdanie domkniete = nowy blok */
    return znakTypo(p) === znakTypo(el);
  }

  function ustawOdstepNad(el, docelowy) {
    var p = blokPrzed(el); if (!p) return;
    if (taSamaFraza(p, el)) return;                  /* drugi wiersz tej samej frazy */
    if (p.classList && p.classList.contains('akt-eyebrow')) return;   /* para eyebrow+naglowek ma wlasne 16 */
    if (p.querySelector && p.querySelector('.akt-eyebrow')) return;
    /* ⚠️ NAGLOWEK PO NAGLOWKU to takze para, nie dwa bloki. „Instant access:"
       i „€49" w karcie cennika to etykieta i jej cena; odstep miedzy nimi
       rozstrzyga regula „pod naglowkiem" (48), wiec „nad blokiem" (64)
       walczyloby z nia o ten sam odstep i wygrywalaby ta, ktora wykona sie
       druga. Ujawnilo sie to dopiero, gdy cena trafila na skale (54 px)
       i klasyfikator zaczal ja widziec jako naglowek.
       ⚠️ Warunek musi obejmowac OBIE strony. Sam poprzednik nie wystarcza:
       „01" w kartach metody tez jest naglowkiem, a to, co po nim idzie, to
       EYEBROW otwierajacy kolejny blok — tam 24 px „nad blokiem" jest
       poprawne. Pierwsze podejscie pominelo ten przypadek i podnioslo
       kontrole o 7 na czterech stronach. */
    var jestNagl = function (x) {
      return !!(x && x.matches && x.matches('[class*="akt-h"], h1, h2, h3'));
    };
    if (!(el.classList && el.classList.contains('akt-eyebrow')) && jestNagl(el) && jestNagl(p)) return;
    var sek = el.closest('[id^="section-"], section');
    if (!sek || !sek.contains(p)) return;                             /* poprzednik poza sekcja = padding sekcji */
    ustawOdstep(p, docelowy);
  }

  /* Etykieta nad naglowkiem bywa eyebrowem tylko z nazwy: na
     /cross-cultural-playbook „What's inside" ma 16 px, malymi literami i bez
     swiatla, wiec klasyfikator typograficzny (wersaliki + rozstrzelenie) jej
     nie widzial. Rozpoznajemy ja po roli: krotka, bezszeryfowa, w terakocie
     i stoi bezposrednio nad naglowkiem. */
  function eyebrowPoRoli(root) {
    var l = root.querySelectorAll('.akt.akt-sans'), i;
    for (i = 0; i < l.length; i++) {
      var e = l[i];
      if (e.children.length || e.classList.contains('akt-eyebrow')) continue;
      if (pomijamy(e)) continue;
      var t = (e.textContent || '').trim();
      if (!t || /[.!?:]$/.test(t)) continue;
      /* ⚠️ WYROZNIENIE W SRODKU ZDANIA NIE JEST ETYKIETA. Na glownej, w sekcji
         ksiazki (23.09), ostatni punkt listy „How to pitch <b>across
         cultures</b>, with…" ma pod soba dwa przyciski — sciezka `listaPod`
         (ciemne tlo + >=2 linki ponizej) robila z pogrubienia eyebrow 11 px
         wersalikami i dokladala 64 px nad nim. Etykieta stoi SAMA: jesli
         rodzic ma poza nia jeszcze tekst, to jest fragment zdania. */
      var rodzicT = e.parentElement ? (e.parentElement.textContent || '').trim() : '';
      if (rodzicT.length > t.length + 1 && gcs(e).display === 'inline') continue;
      /* ⚠️ Linia META nad H1 tez jest eyebrowem hero, choc jest dluzsza niz
         etykieta sekcji. Na /cultural-communication „A practical course ·
         Japan & U.S. negotiation · 40 years in practice" ma 72 znaki
         i 13 slow, wiec limit 34/5 ja odsiewal — stala 12 px, waga 400,
         malymi literami, podczas gdy ta sama linia na /webinar („Free live
         webinar") jest kanonicznym eyebrowem 11/500 wersalikami.
         Luzniejszy limit obowiazuje WYLACZNIE nad H1: reszta warunkow
         (bezszeryfowy, <=17 px, terakota albo ciemne tlo, bez kropki na
         koncu) zostaje bez zmian, wiec akapit wprowadzajacy pod naglowkiem
         nadal sie nie lapie. */
      var n0 = blokPo(e);
      var nadH1 = !!(n0 && ((n0.matches && n0.matches('h1')) || (n0.querySelector && n0.querySelector('h1'))));
      if (t.length > (nadH1 ? 80 : 34) || t.split(/\s+/).length > (nadH1 ? 14 : 5)) continue;
      var s = gcs(e);
      if (parseFloat(s.fontSize) > 17) continue;
      /* ⚠️ Na ciemnym pasie etykieta bywa kremowa, nie terakotowa — kanon ma
         dla niej wariant `--dark`. Warunek na sam kolor terakoty odsiewal
         naglowki kolumn w stopce /blog. */
      var terakota = /^rgb\(154, 88, 50\)$|^rgb\(180, 106, 60\)$|^rgb\(217, 164, 122\)$/.test(s.color);
      var podEt = tloPod(e.parentElement || e);
      if (!terakota && !(podEt && lum(podEt) < 0.35)) continue;
      var n = blokPo(e); if (!n) continue;
      var szukajNagl = function (x) {
        return (x.matches && x.matches('[class*="akt-h"]')) ? x
             : (x.querySelector && x.querySelector('[class*="akt-h"]'));
      };
      var h = szukajNagl(n);
      /* ⚠️ PUSTY POJEMNIK MIEDZY ETYKIETA A NAGLOWKIEM. systeme wstawia
         w hero stron „thank you" dystansownik: <div> bez tekstu, ale
         z wysokoscia, wiec `blokPo` zatrzymuje sie na nim i pytanie „czy
         ta etykieta zapowiada naglowek" wychodzi na „nie".
         Tak bylo z „You're in" na /cc-playbook-thanks i /webinar-confirmed:
         stalo 16 px/400 malymi literami obok „Going deeper" i „While you
         wait", ktore maja naglowek od razu pod soba i lapaly sie normalnie.
         Pusty pojemnik nie jest trescia, ktora cos zapowiada — przeskakujemy
         go (najwyzej dwa razy) i pytamy o blok z TRESCIA.
         ⚠️ Nie mierzymy tu odleglosci od etykiety. Pierwsza wersja odcinala
         na 140 px i dzialala na /webinar-confirmed, ale nie na
         /cc-playbook-thanks, gdzie ten sam dystansownik ma 72 px i naglowek
         wypada 164 px nizej. Dystansownik to UKLAD, nie tresc — mierzenie
         przez niego mierzy grubosc pustki. Zamiast tego wymagamy, zeby
         naglowek lezal w TEJ SAMEJ sekcji co etykieta (warunek nizej, `sekE`),
         a przeskok ograniczamy do dwoch pustych blokow. */
      var przeskoki = 0;
      var sekcjaEt = e.closest('[id^="section-"], section, footer, [id^="websitefooter"]');
      while (!h && n && !(n.textContent || '').trim() && przeskoki++ < 2) {
        var dalej = blokPo(n); if (!dalej) break;
        if (sekcjaEt && !sekcjaEt.contains(dalej)) break;
        n = dalej; h = szukajNagl(n);
      }
      /* ⚠️ Etykieta kolumny w stopce zapowiada LISTE LINKOW, nie naglowek.
         Na /blog „Academy", „Work with August" i „Connect" staly przez to
         12 px waga 400 bez wersalikow, a na `/` te same etykiety sa
         wersalikami 11/500 w AKHaas. Ta sama rola, ten sam stopien. */
      /* ⚠️ Lista musi byc TA SAMA kompozycja, nie kolejna sekcja: na /about
         podpisy pod liczbami („companies & institutions engaged") lezą na
         ciemnym pasie, a `blokPo` wychodzilo z nich do nastepnej sekcji
         z linkami i robilo z podpisu etykiete. */
      var sekE = e.closest('[id^="section-"], section, footer, [id^="websitefooter"]');
      var odstepDoListy = n.getBoundingClientRect().top - e.getBoundingClientRect().bottom;
      var listaPod = !h && !e.closest('a')
        && n.querySelectorAll && n.querySelectorAll('a').length >= 2
        && odstepDoListy >= 0 && odstepDoListy <= 48
        && sekE && sekE.contains(n);
      if (!h && !listaPod) continue;
      /* ⚠️ ETYKIETA NIE JEST LINKIEM. Warunek nizej przepuszcza wszystko,
         co jest terakotowe — a od 2026-09-22 terakote maja takze linki
         w tresci wpisow blogowych (blog-post.css, regula 4). Bez tego
         wykluczenia link „ask about advisory work" na
         /blog/high-context-vs-low-context-culture dostawal `akt-eyebrow`:
         11 px wersalikami w srodku zdania, a kontrola mierzyla mu potem
         rytm eyebrow i zglaszala 52 px zamiast 16. Klasyfikator ma nie
         reagowac na kolor, ktory sami nalozylismy — sciezka `listaPod`
         ma to samo wykluczenie od poczatku. */
      if (e.closest('a')) continue;
      /* ⚠️ Kremowy kolor dopuszczamy WYLACZNIE dla etykiety kolumny. Inaczej
         podpisy pod liczbami na ciemnym pasie /about („companies & institutions
         engaged") tez staja sie wersalikami 11/500 — a to podpisy, nie etykiety. */
      if (!terakota && !listaPod) continue;
      var k = e.className.split(/\s+/);
      for (var j = 0; j < k.length; j++) if (/^akt-t\d/.test(k[j])) e.classList.remove(k[j]);
      e.classList.add('akt-eyebrow');
    }
    /* ⚠️ Tag stojacy OBOK eyebrow tez jest eyebrowem. Etykiete rozpoznajemy po
       tym, ze pod nia stoi naglowek — a karta wpisu na /blog ma DWA tagi
       („Pitching | Cultural Communication"). Drugi ma pod soba tytul wpisu
       i przechodzi; pierwszy ma pod soba tylko drugi tag i wypadal, wiec stal
       12 px waga 400 malymi literami obok wersalikow 11/500. Ta sama rola,
       ten sam stopien. */
    var sas = root.querySelectorAll('a.akt-eyebrow'), si, sk, kier = ['previousElementSibling', 'nextElementSibling'];
    for (si = 0; si < sas.length; si++) {
      for (sk = 0; sk < kier.length; sk++) {
        var sib = sas[si][kier[sk]];
        if (!sib || sib.tagName !== 'A' || !sib.classList.contains('akt')) continue;
        if (sib.classList.contains('akt-eyebrow')) continue;
        var kk = sib.className.split(/\s+/);
        for (var kj = 0; kj < kk.length; kj++) if (/^akt-(t\d|w\d)/.test(kk[kj])) sib.classList.remove(kk[kj]);
        sib.classList.add('akt-eyebrow');
      }
    }
  }

  /* Cytat wyrozniony to nie naglowek, choc klasyfikator typograficzny widzi
     go tak samo: szeryfowy, duzy, kursywa. Zmierzone trzy traktowania na
     trzech stronach — 24/1.30 Forest do lewej, 24/1.35 Forest na srodku
     i 21/1.35 Ink 72% do lewej. Kanon: 24/1.30, Forest, kursywa. */
  function cytaty(root) {
    var l = root.querySelectorAll('.akt.akt-serif'), i;
    for (i = 0; i < l.length; i++) {
      var e = l[i];
      if (e.children.length || e.classList.contains('akt-quote')) continue;
      if (pomijamy(e)) continue;
      var s = gcs(e);
      if (s.fontStyle !== 'italic') continue;
      var t = (e.textContent || '').trim();
      if (t.length < 40) continue;
      if (!(t.length > 60 || /^["“„«]/.test(t))) continue;
      var k = e.className.split(/\s+/);
      for (var j = 0; j < k.length; j++) if (/^akt-h\d/.test(k[j])) e.classList.remove(k[j]);
      e.classList.add('akt-quote');
    }
  }

  /* Ozdobna cyfra porzadkowa (01, 02, 03) wystepowala w dwoch swiatach:
     na /consulting i /cross-cultural-playbook jako kursywa Caslona w terakocie,
     a na /pitching-home, /blueprint i /pitch-diagnostic jako bezszeryfowa 49 px
     waga 500 — stopien, ktorego skala w ogole nie zna. Kanon idzie za tym
     pierwszym: to znak, nie tekst, wiec Caslon. */
  function cyfry(root) {
    var l = root.querySelectorAll('.akt.akt-sans'), i;
    for (i = 0; i < l.length; i++) {
      var e = l[i];
      if (e.children.length || e.classList.contains('akt-numeral')) continue;
      if (pomijamy(e)) continue;
      var t = (e.textContent || '').trim();
      if (!/^\d{1,2}$/.test(t)) continue;
      var fs = parseFloat(gcs(e).fontSize);
      if (fs < 30 || fs > 60) continue;
      var k = e.className.split(/\s+/);
      for (var j = 0; j < k.length; j++) if (/^akt-(t|h|w)\d/.test(k[j])) e.classList.remove(k[j]);
      e.classList.remove('akt-sans');
      e.classList.add('akt-serif', 'akt-numeral');
    }
  }

  function rytm(root) {
    eyebrowPoRoli(root);
    cytaty(root);
    cyfry(root);
    var l = root.querySelectorAll('.akt-eyebrow'), i;
    for (i = 0; i < l.length; i++) {
      var e = l[i];
      /* etykieta nad paskiem logotypow tez jest eyebrowem — `pomijamy` odsiewa
         marquee przed klasyfikacja powierzchni, ale kolor obowiazuje i tam */
      if (e.getBoundingClientRect().height < 4) continue;
      if (pomijamy(e) && !e.closest('.ak-marquee, .marquee, [class*="mq__"], [class*="marquee"]')) continue;
      /* kolor: terakota na jasnym, jasniejszy odcien na ciemnym — dwa, nie czternascie */
      /* ⚠️ Tlo liczymy od SAMEGO elementu, nie od rodzica: eyebrow bywa
         plakietka z wlasnym tlem. Etykieta „A5 · 142 PAGES" na
         /pitching-decoded siedzi na terakotowej plakietce i po pomiarze
         tla rodzica dostawala terakote na terakocie — czyli znikala. */
      /* ⚠️ PODPIS W PASKU STATYSTYK TO NIE EYEBROW SEKCJI.
         `.pdk-spec` na /pitching-decoded to `<b>14</b><span>Chapters</span>`,
         czyli jedna kompozycja: liczba i jej podpis. `<span>` jest wersalikowy
         i 11-12 px, wiec klasyfikator robi z niego eyebrow, a ta petla robila
         mu potem DWIE rzeczy naraz i obie psuly pasek:
           1. `ustawOdstepNad(e, nadBlok)` wpisywalo poprzednikowi, czyli
              LICZBIE, `margin-bottom: 56px !important` — zmierzone 22.09 na
              wszystkich pieciu pozycjach. Arkusz bloku daje tam 9 px.
           2. kolor eyebrow na ciemnym to `#D9A47A`, czyli DOKLADNIE ten sam
              kolor co liczba — pasek tracil hierarchie i czytal sie jako
              dziesiec rownorzednych napisow zamiast pieciu par.
         Rytm i kolor tej kompozycji naleza do jej wlasnego arkusza. */
      if (e.closest('.pdk-spec, [class*="-spec"], [class*="-stat"]')) continue;
      /* ⚠️ WIERSZ Z DUZA CYFRA PORZADKOWA TO ZAMKNIETA KOMPOZYCJA. Sekcja
         Framework na `/`: po lewej „01" w 112 px i naglowek, po prawej
         etykieta przypieta do gory wiersza oraz akapit wyrownany do tego
         naglowka. Odstep etykieta->akapit (212 px, w trzecim wierszu 174)
         jest wynikiem WYROWNANIA KOLUMN, nie rytmu. Silnik probowal go
         sciagnac do 16 px, czyli wpisac margines -196 px; `ustawOdstep`
         przycina do zera, wiec efektem byl margines 0 na elemencie, ktory
         wczesniej mial swoj wlasny. ⭐ Decyzja Kacpra 22.09: uklad zostaje.
         Ta sama regula siedzi w kontrola.cjs (`wRamce`). */
      if (wRamceKompozycji(e)) continue;
      var wlasne = gcs(e).backgroundColor;
      var pod = przezr(wlasne) ? tloPod(e.parentElement || e) : wlasne;
      var m = (pod || '').match(/\d+/g);
      var terakotowe = m && +m[0] > +m[1] && +m[1] > +m[2] && (+m[0] - +m[2]) > 40;
      var ciemno = pod && lum(pod) < 0.35;
      var kolor = terakotowe ? '#F9F7F1' : (ciemno ? '#D9A47A' : '#9A5832');
      e.classList.add(ciemno ? 'akt-eyebrow--dark' : 'akt-eyebrow--light');
      /* Kolor idzie inline: 19 eyebrow na czterech stronach malowala regula
         z ID (Forest), a ID przebija dowolna liczbe klas takze przy
         `!important`. Styl inline z priorytetem wygrywa z jednym i drugim. */
      try { e.style.setProperty('color', kolor, 'important'); } catch (err) { }
      var R = skala(e);
      ustawOdstepNad(e, R.nadBlok);
      ustawOdstep(e, R.eyebrow);
    }
    /* ⚠️ Takze gole `h1`/`h2`: klasyfikator typograficzny tyka tylko liscie
       tekstowe, wiec naglowek, ktory ma w srodku `<span>`, zostaje bez klasy
       `akt-h*`. Tak jest z „About August Kjerland." na /cultural-communication
       — i wlasnie dlatego rytm oraz wyrownanie go omijaly. */
    l = root.querySelectorAll('[class*="akt-h"], h1, h2, h3');
    for (i = 0; i < l.length; i++) {
      var h = l[i];
      if (pomijamy(h) || h.getBoundingClientRect().height < 10) continue;
      /* ⚠️ CYTAT Z OPINII TO NIE NAGLOWEK SEKCJI.
         Opinia jest skladana w kanonie jako 21/serif, czyli dokladnie tak jak
         najnizszy stopien naglowkowy, wiec klasyfikator nadaje jej `akt-h21`
         i ta petla traktowala ja jak naglowek: brala wyrownanie z eyebrow
         sekcji („WHAT PARTICIPANTS SAY" stoi na srodku) i wysrodkowywala tekst
         cytatu. Zmierzone 22.09 na /pitching-home: TRZY z pieciu cytatow
         dostaly `text-align: center !important` inline, dwa zostaly do lewej,
         bo o reszcie decydowal przypadkowy ksztalt lamania. Na `/` opinie sa
         do lewej i tak ma byc wszedzie.
         Wczesniej problem nie wychodzil tylko dlatego, ze opinie na
         /pitching-home byly karta i wypadaly z tej petli inna droga. */
      if (h.closest('[class*="tcard"], blockquote, figure[class*="quote"]')) continue;
      /* ⚠️ LICZBA W PASKU STATYSTYK TO NIE NAGLOWEK SEKCJI.
         `.pdk-spec` na /pitching-decoded to `<b>14</b><span>Chapters</span>` —
         jedna kompozycja. Klasyfikator widzi 36/serif i robi z tego naglowek,
         a `<span>` jest wersalikowym eyebrow, wiec petla uznawala, ze zaczyna
         sie NOWY BLOK i wstawiala `nadBlok`. Zmierzone: miedzy „14" a „CHAPTERS"
         bylo **64 px** zamiast 9, ktore ustawia arkusz bloku. Caly pasek
         rozjezdzal sie na pol ekranu i liczby przestawaly sie wiazac
         z podpisami. Rytm tej kompozycji nalezy do jej wlasnego arkusza. */
      if (h.closest('.pdk-spec, [class*="-spec"], [class*="-stat"]')) continue;
      var Rh = skala(h);
      /* ⚠️ Naglowek na NAJNIZSZYCH stopniach szeryfowych (21/24) nie otwiera
         sekcji — jest podpisem wewnatrz kompozycji. „Entrepreneurship.
         Decoded." pod logotypem w stopce zapowiada wlasny biogram, tak samo
         jak tytul karty zapowiada jej tresc. Rytm sekcji (48) odrywa go od
         tego, co zapowiada, i zostawia zawieszony miedzy logotypem a tekstem.
         Ta sama zasada co przy kartach: kompozycja ma sie czytac jako calosc,
         wiec rytm schodzi o dwa stopnie. Ta sama regula siedzi w kontrola.cjs. */
      if (Math.round(parseFloat(gcs(h).fontSize)) <= 24) Rh = RYTM_KARTA;
      ustawOdstepNad(h, Rh.nadBlok);
      /* WYROWNANIE. Eyebrow i naglowek to jedna para — musza stac na tej samej
         osi. Na /cultural-communication „ABOUT" zaczynalo sie na 732 px, a
         „About August Kjerland." na 815, bo naglowek byl wysrodkowany w swojej
         kolumnie, a eyebrow nie.
         ⚠️ Nie da sie tego rozstrzygnac po `text-align`: eyebrow „ABOUT" ma
         `center`, ale jego pudelko ma 46 px szerokosci, wiec wyglada na
         dosuniety do lewej. Rozstrzyga GEOMETRIA zakresu tekstu: jesli srodki
         sie zgadzaja — obie rzeczy sa wysrodkowane i nie ma co poprawiac;
         jesli zgadzaja sie lewe krawedzie — obie sa do lewej; jesli zadne,
         naglowek idzie za eyebrowem. */
      var zakres = function (el) {
        try { var rg = el.ownerDocument.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); }
        catch (err) { return el.getBoundingClientRect(); }
      };
      var rh2 = h.getBoundingClientRect();
      var ebNad = null, ebs = (h.closest('[id^="section-"], section') || document).querySelectorAll('.akt-eyebrow');
      for (var q = 0; q < ebs.length; q++) {
        var rb = ebs[q].getBoundingClientRect();
        if (rb.bottom <= rh2.top + 4 && rh2.top - rb.bottom < 120 && rb.height > 4) ebNad = ebs[q];
      }
      if (ebNad) {
        var ze = zakres(ebNad), zh = zakres(h);
        var srodkiZgodne = Math.abs((ze.left + ze.width / 2) - (zh.left + zh.width / 2)) <= 8;
        var lewaZgodna = Math.abs(ze.left - zh.left) <= 8;
        if (!srodkiZgodne && !lewaZgodna) {
          var pudloE = ebNad.getBoundingClientRect(), doLewej;
          if (Math.abs(ze.width - pudloE.width) <= 2) {
            /* ⚠️ Eyebrow bywa `inline-block` — wtedy pudelko przykleja sie do
               tekstu i pytanie „czy tekst stoi przy lewej krawedzi pudelka"
               ZAWSZE odpowiada „tak", niezaleznie od prawdy. Tak sa zbudowane
               wszystkie trzy eyebrow w kartach kursow na `/`, przez co dwa
               z trzech tytulow dostawaly inline `left` obok wysrodkowanej
               reszty karty. Przy takim eyebrow pyta sie KONTENER. */
            var kont = ebNad.parentElement ? ebNad.parentElement.getBoundingClientRect() : pudloE;
            var srodkiK = Math.abs((pudloE.left + pudloE.width / 2) - (kont.left + kont.width / 2)) <= 8;
            doLewej = !srodkiK && Math.abs(pudloE.left - kont.left) <= 12;
            /* ⚠️ Eyebrow nie rozstrzyga sam. Na /pitching-decoded „Mindset"
               i „Mastery" maja wysrodkowany eyebrow, ale tekst pod naglowkiem
               stoi do lewej — wysrodkowanie naglowka rozjechaloby go z trescia,
               ktora zapowiada. Tekst pod spodem ma glos rozstrzygajacy. */
            var podN = blokPo(h);
            if (!doLewej && podN) {
              var zp = zakres(podN), pp = podN.getBoundingClientRect();
              var podSrodek = Math.abs((zp.left + zp.width / 2) - (pp.left + pp.width / 2)) <= 8;
              var podLewa = Math.abs(zp.left - pp.left) <= 8;
              if (!podSrodek && podLewa) doLewej = true;
            }
          } else {
            doLewej = Math.abs(ze.left - pudloE.left) <= 8;
          }
          try { h.style.setProperty('text-align', doLewej ? 'left' : 'center', 'important'); } catch (err) { }
        }
      }
      var nast = blokPo(h); if (!nast) continue;
      if (taSamaFraza(h, nast)) continue;            /* „Practical insight / for serious
                                                        leaders” to jeden naglowek w dwoch
                                                        wierszach — 48 rozrywalo go na dwa */
      var kart = nast.querySelectorAll ? nast.querySelectorAll('.aks-card').length : 0;
      /* ⚠️ GDY PO NAGLOWKU ZACZYNA SIE NOWY BLOK, rozstrzyga „nad blokiem",
         nie „pod naglowkiem". Kontroler mial te regule od poczatku
         (`nowyBlok` w kontrola.cjs), pętla naglowkow w JS jej NIE miala
         i bezwarunkowo ustawiala `tresc` — czyli nadpisywala to, co chwile
         wczesniej ustawil `ustawOdstepNad` od strony eyebrowa. Dwie reguly
         o ten sam odstep, wygrywala ta wykonana pozniej.
         Ujawnilo sie na kartach metody w bloku /pitching-home: „01" i podpis
         „STRUCTURED" mialy 12 px zamiast 24 na trzech stronach naraz. */
      var nowyBlok = (nast.classList && nast.classList.contains('akt-eyebrow')) ||
        (nast.querySelector && !!nast.querySelector('.akt-eyebrow'));
      /* ⚠️ Sprawdzone OBA podejscia, kontrola 22 stron rozstrzygnela:
         ustawienie `nadBlok` tutaj daje 82 naruszenia, samo POMINIECIE tego
         odstepu (zostawienie go regule „nad blokiem") daje 98, a stan
         wyjsciowy z bezwarunkowym `tresc` dawal 109. Wlasciwe jest wiec
         ustawienie celu, nie zejscie z drogi.
         ⚠️ Cena: na trzech stronach z wlasnymi arkuszami (/about `.akb-h2`,
         /consulting `.akc-`, /pitching-decoded `.pdk-h2`) odstep urosl o ok.
         16 px (70 -> 86), bo JS i kontroler mierza tam od roznych elementow
         i zostaje staly offset ~22 px. Do osobnego podejscia. */
      ustawOdstep(h, nowyBlok ? Rh.nadBlok : (kart >= 2 ? Rh.siatka : Rh.tresc));
    }
    /* Eyebrow dziedziczy wyrownanie po naglowku, ktory zapowiada — przebieg
       osobny i na koncu, bo naglowki dostaja swoje wyrownanie dopiero w petli
       wyzej. Na /cross-cultural-playbook „WHAT'S INSIDE" stalo na srodku nad
       naglowkiem dosunietym do lewej. */
    l = root.querySelectorAll('.akt-eyebrow');
    for (i = 0; i < l.length; i++) {
      var eb = l[i];
      if (eb.getBoundingClientRect().height < 4) continue;
      var po = blokPo(eb); if (!po) continue;
      var nag = (po.matches && po.matches('[class*="akt-h"], h1, h2, h3')) ? po : (po.querySelector && po.querySelector('[class*="akt-h"], h1, h2, h3'));
      if (!nag) continue;
      var an = gcs(nag).textAlign;
      if (gcs(eb).textAlign !== an)
        try { eb.style.setProperty('text-align', an, 'important'); } catch (err) { }
    }

    /* ⚠️ KARTY W JEDNYM RZEDZIE DECYDUJA WSPOLNIE. Wyrownanie wyzej pyta
       KAZDY naglowek osobno o jego wlasna geometrie, a w karcie geometria
       zalezy od dlugosci tekstu: „Mindset" miesci sie w jednym wierszu
       i wychodzi na lewa krawedz, „Preparation" lamie sie inaczej i
       wygladalo na wysrodkowane. Efekt: w jednym rzedzie kart czesc
       tytulow do lewej, czesc na srodku. Zgloszone 23.09 na
       /pitching-decoded (.pdk-part, .pdk-case) — i wystepowalo tam
       ZANIM dolozylismy domykanie rytmu, wiec to blad heurystyki,
       nie przebiegow.
       Karty to jeden obiekt powtorzony, wiec decyzje podejmujemy raz na
       rzad i narzucamy wszystkim: wygrywa wariant czestszy, a przy remisie
       lewa, bo tak stoi tresc pod spodem. */
    (function ujednolicKarty() {
      /* ⚠️ W KARCIE ETYKIETA, TYTUL I TRESC TO JEDNA KOMPOZYCJA — maja stac
         na jednej osi. Wyrownanie wyzej pyta KAZDY element osobno o jego
         wlasna geometrie, a ta w karcie zalezy od dlugosci tekstu: w jednym
         rzedzie `.pdk-part` „Part one" i „Part four" wychodzily do lewej,
         a „Part two" i „Part three" na srodek — razem z tytulami pod nimi.
         Zgloszone 23.09 na /pitching-decoded; wystepowalo tam ZANIM
         dolozylismy domykanie rytmu, wiec to blad heurystyki, nie przebiegow.

         ⚠️ Punktem odniesienia jest AKAPIT, nie etykieta. Etykieta bywa sama
         przestawiona przez te sama heurystyke (zmierzone: `.akt-eyebrow`
         dostawal inline `text-align: center`), wiec isc za nia znaczy
         powielic blad. Akapitu silnik nie rusza, a karta i tak ma
         `text-align: left`. */
      var karty = root.querySelectorAll('.aks-card, .pdk-part, .pdk-case, .pdk-numcard');
      for (var k = 0; k < karty.length; k++) {
        var c = karty[k];
        var h = c.querySelector('h3, [class*="akt-h"], .akt-serif');
        var eb = c.querySelector('.akt-eyebrow');
        if (!h && !eb) continue;
        var ref = null, pp = c.querySelectorAll('p, .akt-sans');
        for (var q = 0; q < pp.length; q++) {
          var kand = pp[q];
          if (kand === h || kand === eb) continue;
          if (h && h.contains(kand)) continue;
          if (eb && eb.contains(kand)) continue;
          if ((kand.textContent || '').trim().length < 12) continue;
          ref = kand; break;
        }
        var cel = gcs(ref || c).textAlign;
        if (cel === 'start' || cel === 'justify' || !cel) cel = 'left';
        if (cel !== 'left' && cel !== 'center' && cel !== 'right') continue;
        [h, eb].forEach(function (el) {
          if (!el || gcs(el).textAlign === cel) return;
          try { el.style.setProperty('text-align', cel, 'important'); } catch (e2) { }
        });
      }
    })();

    /* akapit wprowadzajacy -> przycisk: w hero mierzylo sie od 30 do 1036 px */
    l = root.querySelectorAll('.akt.akt-t20');
    for (i = 0; i < l.length; i++) {
      var t = l[i];
      if (pomijamy(t) || t.getBoundingClientRect().height < 10) continue;
      var n2 = blokPo(t); if (!n2) continue;
      if (!(n2.classList && n2.classList.contains('akb')) && !(n2.querySelector && n2.querySelector('.akb'))) continue;
      ustawOdstep(t, skala(t).leadCta);
    }
  }

  /* --- 6c. kolory tekstu spoza palety --------------------------------------
     Kontrola zgodnosci znalazla 188 wystapien w kolorach, ktorych paleta nie
     zna: dwa odcienie Cream w stopce, jasna terakota #B46A3C, czysta biel,
     dwie „ciepłe terakoty" na ciemnym, Ink 50% i szary #6E6C68 z motywu
     systeme. Mapa jest jawna, nie liczona — kazdy z tych kolorow ma jeden
     oczywisty odpowiednik w palecie i lepiej to zapisac wprost. */
  var MAPA_KOLOROW = {
    'rgba(249, 247, 241, 0.7)': 'cream80', 'rgba(249, 247, 241, 0.72)': 'cream80',
    'rgba(249, 247, 241, 0.82)': 'cream80', 'rgba(243, 240, 231, 0.8)': 'cream80',
    'rgba(249, 247, 241, 0.68)': 'cream80', 'rgba(249, 247, 241, 0.78)': 'cream80',
    /* 21.09: lead pod H1 na /cultural-communication */
    'rgba(249, 247, 241, 0.86)': 'cream80',
    'rgb(255, 255, 255)': 'cream', 'rgb(243, 240, 231)': 'cream',
    /* 21.09: prawie-biel z edytora systeme — H1 na /cc-playbook-thanks
       i /cc-thanks. Kolor siedzi INLINE, wiec zadna regula arkusza go nie
       zdejmie; klasa `aks-kolor-*` maluje z `!important` i wygrywa. */
    'rgb(245, 242, 242)': 'cream',
    /* 21.09: czysta czern. 27.08 zamienilismy 218 takich miejsc w arkuszach,
       ale H2 „The PDF is the map…" na /cc-playbook-thanks nie mial ZADNEJ
       reguly koloru i bral czern domyslna przegladarki. */
    'rgb(0, 0, 0)': 'ink',
    /* 21.09: dwie prawie-czernie z motywu systeme, znalezione dopiero po
       dopisaniu do kontroli stron podziekowan z lejka Pitching (/thanks
       i /thanks-2892c7f5). Obie sa o wlos od Ink i obie siedza w TEKSCIE. */
    'rgb(26, 27, 30)': 'ink', 'rgb(46, 43, 41)': 'ink',
    'rgb(180, 106, 60)': 'terra', 'rgb(228, 182, 138)': 'terra-jasna',
    'rgb(214, 154, 110)': 'terra-jasna',
    'rgba(45, 45, 45, 0.5)': 'ink62', 'rgb(110, 108, 104)': 'ink72', 'rgb(90, 90, 90)': 'ink72'
  };
  function kolory(root) {
    var l = root.querySelectorAll('.akt'), i;
    for (i = 0; i < l.length; i++) {
      var e = l[i];
      if (e.children.length || !(e.textContent || '').trim()) continue;
      if (e.getAttribute('data-aks-kolor')) continue;
      if (pomijamy(e)) continue;
      var cel = MAPA_KOLOROW[gcs(e).color];
      if (!cel) continue;
      e.classList.add('aks-kolor-' + cel);
      e.setAttribute('data-aks-kolor', cel);
    }
  }

  /* --- 7. wejscie przy przewijaniu -----------------------------------------
     Detekcja przez scroll, nie IntersectionObserver: IO nie odpalal dla
     wezlow systeme przy poprzednim podejsciu (patrz initReveal wyzej). */
  var czekaja = [];
  function odsloniec(el) {
    el.classList.add('aks-in');
    var op = parseFloat((el.style.animationDelay || '0').replace(/[^\d.]/g, '')) || 0;
    setTimeout(function () { el.classList.remove('aks-rise', 'aks-in'); el.classList.add('aks-done'); }, 700 + op);
  }
  function zbierzWejscia(root) {
    var l = root.querySelectorAll('.aks-rise:not(.aks-in)');
    for (var i = 0; i < l.length; i++) if (czekaja.indexOf(l[i]) < 0) czekaja.push(l[i]);
  }
  function odsloniecWidoczne() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    for (var k = czekaja.length - 1; k >= 0; k--) {
      var r = czekaja[k].getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) { odsloniec(czekaja[k]); czekaja.splice(k, 1); }
    }
  }
  var tyka = false;
  function naScroll() {
    if (tyka) return; tyka = true;
    window.requestAnimationFrame(function () { odsloniecWidoczne(); tyka = false; });
  }

  /* --- przebieg ------------------------------------------------------------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function dokumenty() {
    var d = [document], l = document.querySelectorAll('iframe');
    for (var i = 0; i < l.length; i++) { try { if (l[i].contentDocument && l[i].contentDocument.body) d.push(l[i].contentDocument); } catch (e) { } }
    return d;
  }
  /* ⚠️ `pozno` = przebieg domykajacy, 4 s po wejsciu. Robi wszystko poza
     jedna rzecza, ktorej o tej porze robic NIE WOLNO: nie zbiera od nowa
     wejsc. Czytelnik juz patrzy na strone, a ponowne zebranie dawalo
     „animacje raz sa, raz nie" — zgloszone 23.09.
     Reszte (powierzchnie, rytm sekcji, odstepy, wyrownanie) robi normalnie
     i wlasnie po nia ten przebieg istnieje: bez niego /about wracalo
     z 0 na 4 naruszenia, a /pitching-home z 0 na 3. Wyrownanie MUSI sie
     powtarzac razem z odstepami — zmienia lamanie tekstu, a wiec wysokosci,
     a wiec odstepy. */
  function przebieg(pozno) {
    try {
      var docs = dokumenty();
      for (var i = 0; i < docs.length; i++) { klasyfikuj(docs[i]); tla(docs[i]); kropki(docs[i]); rzedy(docs[i]); ruch(docs[i]); }
      for (i = 0; i < docs.length; i++) { kolory(docs[i]); rytm(docs[i]); }   /* na koncu: rytm potrzebuje ulozonego ukladu */
      /* ⚠️ RYTM MUSI SIE ZBIEC, JEDEN PRZEBIEG NIE WYSTARCZY. Korekty w obrebie
         jednego przebiegu unieważniają się nawzajem: `ustawOdstepNad` poprawia
         odstep NAD naglowkiem, przez co naglowek jedzie w gore — a odstep POD
         nim zostal policzony z prostokatow sprzed tego przesuniecia i zapisany
         jako margines na stale. Zmierzone 22.09 na /about: „Who it's for"
         jechalo w gore o 22 px, wiec margines 86 px dawal odstep 86 zamiast 64.
         Ten sam mechanizm dawal na / 80 zamiast 64 i 60 zamiast 48, a na
         /about 70 zamiast 48 — zawsze WIECEJ niz kanon, nigdy mniej, bo
         korekta nad blokiem zawsze skraca to, co nad nim.
         `ustawOdstep` wychodzi przy roznicy < 3 px, wiec kolejne przebiegi sa
         bezpieczne i same sie zatrzymuja. */
      for (var powt = 0; powt < 2; powt++) {
        for (i = 0; i < docs.length; i++) rytm(docs[i]);
      }
      sekcje();
      if (reduce) {
        var l = document.querySelectorAll('.aks-rise');
        for (i = 0; i < l.length; i++) { l[i].classList.remove('aks-rise'); l[i].classList.add('aks-done'); }
      } else if (!pozno) {
        for (i = 0; i < docs.length; i++) zbierzWejscia(docs[i]);
        odsloniecWidoczne();
      }
    } catch (e) { }
  }

  function start() {
    przebieg();
    if (!reduce) window.addEventListener('scroll', naScroll, { passive: true });
    if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(przebieg, 200); });
    setTimeout(przebieg, 900);
    setTimeout(przebieg, 2600);
    /* ⚠️ DOMKNIECIE PO USTANIU PRZEJSC — SAME ODSTEPY, nic wiecej.
       Zapis marginesu nie zmienia ukladu natychmiast: elementy maja
       przejscia (0.18-0.6 s), wiec prostokaty ustawiaja sie dopiero po
       nich. Przebieg o 2600 ms konczyl sie z roznica 0, a odstep dojezdzal
       ~400 ms pozniej i nikt juz tego nie mierzyl (/about „Who it's for"
       rosl z 64 do 86 px miedzy 1,8 a 2,7 s).
       ⚠️ To NIE moze byc pelny `przebieg`. Pelny przebieg zbiera od nowa
       wejscia i przelicza wyrownania, a 4 s po wejsciu czytelnik juz patrzy
       na strone: zgloszone 23.09 jako „animacje raz sa, raz nie" i tytuly
       kart raz do lewej, raz na srodku. */
    setTimeout(function () { przebieg(true); }, 4200);
    /* siatka bezpieczenstwa: nic nie zostaje niewidoczne, nawet gdy scroll nie padnie */
    setTimeout(function () { while (czekaja.length) odsloniec(czekaja.pop()); }, 5000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* ============================================================================
   ODLICZANIE LICZB W PASIE (2026-09-23)
   ----------------------------------------------------------------------------
   Wzorzec: pas `.akb-stats` na /about liczy od zera, gdy wjedzie w kadr
   (zmierzone: 0 → 23 → 34 → 39 → 40). Ten sam ruch dostaje pas
   `.pdk-spec` na /pitching-decoded.

   ⚠️ ZAKRES CELOWO WASKI: tylko `.ak-book .pdk-spec b`. /about ma wlasny
   licznik w bloku strony, a dwa liczniki na jednym elemencie nadpisywalyby
   sobie nawzajem tresc w trakcie animacji.

   ⚠️ Koncowy napis wraca 1:1 do postaci z bloku — liczba jest tylko
   odtwarzana po drodze, nie przepisywana. Dzieki temu „200+" czy „4.9"
   zachowuja swoj zapis, a strona bez JS pokazuje od razu wartosc docelowa.
   ============================================================================ */
(function () {
  var ruchWylaczony = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rozbierz(txt) {
    var m = String(txt).match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m) return null;
    var surowa = m[2].replace(',', '.');
    var kropka = m[2].indexOf(',') > -1 ? ',' : '.';
    var miejsca = surowa.indexOf('.') > -1 ? surowa.split('.')[1].length : 0;
    return { przed: m[1], cel: parseFloat(surowa), po: m[3], miejsca: miejsca, kropka: kropka, tekst: String(txt) };
  }

  function zapisz(el, d, v) {
    var s = v.toFixed(d.miejsca);
    if (d.kropka === ',') s = s.replace('.', ',');
    el.textContent = d.przed + s + d.po;
  }

  function odlicz(el) {
    if (el.getAttribute('data-ak-liczy')) return;
    var d = rozbierz((el.textContent || '').trim());
    if (!d || !isFinite(d.cel)) return;
    el.setAttribute('data-ak-liczy', '1');
    if (ruchWylaczony) return;                 /* wartosc docelowa juz tam stoi */

    var czas = 900, start = null;
    zapisz(el, d, 0);
    function klatka(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / czas);
      var e = 1 - Math.pow(1 - p, 3);          /* wyhamowanie, jak reszta ruchu */
      if (p < 1) { zapisz(el, d, d.cel * e); window.requestAnimationFrame(klatka); }
      else el.textContent = d.tekst;           /* koncowy napis 1:1 z bloku */
    }
    window.requestAnimationFrame(klatka);
  }

  function liczniki() {
    var l = document.querySelectorAll('.ak-book .pdk-spec b');
    if (!l.length) return;
    if (!window.IntersectionObserver) {
      for (var i = 0; i < l.length; i++) odlicz(l[i]);
      return;
    }
    var io = new IntersectionObserver(function (wpisy) {
      for (var j = 0; j < wpisy.length; j++) {
        if (!wpisy[j].isIntersecting) continue;
        odlicz(wpisy[j].target);
        io.unobserve(wpisy[j].target);
      }
    }, { threshold: 0.35 });
    for (var k = 0; k < l.length; k++) if (!l[k].getAttribute('data-ak-liczy')) io.observe(l[k]);
  }

  function start() {
    liczniki();
    /* blok bywa dorenderowany po pierwszym paincie */
    setTimeout(liczniki, 900);
    setTimeout(liczniki, 2600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* ============================================================================
   DANE STRUKTURALNE — FAQPage (2026-09-23)
   Pozycja #5 z audytu spojnosci (_REPORTS/11-AUDYT-SPOJNOSCI.html).

   ⚠️ Pozycji #11 („szesc ikon bez opisu") NIE naprawiamy, bo nie istnieje.
   Zrodlo strony mowi `<img class="akp-inc__icon" alt="" …>` — pusty `alt`
   to WLASCIWY zapis obrazka dekoracyjnego, czytnik ekranu go pomija.
   Detektor audytu (i moj pierwszy) sprawdzal `!el.getAttribute('alt')`,
   a pusty lancuch jest falsy — stad sześć falszywych trafien.
   Sprawdzone curlem na zywej stronie 23.09.
   ============================================================================ */
(function () {
  /* --- #5. FAQPage z sekcji FAQ, ktora juz na stronie stoi -----------------
     /pitching-home i /pitching-decoded maja po szesc pytan w `<details>`,
     ale bez oznaczenia. Budujemy `FAQPage` z tego, co widzi czytelnik —
     nigdy z tekstu wpisanego osobno, bo wtedy dane i strona moglyby sie
     rozjechac.
     /cultural-communication ma FAQ zbudowane widzetem FAQ systeme
     (`#faq-xxxxxxxx`), nie `<details>` — pierwszy pomiar szukal tylko
     `<details>` i blednie uznal, ze sekcji nie ma. Kazdy element widzetu:
     pierwsze dziecko = pytanie, drugie = odpowiedz (zwinieta, ale tekst
     jest w DOM).
     ⚠️ Nie dokladamy drugiego `FAQPage`, jesli strona juz go ma. */
  function dodaj(pyt, q, a) {
    q = (q || '').replace(/\s+/g, ' ').trim();
    a = (a || '').replace(/\s+/g, ' ').trim();
    if (q.length < 3 || a.length < 3) return;
    pyt.push({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } });
  }
  function widzetSysteme(pyt) {
    var w = document.querySelectorAll('[id^="faq-"]');
    for (var k = 0; k < w.length; k++) {
      if (!/^faq-[0-9a-f]{8}$/.test(w[k].id)) continue;
      var el = w[k].children;
      for (var m = 0; m < el.length; m++) {
        var c = el[m].children; if (c.length < 2) continue;
        dodaj(pyt, c[0].textContent, c[1].textContent);
      }
    }
  }
  function faq() {
    if (document.querySelector('script[data-ak-faq]')) return;
    var juz = document.querySelectorAll('script[type="application/ld+json"]');
    for (var j = 0; j < juz.length; j++) {
      if ((juz[j].textContent || '').indexOf('FAQPage') > -1) return;
    }
    var det = document.querySelectorAll('.akp-faq details, .pdk-faq details, details');
    var pyt = [];
    for (var i = 0; i < det.length; i++) {
      var s = det[i].querySelector('summary'); if (!s) continue;
      var kop = det[i].cloneNode(true);
      var sk = kop.querySelector('summary'); if (sk) sk.parentNode.removeChild(sk);
      dodaj(pyt, s.textContent, kop.textContent);
    }
    widzetSysteme(pyt);
    if (pyt.length < 2) return;
    var sc = document.createElement('script');
    sc.type = 'application/ld+json';
    sc.setAttribute('data-ak-faq', '1');
    sc.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pyt });
    document.head.appendChild(sc);
  }

  function start() {
    try { faq(); } catch (e) { }
    /* bloki systeme bywaja dorenderowane po pierwszym paincie */
    setTimeout(function () { try { faq(); } catch (e) { } }, 1200);
    setTimeout(function () { try { faq(); } catch (e) { } }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* ============================================================================
   KOTWICE POD PRZYKLEJONYM MENU (2026-09-23)
   Linki „terms and conditions" z checkoutow prowadza na /legal-pages#terms,
   a przyciski sekcji ksiazki na /pitching-decoded#look-inside. Zmierzone po
   wejsciu: naglowek celu stal 0, -54 i 12 px od gory, czyli POD menu —
   `scroll-margin-top` z bloku nie dzialal, bo przewija inny kontener
   i uklad jeszcze sie ustawia. Dosuwamy cel na 96 px od gory, ale tylko gdy
   naprawde siedzi pod menu, i tylko tuz po wejsciu albo zmianie kotwicy —
   nie walczymy z przewijaniem czytelnika.
   ============================================================================ */
(function () {
  var ODSTEP = 96;
  function dosun() {
    var h = '';
    try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { return; }
    if (!h) return;
    var t = document.getElementById(h); if (!t) return;
    var top = t.getBoundingClientRect().top;
    if (top >= ODSTEP - 16 && top <= window.innerHeight * 0.6) return;
    try { window.scrollTo({ top: window.pageYOffset + top - ODSTEP, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, window.pageYOffset + top - ODSTEP); }
  }
  function start() { setTimeout(dosun, 400); setTimeout(dosun, 1500); }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
  window.addEventListener('hashchange', function () { setTimeout(dosun, 60); });
})();

/* ============================================================================
   WPISY BLOGA — BlogPosting i opis obrazka wpisu (2026-09-24)
   Audyt 24.09: starsze wpisy maja `BlogPosting` wklejony recznie w kod head
   wpisu, a cztery nowsze (free-webinar…, how-to-pitch-so-people-say-yes,
   how-to-prepare-for-a-pitch, pitching-is-not-a-soft-skill) nie maja go
   wcale. Budujemy go z tego, co strona juz mowi o sobie: og:title,
   description, og:image, canonical i data z bloku daty wpisu.
   ⚠️ Nie dokladamy drugiego, jesli wpis ma wlasny (tak jak przy FAQPage).

   Obrazek wyrozniajacy wpisu (ten sam plik co og:image) systeme renderuje
   BEZ atrybutu alt na wszystkich 10 wpisach. To nie jest ozdoba, tylko
   ilustracja tytulu, wiec dostaje og:image:alt albo tytul wpisu.
   Obrazki, ktore maja jakikolwiek alt (takze pusty), zostawiamy.
   ============================================================================ */
(function () {
  if (!/^\/blog\/[^\/]+/.test(location.pathname) || /^\/blog\/search/.test(location.pathname)) return;
  function meta(n) {
    var m = document.querySelector('meta[property="' + n + '"]') || document.querySelector('meta[name="' + n + '"]');
    return m ? (m.getAttribute('content') || '').trim() : '';
  }
  function plik(u) { return (u || '').split('?')[0].split('/').pop(); }
  function alt() {
    var og = plik(meta('og:image')); if (!og) return;
    var opis = meta('og:image:alt') || meta('og:title') || document.title;
    var im = document.querySelectorAll('img');
    for (var i = 0; i < im.length; i++) {
      if (im[i].hasAttribute('alt')) continue;
      if (plik(im[i].currentSrc || im[i].src) === og || (im[i].src || '').indexOf(og) > -1) im[i].setAttribute('alt', opis);
    }
  }
  function schema() {
    if (document.querySelector('script[data-ak-blogposting]')) return;
    var juz = document.querySelectorAll('script[type="application/ld+json"]');
    for (var j = 0; j < juz.length; j++) {
      if ((juz[j].textContent || '').indexOf('BlogPosting') > -1) return;
    }
    var tytul = meta('og:title') || document.title; if (!tytul) return;
    var can = document.querySelector('link[rel="canonical"]');
    var url = can ? can.href : location.origin + location.pathname;
    var d = { '@context': 'https://schema.org', '@type': 'BlogPosting',
      headline: tytul, description: meta('description') || meta('og:description'),
      url: url, mainEntityOfPage: url,
      author: { '@type': 'Person', name: 'August Kjerland', url: 'https://www.augustkjerland.com/about' },
      publisher: { '@type': 'Person', name: 'August Kjerland', url: 'https://www.augustkjerland.com/' } };
    if (meta('og:image')) d.image = meta('og:image');
    var dt = document.querySelector('[id^="blog-post_date-"]');
    var t = dt ? Date.parse((dt.textContent || '').trim()) : NaN;
    /* ⚠️ nie toISOString(): polnoc czasu lokalnego to poprzedni dzien w UTC */
    if (!isNaN(t)) { var x = new Date(t), z = function (n) { return (n < 10 ? '0' : '') + n; };
      d.datePublished = x.getFullYear() + '-' + z(x.getMonth() + 1) + '-' + z(x.getDate()); }
    var sc = document.createElement('script');
    sc.type = 'application/ld+json';
    sc.setAttribute('data-ak-blogposting', '1');
    sc.textContent = JSON.stringify(d);
    document.head.appendChild(sc);
  }
  function start() {
    try { alt(); } catch (e) { }
    /* data wpisu dorenderowuje sie po hydratacji — schema dopiero wtedy */
    setTimeout(function () { try { alt(); schema(); } catch (e) { } }, 1200);
    setTimeout(function () { try { alt(); } catch (e) { } }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* ============================================================================
   H1 NA STRONACH BEZ H1 (2026-09-24)
   /webinar po przebudowie na replay (23.09) stracil H1: naglowek
   „How to Pitch So People Say Yes." siedzi w widzecie systeme jako <p>.
   Przestawienie tagu w edytorze (pasek H1) NIE utrwala sie w tym widzecie,
   za to zapisuje preset rozmiaru 40/48 zamiast 54/65 — sprawdzone 24.09,
   rozmiar przywrocony recznie. Dlatego podmieniamy tag tutaj.
   Wyglad sie nie zmienia: `[id^="headline-"] h1` dziedziczy rozmiar,
   interlinie i wage z panelu (regula „H1 STRONY" w homepage-live.css).
   Dziala tylko, gdy na stronie nie ma zadnego H1.
   ============================================================================ */
(function () {
  var MAPA = { '/webinar': 'headline-e5bc6f8e' };
  var id = MAPA[location.pathname.replace(/\/$/, '')];
  if (!id) return;
  function h1() {
    if (document.querySelector('h1')) return true;
    var box = document.getElementById(id); if (!box) return false;
    var p = box.querySelector('p'); if (!p) return false;
    var h = document.createElement('h1');
    for (var i = 0; i < p.attributes.length; i++) h.setAttribute(p.attributes[i].name, p.attributes[i].value);
    while (p.firstChild) h.appendChild(p.firstChild);
    p.parentNode.replaceChild(h, p);
    return true;
  }
  /* po hydratacji Reacta — wczesniejsza podmiana to blad #418 i React
     odtwarza <p>; h1() jest idempotentne, wiec druga proba nic nie psuje */
  function start() {
    setTimeout(function () { try { h1(); } catch (e) { } }, 1500);
    setTimeout(function () { try { h1(); } catch (e) { } }, 4000);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();

/* ============================================================================
   PELNOEKRANOWE MENU MOBILNE (06.10.2026)
   ----------------------------------------------------------------------------
   Para z sekcja „PELNOEKRANOWE MENU MOBILNE" na koncu homepage-live.css
   i sales-page.css. Robi dwie rzeczy:
   1. Ustawia html.ak-mnav-open, gdy szuflada systeme jest otwarta.
      Stan czytamy z hamburgera: systeme daje mu position:fixed tylko przy
      otwartym menu (zamkniety ma relative). CSS position nie rusza, wiec
      odczyt jest zawsze stanem systeme, nie naszym. Klasy emotion (.sc-xxxx)
      sie przegenerowuja, wiec ich nie uzywamy.
   2. Wstawia raz do szuflady blok .ak-mnav-foot: przycisk
      „Explore the courses" i rzad linkow social. Blok jest ukryty w CSS,
      dopoki menu nie jest otwarte na ekranie do 767 px.
   ⚠️ Blok wstawiamy dopiero przy PIERWSZYM OTWARCIU, nie przy starcie.
   Szuflada jest wezlem Reacta, a obcy wezel dodany przed hydratacja to blad
   #418 i przebudowa calej strony (patrz podmiana H1 na /webinar nizej).
   Klik w hamburger dziala dopiero po hydratacji, wiec otwarcie = bezpiecznie.
   Website (header[type="WebsiteHeader"]) i lejki/blog (wiersz z [id^="menu-"])
   maja ten sam uklad: [id^="menu-"], obok div bez id z hamburgerem,
   obok [id^="side-menu-"]. Dlatego jedna funkcja obsluguje oba.
   ============================================================================ */
(function () {
  var ACADEMY = 'https://www.augustkjerland.com/academy';
  var SOCIAL = [
    ['LinkedIn', 'https://www.linkedin.com/company/111967770'],
    ['Instagram', 'https://www.instagram.com/august.kjerland'],
    ['YouTube', 'https://www.youtube.com/@augustkjerland']
  ];
  var poHydratacji = false;

  function burgerOf(side) {
    var box = side.parentElement;
    if (!box) return null;
    var wrap = box.querySelector(':scope > [id^="menu-"] ~ div:not([id])');
    return wrap ? wrap.firstElementChild : null;
  }

  function addFoot(side) {
    if (side.querySelector(':scope > .ak-mnav-foot')) return;
    var foot = document.createElement('div');
    foot.className = 'ak-mnav-foot';
    var cta = document.createElement('a');
    cta.className = 'ak-mnav-cta';
    cta.href = ACADEMY;
    cta.textContent = 'Explore the courses';
    foot.appendChild(cta);
    var row = document.createElement('div');
    row.className = 'ak-mnav-social';
    SOCIAL.forEach(function (s) {
      var a = document.createElement('a');
      a.href = s[1];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = s[0];
      row.appendChild(a);
    });
    foot.appendChild(row);
    side.appendChild(foot);
  }

  function sync() {
    var open = false;
    var sides = document.querySelectorAll('[id^="side-menu-"]');
    for (var i = 0; i < sides.length; i++) {
      var side = sides[i];
      var b = burgerOf(side);
      if (!b) continue;
      var isOpen = getComputedStyle(b).position === 'fixed';
      if (isOpen) { open = true; addFoot(side); }
      if (isOpen || poHydratacji) {
        /* dostepnosc: hamburger to goly div, czytnik ekranu go nie widzi */
        if (b.getAttribute('role') !== 'button') { b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); }
        var label = isOpen ? 'Close menu' : 'Open menu';
        if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label);
        if (b.getAttribute('aria-expanded') !== String(isOpen)) b.setAttribute('aria-expanded', String(isOpen));
      }
    }
    document.documentElement.classList.toggle('ak-mnav-open', open);
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || setTimeout)(function () { queued = false; sync(); });
  }

  function start() {
    sync();
    if (window.MutationObserver) {
      /* systeme przelacza klasy szuflady i hamburgera; React moze tez
         przebudowac pasek (childList). Filtrujemy do paska, reszta strony
         (odslanianie kart, klasy typografii) nie wywoluje sync. */
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var t = list[i].target;
          if (t.nodeType !== 1 || !t.closest) continue;
          if (t.closest('[id^="side-menu-"], [id^="menu-"] ~ div:not([id])') ||
              (list[i].type === 'childList' && t.querySelector && t.querySelector('[id^="side-menu-"]'))) {
            schedule();
            return;
          }
        }
      }).observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    }
    /* klawiatura: Enter/Spacja na hamburgerze dziala jak klik, Escape zamyka */
    document.addEventListener('keydown', function (e) {
      var b = e.target;
      if ((e.key === 'Enter' || e.key === ' ') && b && b.getAttribute && b.getAttribute('role') === 'button' &&
          b.parentElement && b.parentElement.matches && b.parentElement.matches('[id^="menu-"] ~ div:not([id])')) {
        e.preventDefault();
        b.click();
      }
      if (e.key === 'Escape' && document.documentElement.classList.contains('ak-mnav-open')) {
        var sides = document.querySelectorAll('[id^="side-menu-"]');
        for (var i = 0; i < sides.length; i++) {
          var bb = burgerOf(sides[i]);
          if (bb && getComputedStyle(bb).position === 'fixed') bb.click();
        }
      }
    });
    /* powrot z bfcache: stan moze byc nieaktualny */
    window.addEventListener('pageshow', sync);
    /* atrybuty dostepnosci dopiero po hydratacji (jak podmiana H1 nizej) */
    function poLoad() { setTimeout(function () { poHydratacji = true; sync(); }, 1500); }
    if (document.readyState === 'complete') poLoad();
    else window.addEventListener('load', poLoad);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* --- 99. Konwersje GA4 dla stron spoza reguly w panelu (16.12.2026) ---
   Reguly „Create event” w panelu GA4 (24.09) obejmuja /thanks,
   /thanks-2892c7f5, /cc-playbook-thanks, /webinar-confirmed (generate_lead)
   oraz /cc-thanks i /pitching-confirmation (purchase). Strony dodane pozniej
   nie byly w regule, wiec wysylamy dla nich zdarzenie tutaj, raz na sesje.
   Nie dopisywac stron z reguly panelu, bo zdarzenie policzy sie podwojnie. */
(function () {
  var p = location.pathname.replace(/\/+$/, '').toLowerCase();
  var LEAD = { '/before-the-canvas-thanks': 'before_the_canvas' };
  var BUY = {
    '/bmc-thanks': ['course_bmc', 'Business Model Canvas Part 1', 49, 'EUR'],
    '/pitching-decoded-thank-you': ['book_no', 'Pitching Decoded (NO)', 449, 'NOK'],
    '/pitching-decoded-thank-you-eu': ['book_eu', 'Pitching Decoded (EU)', 54.99, 'EUR']
  };
  if (!LEAD[p] && !BUY[p]) return;
  var key = 'ak_conv' + p;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) {}
  window.dataLayer = window.dataLayer || [];
  var gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (LEAD[p]) {
    gtag('event', 'generate_lead', { lead_source: LEAD[p] });
  } else {
    var b = BUY[p];
    gtag('event', 'purchase', {
      transaction_id: b[0] + '_' + Date.now(),
      value: b[2], currency: b[3],
      items: [{ item_id: b[0], item_name: b[1], price: b[2], quantity: 1 }]
    });
  }
})();

/* --- 100. Sekcja „Work with August” -> /consulting na stronach kursow i ksiazki (16.12.2026) ---
   Wstawiana przed „August's Brief” (#section-94fa8b77), a na /cc-thanks i /bmc-thanks
   (jedna sekcja, bez stopki) na koncu tresci. Tekst dopasowany do kursu.
   Klik liczony w GA4 jako consult_link_click {from}. Zrodlo prawdy: ten blok. */
(function () {
  var p = location.pathname.replace(/\/+$/, '').toLowerCase();
  var PITCH = { h: 'A pitch coming up? <em>Get a second pair of eyes.</em>', t: 'Send your deck or a recording and go through it with August, slide by slide, before the meeting that matters.', b: 'See the Pitch Review' };
  var BOOK = { h: 'The book gives you the method. <em>A Pitch Review applies it to your deck.</em>', t: 'Send your deck or a recording and go through it with August, slide by slide, before the meeting that matters.', b: 'See the Pitch Review' };
  var CC = { h: 'Going abroad? <em>Talk it through first.</em>', t: 'A new market, a foreign partner or a negotiation across cultures. One focused session with August before you commit.', b: 'See consulting options' };
  var BMC = { h: 'A business model decision on the table? <em>Test it first.</em>', t: 'Growth, structure or priorities. Get an experienced outside view on one real decision, in one session.', b: 'See consulting options' };
  var MAP = {
    '/pitching-home': PITCH, '/pitching-confirmation': PITCH,
    '/pitching-decoded': BOOK, '/pitching-decoded-thank-you': BOOK, '/pitching-decoded-thank-you-eu': BOOK,
    '/cultural-communication': CC, '/cc-thanks': CC,
    '/business-model-canvas': BMC, '/bmc-thanks': BMC
  };
  var c = MAP[p]; if (!c) return;

  function css() {
    if (document.getElementById('ak-ccta-css')) return;
    var s = document.createElement('style'); s.id = 'ak-ccta-css';
    s.textContent =
      '.ak-ccta{background:#1A3C2F;color:#F9F7F1;padding:clamp(64px,9vw,104px) clamp(20px,4vw,40px);text-align:center;}' +
      '.ak-ccta__in{max-width:720px;margin:0 auto;}' +
      '.ak-ccta__eb{font-family:"neue-haas-grotesk-display","AKHaas","Helvetica Neue",sans-serif;font-weight:500;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#D9A47A;margin:0 0 18px;}' +
      '.ak-ccta__h{font-family:"AKCaslon","Adobe Caslon Pro",Georgia,serif;font-weight:400;font-size:clamp(30px,3.8vw,44px);line-height:1.1;color:#F9F7F1;margin:0 0 18px;text-wrap:balance;}' +
      '.ak-ccta__h em{font-style:italic;color:#D9A47A;}' +
      '.ak-ccta__t{font-family:"neue-haas-grotesk-display","AKHaas","Helvetica Neue",sans-serif;font-size:17px;line-height:1.6;color:rgba(249,247,241,.8);margin:0 auto 30px;max-width:56ch;}' +
      '.ak-ccta__btn{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 24px;border-radius:4px;background:#B46A3C;color:#F9F7F1!important;font-family:"neue-haas-grotesk-display","AKHaas","Helvetica Neue",sans-serif;font-size:14px;letter-spacing:.04em;text-decoration:none!important;transition:background 180ms cubic-bezier(.2,.6,.2,1),transform 220ms cubic-bezier(.2,.6,.2,1);}' +
      '.ak-ccta__btn:hover{background:#9A5832;transform:translateY(-2px);}' +
      '.ak-ccta__btn span{transition:transform 220ms cubic-bezier(.2,.6,.2,1);}.ak-ccta__btn:hover span{transform:translateX(3px);}' +
      '.ak-ccta__sub{display:block;margin-top:16px;font-size:13px;color:rgba(249,247,241,.6);font-family:"neue-haas-grotesk-display","AKHaas","Helvetica Neue",sans-serif;}';
    document.head.appendChild(s);
  }

  function wstaw() {
    if (document.querySelector('.ak-ccta')) return true;
    var brief = document.getElementById('section-94fa8b77');
    var anchor = brief || (function () {
      var secs = [].slice.call(document.querySelectorAll('[id^="section-"]')).filter(function (s) { return !s.parentElement.closest('[id^="section-"]'); });
      return secs.length ? secs[secs.length - 1] : null;
    })();
    if (!anchor) return false;
    css();
    var sec = document.createElement('section');
    sec.className = 'ak-ccta'; sec.setAttribute('aria-label', 'Work with August');
    sec.innerHTML = '<div class="ak-ccta__in"><p class="ak-ccta__eb">Work with August</p><h2 class="ak-ccta__h">' + c.h + '</h2><p class="ak-ccta__t">' + c.t + '</p>' +
      '<a class="ak-ccta__btn" href="/consulting#offers">' + c.b + ' <span aria-hidden="true">&rarr;</span></a>' +
      '<span class="ak-ccta__sub">One-to-one with August Kjerland. Fixed price, agreed before we start.</span></div>';
    if (brief) anchor.parentNode.insertBefore(sec, anchor);
    else anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    sec.querySelector('a').addEventListener('click', function () {
      if (typeof gtag === 'function') gtag('event', 'consult_link_click', { from: p });
    });
    return true;
  }
  /* systeme po hydratacji potrafi przerysowac strone i zgubic wstawiona sekcje:
     sprawdzamy co 400 ms przez 20 s i wstawiamy ponownie, jesli jej nie ma */
  var n = 0;
  (function proba() { wstaw(); if (n++ < 50) setTimeout(proba, 400); })();
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { if (!document.querySelector('.ak-ccta')) wstaw(); });
    var start = function () { mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 30000); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
})();

/* --- 101. Glowna: sekcja „Beyond the classroom” (#section-a0bde711) pokazuje 3 formy
   z /consulting i przycisk prowadzi do #offers (16.12.2026). Klik: consult_link_click {from:'/'}. */
(function () {
  var p = location.pathname.replace(/\/+$/, '');
  if (p !== '') return;
  function wstaw() {
    var s = document.getElementById('section-a0bde711'); if (!s) return false;
    var btn = s.querySelector('#button-9fe94888 a, a#button-9fe94888, #button-9fe94888');
    var a = btn && (btn.tagName === 'A' ? btn : btn.querySelector('a'));
    if (a && a.getAttribute('href').indexOf('#offers') < 0) {
      a.setAttribute('href', '/consulting#offers');
      var span = a.querySelector('span') || a; if (/Inquire about working together/.test(span.textContent)) span.textContent = 'See the three ways to work together';
      a.addEventListener('click', function () { if (typeof gtag === 'function') gtag('event', 'consult_link_click', { from: '/' }); });
    }
    if (s.querySelector('.ak-hoff')) return true;
    var anchor = s.querySelector('#text-80350be4'); if (!anchor) return false;
    if (!document.getElementById('ak-hoff-css')) {
      var st = document.createElement('style'); st.id = 'ak-hoff-css';
      st.textContent = 'html body #section-a0bde711 ul.ak-hoff{list-style:none!important;margin:22px 0 0!important;padding:0!important;border-top:1px solid rgba(249,247,241,.18)!important;}' +
        'html body #section-a0bde711 ul.ak-hoff > li.ak-hoff__i{border-bottom:1px solid rgba(249,247,241,.18)!important;padding:0!important;margin:0!important;list-style:none!important;text-align:left;background:none!important;}' +
        'html body #section-a0bde711 ul.ak-hoff > li.ak-hoff__i::before,html body #section-a0bde711 ul.ak-hoff > li.ak-hoff__i::after{content:none!important;display:none!important;}' +
        '.ak-hoff a{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:14px 0;color:#F9F7F1!important;text-decoration:none!important;font-family:"neue-haas-grotesk-display","AKHaas","Helvetica Neue",sans-serif;font-size:15px;line-height:1.4;}' +
        '.ak-hoff b{font-family:"AKCaslon","Adobe Caslon Pro",Georgia,serif;font-weight:400;font-size:20px;}' +
        '.ak-hoff span{color:rgba(249,247,241,.66);text-align:right;}' +
        '.ak-hoff a:hover b{color:#D9A47A;}' +
        '@media (max-width:600px){.ak-hoff a{flex-direction:column;gap:2px;}.ak-hoff span{text-align:left;}}';
      document.head.appendChild(st);
    }
    var ul = document.createElement('ul'); ul.className = 'ak-hoff';
    [['Pitch Review', 'Your deck, before the meeting'], ['Decision Session', 'One real decision, one session'], ['Advisory Engagement', 'A sparring partner over months']].forEach(function (o) {
      var li = document.createElement('li'); li.className = 'ak-hoff__i';
      li.innerHTML = '<a href="/consulting#offers"><b>' + o[0] + '</b><span>' + o[1] + '</span></a>';
      li.querySelector('a').addEventListener('click', function () { if (typeof gtag === 'function') gtag('event', 'consult_link_click', { from: '/', offer: o[0] }); });
      ul.appendChild(li);
    });
    anchor.parentNode.insertBefore(ul, anchor.nextSibling);
    return true;
  }
  var n = 0;
  (function proba() { wstaw(); if (n++ < 50) setTimeout(proba, 400); })();
})();
