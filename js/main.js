/* ==========================================================================
   main.js : les comportements dynamiques du site
   --------------------------------------------------------------------------
   1. Menu mobile (tiroir de la sidebar)
   2. Lien actif dans la navigation selon la section visible
   3. Apparition des éléments au défilement
   4. Effet « machine à écrire » du hero (remplace la bibliothèque Typed.js)
   5. Année du footer

   Le site reste utilisable sans JavaScript : ce fichier ne fait qu'ajouter
   du confort et de l'animation (« amélioration progressive »).

   Rappels JS pour un œil habitué au C :
   - `const` : variable qu'on ne réaffecte pas ; `let` : variable modifiable ;
   - `document.querySelector('.x')` renvoie le premier élément HTML qui
     correspond au sélecteur CSS, ou `null` (comme un pointeur NULL) ;
   - `el.addEventListener('click', fn)` enregistre une fonction de rappel,
     l'équivalent d'une routine d'interruption (ISR) attachée à un événement ;
   - `setTimeout(fn, ms)` : appelle fn une fois après ms millisecondes,
     comme un timer « one-shot ».
   ========================================================================== */

// L'utilisateur a-t-il demandé moins d'animations dans son système ?
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* --------------------------------------------------------------------------
   1. Menu mobile
   Sur mobile, la sidebar est un tiroir caché à gauche. Le bouton burger
   l'ouvre ; un clic sur un lien, sur le voile ou la touche Échap le ferme.
   -------------------------------------------------------------------------- */
const toggle = document.querySelector('.nav-toggle');
const sidebar = document.querySelector('.sidebar');
const backdrop = document.querySelector('.backdrop');

function setMenu(open) {
  sidebar.classList.toggle('is-open', open);           // fait glisser le tiroir (voir CSS)
  toggle.setAttribute('aria-expanded', String(open));  // état lu par les lecteurs d'écran
  backdrop.hidden = !open;                             // affiche ou cache le voile
  document.body.classList.toggle('menu-open', open);   // bloque le défilement derrière
}

if (toggle && sidebar && backdrop) {
  toggle.addEventListener('click', function () {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
    // À l'ouverture, on place le focus sur le premier lien (pratique au clavier)
    if (!isOpen) {
      const firstLink = sidebar.querySelector('.site-nav a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    }
  });

  backdrop.addEventListener('click', function () { setMenu(false); });

  // Clic sur un lien de la sidebar : on referme avant le saut vers la section
  sidebar.addEventListener('click', function (event) {
    // event.target = élément cliqué ; closest('a') remonte jusqu'au lien parent
    if (event.target.closest('a') && sidebar.classList.contains('is-open')) setMenu(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Passage en largeur desktop avec le menu ouvert : on remet tout à zéro
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (event) {
    if (event.matches) setMenu(false);
  });
}


/* --------------------------------------------------------------------------
   2. Lien actif selon la section visible
   IntersectionObserver appelle notre fonction quand un élément entre ou sort
   d'une zone de l'écran : c'est une « interruption sur seuil », bien plus
   économe que de recalculer à chaque pixel de défilement (scrutation).
   -------------------------------------------------------------------------- */
const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
const sections = document.querySelectorAll('main section[id]');

if ('IntersectionObserver' in window && sections.length) {
  const spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      navLinks.forEach(function (link) {
        // Vrai si le href du lien vaut "#" + id de la section visible
        const match = link.getAttribute('href') === '#' + entry.target.id;
        if (match) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, {
    // Zone de détection : une bande horizontale vers le milieu haut de l'écran
    rootMargin: '-40% 0px -55% 0px'
  });

  sections.forEach(function (section) { spy.observe(section); });
}


/* --------------------------------------------------------------------------
   3. Apparition au défilement
   Chaque élément .reveal est invisible au départ (CSS). Quand il entre à
   l'écran, on lui ajoute .is-visible et il glisse en place.
   Les éléments frères apparaissent en cascade grâce à un petit délai.
   -------------------------------------------------------------------------- */
const reveals = document.querySelectorAll('.reveal');

if (reduceMotion || !('IntersectionObserver' in window)) {
  // Pas d'animation : on affiche tout immédiatement
  reveals.forEach(function (el) { el.classList.add('is-visible'); });
} else {
  // Délai en cascade : 0 s, 0,08 s, 0,16 s… pour les éléments d'un même parent
  reveals.forEach(function (el) {
    const siblings = Array.from(el.parentElement.children).filter(function (c) {
      return c.classList.contains('reveal');
    });
    const index = siblings.indexOf(el);
    el.style.setProperty('--delay', Math.min(index, 5) * 0.08 + 's');
  });

  const revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);   // une seule fois : on arrête de le surveiller
    });
  }, { threshold: 0.12 });

  reveals.forEach(function (el) { revealObserver.observe(el); });
}


/* --------------------------------------------------------------------------
   4. Effet « machine à écrire »
   Fonctionne comme une petite machine à états :
     - état "écriture"  : on ajoute une lettre à chaque tick ;
     - état "pause"     : le mot complet reste affiché ;
     - état "effacement": on retire une lettre à chaque tick ;
     - puis mot suivant (en boucle, comme un buffer circulaire).
   -------------------------------------------------------------------------- */
const typedEl = document.querySelector('.typed');

if (typedEl && !reduceMotion) {
  // "a, b, c" -> ["a", "b", "c"] ; trim() retire les espaces autour
  const words = typedEl.dataset.words.split(',').map(function (w) { return w.trim(); });

  const TYPE_MS = 70;      // durée d'une lettre tapée
  const ERASE_MS = 35;     // durée d'une lettre effacée
  const HOLD_MS = 1800;    // pause sur le mot complet

  let wordIndex = 0;       // mot en cours
  let charCount = words[0].length;  // on démarre avec le premier mot déjà écrit
  let erasing = true;      // donc on commence par l'effacer, après une pause

  typedEl.classList.add('is-typing');   // affiche le curseur clignotant (CSS)

  function tick() {
    if (erasing) {
      charCount--;
      if (charCount === 0) {
        erasing = false;
        wordIndex = (wordIndex + 1) % words.length;   // modulo : retour au début après le dernier mot
      }
    } else {
      charCount++;
    }

    // slice(0, n) : les n premiers caractères du mot
    typedEl.textContent = words[wordIndex].slice(0, charCount);

    // Mot terminé : pause, puis effacement
    if (!erasing && charCount === words[wordIndex].length) {
      erasing = true;
      setTimeout(tick, HOLD_MS);
      return;
    }
    setTimeout(tick, erasing ? ERASE_MS : TYPE_MS);
  }

  setTimeout(tick, HOLD_MS);
}


/* --------------------------------------------------------------------------
   5. Année du footer, mise à jour automatiquement
   -------------------------------------------------------------------------- */
document.querySelectorAll('[data-year]').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});
