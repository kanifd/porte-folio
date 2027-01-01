/* ═══════════════════════════════════════════════════════════════════════
   KNI·FD · Portfolio immersif v3 (multi-pages)
   GSAP + ScrollTrigger + Lenis + Three.js (scène Hero + scène de page)
   ═══════════════════════════════════════════════════════════════════════ */
import { initHeroScene } from './hero-scene.js';
import { initPageScene } from './page-scene.js';

const html = document.documentElement;
const qs = (selector, context = document) => context.querySelector(selector);
const qsa = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/* PWA : enregistrement du service worker (https / localhost uniquement, jamais en file://) */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const localHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (location.protocol !== 'https:' && !(location.protocol === 'http:' && localHost)) return;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
}
if (document.readyState === 'complete') registerServiceWorker();
else window.addEventListener('load', registerServiceWorker, { once: true });

function supportsWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch (error) {
    return false;
  }
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const ScrollToPlugin = window.ScrollToPlugin;
const SplitText = window.SplitText;
const LenisCtor = window.Lenis;

function fallbackToStatic() {
  html.classList.remove('js', 'is-intro', 'is-locked', 'skip-intro', 'page-enter', 'has-cursor', 'cursor-visible');
  const intro = document.getElementById('intro');
  if (intro) intro.style.display = 'none';
  const wipe = document.getElementById('signal-wipe');
  if (wipe) wipe.style.display = 'none';
  window.__knifdReady = true;
}

/* Le filet de sécurité a pu basculer la page en mode statique avant l'arrivée des scripts
   (réseau lent > 3,2 s). Dès que les modules sont là, on réactive le mode JS : les
   interactions (formulaire, menu, retour en haut) restent disponibles sur connexion lente. */
if (window.__knifdAborted) {
  window.__knifdAborted = false;
  html.classList.add('js');
  const wipeSafety = document.getElementById('signal-wipe');
  if (wipeSafety) wipeSafety.style.display = '';
}

if (!gsap || !ScrollTrigger || !ScrollToPlugin) {
  fallbackToStatic();
} else {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, ...(SplitText ? [SplitText] : []));
  bootstrap();
}

function bootstrap() {
  if (typeof ScrollTrigger.config === 'function') ScrollTrigger.config({ ignoreMobileResize: true });
  const hasSplit = !!SplitText && !reduceMotion;
  const intro = qs('#intro');
  const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  /* ═════════════════════════════════════════════════════════════════════
     ÉTAT GÉNÉRAL
     ═════════════════════════════════════════════════════════════════════ */
  const state = {
    introFinished: true,
    introLocked: false,
    transitionBusy: false,
    menuOpen: false,
    heroIntroPlayed: false,
    pageIntroPlayed: false,
    quotes: { index: 0, timer: 0, inView: false, hovered: false, focused: false },
    collab: { pinned: false, trigger: null, step: 0 }
  };

  /* ═════════════════════════════════════════════════════════════════════
     LENIS · défilement fluide (désactivé en mouvement réduit)
     ═════════════════════════════════════════════════════════════════════ */
  const lenis = !reduceMotion && typeof LenisCtor === 'function'
    ? new LenisCtor({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.94,
        touchMultiplier: 1.35,
        syncTouch: false,
        autoResize: true
      })
    : null;

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
  }

  function applyLock() {
    const locked = state.menuOpen || state.introLocked || state.transitionBusy;
    html.classList.toggle('is-locked', locked);
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
  }

  const scrollEase = (t) => 1 - Math.pow(1 - t, 4);

  function scrollToY(y, { duration = 1.15, immediate = false } = {}) {
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = clamp(y, 0, max);
    if (lenis) {
      lenis.scrollTo(targetY, {
        duration,
        immediate,
        force: true,
        easing: scrollEase
      });
    } else if (!reduceMotion) {
      gsap.to(window, {
        scrollTo: { y: targetY, autoKill: true },
        duration,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    } else {
      window.scrollTo(0, targetY);
    }
  }

  /* ═════════════════════════════════════════════════════════════════════
     SCÈNES 3D · Hero (accueil) + scène propre à chaque page interne
     ═════════════════════════════════════════════════════════════════════ */
  let heroScene = null;
  const heroCanvas = qs('#hero-canvas');
  if (heroCanvas && supportsWebGL()) {
    try {
      heroScene = initHeroScene(heroCanvas, { reducedMotion: reduceMotion });
    } catch (error) {
      heroScene = null;
    }
  }
  if (heroCanvas && !heroScene) html.classList.add('no-webgl');

  let pageScene = null;
  const pageCanvas = qs('#page-canvas');
  if (pageCanvas && supportsWebGL()) {
    try {
      pageScene = initPageScene(pageCanvas, {
        scene: pageCanvas.dataset.scene || 'default',
        reducedMotion: reduceMotion
      });
    } catch (error) {
      pageScene = null;
    }
  }
  if (pageCanvas && !pageScene) html.classList.add('no-webgl');

  /* ═════════════════════════════════════════════════════════════════════
     NAVIGATION · état actif (rendu serveur), menu mobile plein écran, ancres
     ═════════════════════════════════════════════════════════════════════ */
  const navToggle = qs('#nav-toggle');
  const mobileMenu = qs('#mobile-menu');
  const navToggleLabel = qs('#nav-toggle-label');

  function setMenu(open, returnFocus = true) {
    if (open === state.menuOpen) return;
    state.menuOpen = open;

    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    }
    if (navToggleLabel) navToggleLabel.textContent = open ? 'Fermer' : 'Menu';
    if (mobileMenu) mobileMenu.classList.toggle('is-open', open);

    applyLock();

    if (open) {
      /* Le menu passe de visibility:hidden à visible par transition : on attend que le style soit appliqué avant de focaliser. */
      const focusFirst = () => {
        if (!state.menuOpen) return;
        const firstLink = mobileMenu ? (qs('a[data-mobile-link]', mobileMenu) || qs('a', mobileMenu)) : null;
        if (firstLink) firstLink.focus({ preventScroll: true });
      };
      requestAnimationFrame(() => window.setTimeout(focusFirst, 50));
    } else if (returnFocus && navToggle) {
      navToggle.focus({ preventScroll: true });
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => setMenu(!state.menuOpen));
  }

  if (mobileMenu) {
    qsa('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => {
        if (state.menuOpen) setMenu(false, false);
      });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!state.menuOpen || event.key !== 'Escape') return;
    event.preventDefault();
    setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (!state.menuOpen || event.key !== 'Tab') return;
    const focusables = [navToggle, ...qsa('a[href], button:not([disabled])', mobileMenu)].filter(Boolean);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const desktopQuery = window.matchMedia('(min-width: 961px)');
  const onDesktopChange = (event) => {
    if (event.matches && state.menuOpen) setMenu(false, false);
  };
  if (typeof desktopQuery.addEventListener === 'function') desktopQuery.addEventListener('change', onDesktopChange);

  /* Ancres internes (#...) : défilement fluide, focus, mise à jour de l'URL */
  document.addEventListener('click', (event) => {
    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== '_self') return;

    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#') || href === '#') return;

    if (href === '#main') {
      event.preventDefault();
      const main = qs('#main');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
      scrollToY(0, { duration: 0.8 });
      return;
    }

    let target = null;
    try { target = qs(href); } catch (error) { target = null; }
    if (!target) return;

    event.preventDefault();
    const y = target.getBoundingClientRect().top + window.scrollY;
    scrollToY(y, { duration: 1.2 });

    if (history.replaceState) {
      try { history.replaceState(null, '', href); } catch (error) { /* file:// ou sandbox */ }
    }
  });

  /* ═════════════════════════════════════════════════════════════════════
     RAIL DE PROGRESSION « SIGNAL » (desktop) · label de page + track
     ═════════════════════════════════════════════════════════════════════ */
  let railEl = null;
  let railFill = null;
  let railLastProgress = -1;

  function initScrollRail() {
    railEl = qs('#scroll-rail');
    if (!railEl) return;
    railFill = qs('#scroll-rail-fill', railEl);
    updateRail();
  }

  function updateRail() {
    if (!railFill) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = clamp(window.scrollY / max, 0, 1);
    if (Math.abs(progress - railLastProgress) > 0.002 || progress === 0 || progress === 1) {
      railLastProgress = progress;
      railFill.style.transform = `scaleY(${progress.toFixed(4)})`;
    }
  }

  window.addEventListener('scroll', updateRail, { passive: true });
  window.addEventListener('resize', updateRail);

  /* ═════════════════════════════════════════════════════════════════════
     TRANSITION IMMERSIVE ENTRE PAGES · rideau « signal »
     ═════════════════════════════════════════════════════════════════════ */
  const PAGE_LABELS = {
    'index.html': 'Accueil',
    'apropos.html': 'À propos',
    'services.html': 'Services',
    'academy.html': 'KNI·FD Academy',
    'competences.html': 'Compétences',
    'realisations.html': 'Réalisations',
    'collaborer.html': 'Collaborer',
    'citations.html': 'Citations',
    'contact.html': 'Contact'
  };

  const wipeEl = qs('#signal-wipe');
  const wipeLabelEl = wipeEl ? qs('#wipe-label', wipeEl) : null;
  let wipeTl = null;
  let entering = html.classList.contains('page-enter');

  function initPageTransition() {
    if (!wipeEl) {
      entering = false;
      html.classList.remove('page-enter');
      return;
    }
    if (reduceMotion) {
      entering = false;
      html.classList.remove('page-enter');
      wipeEl.style.display = 'none';
      return;
    }
    if (entering) {
      wipeEl.classList.add('is-active');
      gsap.set(wipeEl, { y: 0, yPercent: 0 });
      state.transitionBusy = true;
      applyLock();
      startPageEnter();
    } else {
      wipeEl.classList.remove('is-active');
      gsap.set(wipeEl, { y: 0, yPercent: 101 });
    }
  }

  function startPageEnter() {
    if (!wipeEl) return;
    let contentStarted = false;
    const startContent = () => {
      if (contentStarted) return;
      contentStarted = true;
      runPageContentIntro();
    };
    gsap.set('.signal-wipe__inner', { y: 0, opacity: 1, clearProps: 'transform' });
    if (wipeTl) wipeTl.kill();
    wipeTl = gsap.timeline({
      onComplete() {
        state.transitionBusy = false;
        html.classList.remove('page-enter');
        wipeEl.classList.remove('is-active');
        gsap.set(wipeEl, { y: 0, yPercent: 101 });
        applyLock();
        ScrollTrigger.refresh();
        updateRail();
      }
    });
    wipeTl
      .add(startContent, 0.2)
      .to('.signal-wipe__inner', { y: -34, opacity: 0.8, duration: 0.6, ease: 'power2.in' }, 0)
      .to(wipeEl, { yPercent: -101, duration: 0.92, ease: 'expo.inOut' }, 0.14);
  }

  function navigateWithWipe(href, label) {
    if (!wipeEl || reduceMotion) {
      window.location.href = href;
      return;
    }
    if (state.transitionBusy) return;
    state.transitionBusy = true;
    if (state.menuOpen) setMenu(false, false);
    applyLock();

    if (wipeLabelEl) wipeLabelEl.textContent = label || 'KNI·FD';
    wipeEl.classList.add('is-active');
    gsap.set(wipeEl, { y: 0, yPercent: 101 });
    gsap.set('.signal-wipe__inner', { y: 26, opacity: 0 });

    let navigated = false;
    const go = () => {
      if (navigated) return;
      navigated = true;
      try { sessionStorage.setItem('knifd-page-enter', '1'); } catch (error) { /* stockage indisponible */ }
      window.location.href = href;
    };

    if (wipeTl) wipeTl.kill();
    wipeTl = gsap.timeline({ onComplete: go });
    wipeTl
      .to(wipeEl, { yPercent: 0, duration: 0.52, ease: 'expo.inOut' }, 0)
      .to('.signal-wipe__inner', { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, 0.15)
      .add(go, 0.84);
  }

  /* Interception des liens internes .html */
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    if (link.hasAttribute('download')) return;
    if (link.target && link.target !== '_self') return;

    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || /^(mailto|tel|javascript):/i.test(rawHref)) return;

    let url;
    try { url = new URL(link.href, location.href); } catch (error) { return; }
    if (url.origin !== location.origin) return;
    if (url.protocol === 'file:') return;
    if (!/\.html$/i.test(url.pathname)) return;
    if (reduceMotion) return;

    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (samePage) {
      event.preventDefault();
      if (url.hash) {
        let target = null;
        try { target = qs(url.hash); } catch (error) { target = null; }
        if (target) scrollToY(target.getBoundingClientRect().top + window.scrollY, { duration: 1.1 });
      } else {
        scrollToY(0, { duration: 1.1 });
      }
      return;
    }

    event.preventDefault();
    const fileName = (url.pathname.split('/').pop() || '').toLowerCase();
    const fallbackLabel = (link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32);
    const label = link.dataset.pageLabel || PAGE_LABELS[fileName] || fallbackLabel || 'KNI·FD';
    navigateWithWipe(url.href, label);
  });

  /* Retour arrière / bfcache : on remet la page dans un état propre */
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    state.transitionBusy = false;
    entering = false;
    html.classList.remove('page-enter');
    if (wipeTl) {
      wipeTl.kill();
      wipeTl = null;
    }
    if (wipeEl && !reduceMotion) {
      wipeEl.classList.remove('is-active');
      gsap.set(wipeEl, { y: 0, yPercent: 101 });
    }
    applyLock();
    ScrollTrigger.refresh();
    updateRail();
  });

  /* ═════════════════════════════════════════════════════════════════════
     HERO · préparation, entrée marquante
     ═════════════════════════════════════════════════════════════════════ */
  function prepareHero() {
    if (reduceMotion || !qs('.hero')) return;
    gsap.set('.hero__line-inner', { yPercent: 112, y: 0 });
  }

  function playHeroIntro() {
    if (reduceMotion || state.heroIntroPlayed || !qs('.hero')) return;
    state.heroIntroPlayed = true;

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.nav-wrap', { opacity: 1, y: 0, duration: 0.95, ease: 'power3.out' }, 0.05)
      .to('.hero__render', { opacity: 1, duration: 1.55, ease: 'power2.out' }, 0.05)
      .to('.hero__line-inner', { yPercent: 0, duration: 1.2, stagger: 0.09, ease: 'expo.out' }, 0.14)
      .to('.hero__banner', { opacity: 1, duration: 0.8 }, 0.38)
      .to('.hero__eyebrow', { opacity: 1, duration: 0.7 }, 0.5)
      .to('.hero__meta', { opacity: 1, duration: 0.7 }, 0.55)
      .to('.hero__lede', { opacity: 1, duration: 0.8 }, 0.6)
      .to('.hero__actions', { opacity: 1, duration: 0.8 }, 0.7);
  }

  /* ═════════════════════════════════════════════════════════════════════
     MASTHEAD DE PAGE · entrée titre, scène et métadonnées
     ═════════════════════════════════════════════════════════════════════ */
  function playPageIntro() {
    if (reduceMotion || state.pageIntroPlayed) return;
    const hero = qs('.page-hero');
    if (!hero) return;
    state.pageIntroPlayed = true;

    gsap.set('.page-hero__line-inner', { yPercent: 114, y: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.nav-wrap', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.05)
      .to('.page-hero__scene', { opacity: 1, duration: 1.25, ease: 'power2.out' }, 0.05)
      .to('.page-fx', { opacity: 1, duration: 1.3, ease: 'power2.out' }, 0.12)
      .to('.page-hero__line-inner', { yPercent: 0, duration: 1.15, stagger: 0.085, ease: 'expo.out' }, 0.16)
      .to('.page-hero__ghost', { opacity: 0.085, duration: 1.15, ease: 'power2.out' }, 0.26)
      .to('.page-hero .overline', { opacity: 1, duration: 0.7 }, 0.36)
      .to('.page-hero__lede', { opacity: 1, duration: 0.8 }, 0.48)
      .to('.page-hero__meta', { opacity: 1, duration: 0.8 }, 0.56)
      .to('.page-hero__cue', { opacity: 1, duration: 0.7 }, 0.72);
  }

  function runPageContentIntro() {
    if (reduceMotion) return;
    if (qs('.hero')) {
      playHeroIntro();
    } else if (qs('.page-hero')) {
      playPageIntro();
    } else {
      gsap.to('.nav-wrap', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
    }
  }

  /* ═════════════════════════════════════════════════════════════════════
     INTRO PREMIER CHARGEMENT (accueil uniquement) · tracé du logo, compteur
     ═════════════════════════════════════════════════════════════════════ */
  function setupIntro() {
    if (!intro) {
      state.introFinished = true;
      state.introLocked = false;
      if (!entering && !reduceMotion) runPageContentIntro();
      return;
    }

    const introActive = html.classList.contains('is-intro') && !reduceMotion && !location.hash;

    if (!introActive) {
      html.classList.remove('is-intro', 'is-locked', 'skip-intro');
      intro.style.display = 'none';
      state.introFinished = true;
      state.introLocked = false;
      applyLock();
      if (!entering) runPageContentIntro();
      return;
    }

    state.introFinished = false;
    state.introLocked = true;
    html.classList.add('is-locked');
    applyLock();
    try {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    } catch (error) { /* ignoré */ }
    window.scrollTo(0, 0);

    const barEl = qs('#intro-bar', intro);
    const skipBtn = qs('#intro-skip', intro);
    const counter = { value: 0 };
    let finished = false;

    gsap.set('.intro__letter', { yPercent: 115 });
    gsap.set('.intro__word', { opacity: 1 });
    gsap.set('.intro__sub', { opacity: 0, y: 8 });
    gsap.set(['.intro__bottom', '.intro__skip'], { opacity: 0 });

    const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    introTl
      .to(['.intro__bottom', '.intro__skip'], { opacity: 1, duration: 0.45, stagger: 0.04 }, 0.05)
      .to('.intro__letter', { yPercent: 0, duration: 0.82, stagger: 0.045, ease: 'expo.out' }, 0.3)
      .to('.intro__sub', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.95)
      .to(counter, {
        value: 1,
        duration: 1.72,
        ease: 'power2.inOut',
        onUpdate() {
          if (barEl) barEl.style.transform = `scaleX(${clamp(counter.value, 0, 1)})`;
        }
      }, 0.18)
      .add(() => finishIntro(false), 1.88);

    function finishIntro(instant) {
      if (finished) return;
      finished = true;
      introTl.kill();
      document.removeEventListener('keydown', onIntroKey);
      if (barEl) barEl.style.transform = 'scaleX(1)';

      const exitDur = instant ? 0.42 : 0.8;
      const exit = gsap.timeline({
        onStart() {
          runPageContentIntro();
        },
        onComplete() {
          html.classList.remove('is-intro', 'is-locked');
          if (intro) {
            intro.style.display = 'none';
            gsap.set(intro, { clearProps: 'all' });
          }
          state.introFinished = true;
          state.introLocked = false;
          applyLock();
          ScrollTrigger.refresh();
          updateRail();
        }
      });

      exit
        .to('.intro__center, .intro__bottom, .intro__skip', {
          y: -26,
          opacity: 0,
          duration: instant ? 0.2 : 0.38,
          stagger: instant ? 0.015 : 0.025,
          ease: 'power2.in'
        }, 0)
        .to(intro, { yPercent: -100, duration: exitDur, ease: 'expo.inOut' }, instant ? 0.1 : 0.18);
    }

    function onIntroKey(event) {
      if (event.key === 'Escape') finishIntro(true);
    }

    if (skipBtn) skipBtn.addEventListener('click', () => finishIntro(true));
    document.addEventListener('keydown', onIntroKey);
  }

  /* ═════════════════════════════════════════════════════════════════════
     RÉVÉLATIONS AU SCROLL
     ═════════════════════════════════════════════════════════════════════ */
  const mm = gsap.matchMedia();

  function setupReveals() {
    if (reduceMotion) return;

    qsa('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    qsa('[data-reveal-card]').forEach((el) => {
      gsap.from(el, {
        y: 42,
        opacity: 0,
        scale: 0.975,
        duration: 1.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     SCRUB DE MOTS · manifeste « À propos »
     ═════════════════════════════════════════════════════════════════════ */
  function setupStatementScrub() {
    if (reduceMotion) return;
    const statement = qs('[data-scrub-words]');
    if (!statement) return;
    const paragraph = qs('p', statement) || statement;

    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach((node) => {
      if (!node.nodeValue || !node.nodeValue.trim()) return;
      const fragment = document.createDocumentFragment();
      const parts = node.nodeValue.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(' '));
        } else {
          const word = document.createElement('span');
          word.className = 'w';
          word.textContent = part;
          fragment.appendChild(word);
        }
      });
      if (node.parentNode) node.parentNode.replaceChild(fragment, node);
    });

    const words = qsa('.w', paragraph);
    if (!words.length) return;

    gsap.fromTo(words, { opacity: 0.14 }, {
      opacity: 1,
      ease: 'none',
      stagger: 0.12,
      scrollTrigger: {
        trigger: statement,
        start: 'top 78%',
        end: 'bottom 60%',
        scrub: 0.5,
        invalidateOnRefresh: true
      }
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     HERO · pin + scrub desktop (logo 3D piloté par le scroll)
     ═════════════════════════════════════════════════════════════════════ */
  function setupHeroScroll() {
    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
      const heroPin = qs('.hero__pin');
      if (!heroPin) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 0.72),
          pin: heroPin,
          pinSpacing: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            if (heroScene) heroScene.setScroll(self.progress);
          },
          onLeave() {
            if (heroScene) heroScene.setScroll(1);
          },
          onLeaveBack() {
            if (heroScene) heroScene.setScroll(0);
          }
        }
      });

      tl.to('.hero__copy', { yPercent: -12, opacity: 0.03, ease: 'none' }, 0)
        .to('.hero__render', { yPercent: -9, scale: 1.05, ease: 'none' }, 0);

      return () => {
        if (heroScene) heroScene.setScroll(0);
      };
    });

    /* Mobile / tablette tactile : même pin + scrub, plus court, pour libérer la puce au scroll */
    mm.add('(max-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
      const heroPin = qs('.hero__pin');
      if (!heroPin) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 0.62),
          pin: heroPin,
          pinSpacing: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            if (heroScene) heroScene.setScroll(self.progress);
          },
          onLeave() {
            if (heroScene) heroScene.setScroll(1);
          },
          onLeaveBack() {
            if (heroScene) heroScene.setScroll(0);
          }
        }
      });

      tl.to('.hero__copy', { yPercent: -10, opacity: 0.04, ease: 'none' }, 0)
        .to('.hero__render', { yPercent: -6, scale: 1.06, ease: 'none' }, 0)
        .to('.hero__banner', { y: -16, opacity: 0, ease: 'none' }, 0)
        .to('.hero__hud', { rotation: 32, ease: 'none' }, 0);

      return () => {
        if (heroScene) heroScene.setScroll(0);
        gsap.set('.hero__hud', { clearProps: 'rotation' });
      };
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     MASTHEAD · parallaxe de sortie au scroll
     ═════════════════════════════════════════════════════════════════════ */
  function setupMastheadScroll() {
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const hero = qs('.page-hero');
      if (!hero) return;
      const inner = qs('.page-hero__inner', hero);
      const ghost = qs('.page-hero__ghost', hero);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true
        }
      });
      if (inner) tl.to(inner, { y: 64, opacity: 0.22, ease: 'none' }, 0);
      if (ghost) tl.to(ghost, { y: -44, x: -34, ease: 'none' }, 0);

      return () => {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
        if (inner) gsap.set(inner, { clearProps: 'transform,opacity' });
        if (ghost) gsap.set(ghost, { clearProps: 'transform' });
      };
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     COMPÉTENCES · rail horizontal épinglé (desktop)
     ═════════════════════════════════════════════════════════════════════ */
  function setupSkillsScroll() {
    const initRail = () => {
      const track = qs('#skills-track');
      const pin = qs('.skills__pin');
      const section = qs('.skills');
      if (!track || !pin || !section) return;

      const progressEl = qs('#skills-progress');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const syncHud = (progress) => {
        const p = clamp(progress, 0, 1);
        if (progressEl) progressEl.style.transform = `scaleX(${p})`;
      };

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + Math.max(distance(), 1),
          pin,
          pinSpacing: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            syncHud(self.progress);
          },
          onRefresh(self) {
            syncHud(self.progress);
          }
        }
      });

      if (progressEl) progressEl.style.transform = 'scaleX(0)';

      return () => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
        if (progressEl) progressEl.style.transform = 'scaleX(0)';
      };
    };

    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', initRail);
    /* Mobile portrait / tablette : le rail horizontal reste épinglé et scrubbé au doigt.
       Les téléphones en paysage très bas (<= 500px de haut) gardent la liste verticale. */
    mm.add('(max-width: 960px) and (min-height: 501px) and (prefers-reduced-motion: no-preference)', initRail);
  }

  /* ═════════════════════════════════════════════════════════════════════
     RAILS HORIZONTAUX ÉPINGLÉS · portes d'entrée, Services, Academy
     Même principe que Compétences : pin + scrub au scroll, HUD de progression.
     ═════════════════════════════════════════════════════════════════════ */
  function setupRailScroll() {
    const initRail = () => {
      const rails = qsa('[data-rail]');
      if (!rails.length) return;
      const cleanups = [];

      rails.forEach((rail) => {
        const pin = qs('.rail__pin', rail);
        const track = qs('[data-rail-track]', rail);
        if (!pin || !track) return;

        const progressEl = qs('[data-rail-progress]', rail);
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const syncHud = (progress) => {
          if (progressEl) progressEl.style.transform = `scaleX(${clamp(progress, 0, 1)})`;
        };

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: rail,
            start: 'top top',
            end: () => '+=' + Math.max(distance(), 1),
            pin,
            pinSpacing: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate(self) {
              syncHud(self.progress);
            },
            onRefresh(self) {
              syncHud(self.progress);
            }
          }
        });

        syncHud(0);
        cleanups.push(() => {
          if (tween.scrollTrigger) tween.scrollTrigger.kill();
          tween.kill();
          gsap.set(track, { clearProps: 'transform' });
          syncHud(0);
        });
      });

      return () => cleanups.forEach((cleanup) => cleanup());
    };

    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', initRail);
    mm.add('(max-width: 960px) and (min-height: 501px) and (prefers-reduced-motion: no-preference)', initRail);
  }

  /* ═════════════════════════════════════════════════════════════════════
     RÉALISATIONS · cartes empilées : réduction progressive des précédentes
     ═════════════════════════════════════════════════════════════════════ */
  function setupCasesScroll() {
    mm.add('(min-width: 861px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = qsa('.case-card');
      if (cards.length < 2) return;

      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        const body = qs('.case-card__body', card);
        if (!body) return;

        let level = 0;
        for (let j = i + 1; j < cards.length; j++) {
          const prevScale = 1 - level * 0.028;
          const prevY = -level * 8;
          level += 1;

          gsap.fromTo(body,
            { scale: prevScale, y: prevY },
            {
              scale: 1 - level * 0.028,
              y: -level * 8,
              ease: 'none',
              immediateRender: false,
              scrollTrigger: {
                trigger: cards[j],
                start: 'top 94%',
                end: 'top 118px',
                scrub: 0.45,
                invalidateOnRefresh: true
              }
            }
          );
        }
      });
    });

    /* Mobile / tablette : même principe de pile que desktop. Chaque carte
       précédente se réduit, s'incline et se soulève quand la suivante arrive,
       tandis que le contenu et la maquette glissent en parallaxe. */
    mm.add('(max-width: 860px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = qsa('.case-card');
      if (!cards.length) return;
      const tweens = [];

      cards.forEach((card, i) => {
        const body = qs('.case-card__body', card);
        const content = qs('.case-card__content', card);
        const visual = qs('.case-card__visual', card);
        const mock = qs('.mock', card);
        const ghost = qs('.case-card__ghost', card);

        if (body && i < cards.length - 1) {
          let level = 0;
          for (let j = i + 1; j < cards.length; j++) {
            const prevScale = 1 - level * 0.024;
            const prevY = -level * 6;
            const prevRotate = level * 0.8;
            level += 1;

            tweens.push(gsap.fromTo(body,
              { scale: prevScale, y: prevY, rotationX: prevRotate, transformPerspective: 1100, transformOrigin: 'center top' },
              {
                scale: 1 - level * 0.024,
                y: -level * 6,
                rotationX: level * 0.8,
                ease: 'none',
                immediateRender: false,
                scrollTrigger: {
                  trigger: cards[j],
                  start: 'top 96%',
                  end: 'top 36%',
                  scrub: 0.45,
                  invalidateOnRefresh: true
                }
              }
            ));
          }
        }

        if (body) {
          tweens.push(gsap.fromTo(body,
            { boxShadow: '0 0 0 rgba(4, 10, 24, 0)' },
            {
              boxShadow: '0 26px 54px rgba(4, 10, 24, 0.42)',
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'top 42%',
                scrub: 0.6,
                invalidateOnRefresh: true
              }
            }
          ));
        }

        if (content) {
          tweens.push(gsap.fromTo(content,
            { y: 34, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'top 48%',
                scrub: 0.55,
                invalidateOnRefresh: true
              }
            }
          ));
        }

        if (visual) {
          tweens.push(gsap.fromTo(visual,
            { scale: 0.955, rotationX: 4.5, transformPerspective: 900, transformOrigin: 'center bottom' },
            {
              scale: 1,
              rotationX: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 96%',
                end: 'top 48%',
                scrub: 0.6,
                invalidateOnRefresh: true
              }
            }
          ));
        }

        if (mock) {
          tweens.push(gsap.fromTo(mock, { y: 22 }, {
            y: -22,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
              invalidateOnRefresh: true
            }
          }));
        }

        if (ghost) {
          tweens.push(gsap.fromTo(ghost, { y: 26, x: 10 }, {
            y: -26,
            x: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
              invalidateOnRefresh: true
            }
          }));
        }
      });

      return () => {
        tweens.forEach((tween) => {
          if (tween.scrollTrigger) tween.scrollTrigger.kill();
          tween.kill();
        });
        cards.forEach((card) => {
          const nodes = [
            qs('.case-card__body', card),
            qs('.case-card__content', card),
            qs('.case-card__visual', card),
            qs('.mock', card),
            qs('.case-card__ghost', card)
          ];
          nodes.forEach((el) => {
            if (el) gsap.set(el, { clearProps: 'transform,boxShadow,opacity' });
          });
        });
      };
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     COLLABORER · pilotage des 4 temps + pin/scrub desktop
     ═════════════════════════════════════════════════════════════════════ */
  const modules = {};

  function initCollab() {
    const steps = qsa('.collab-step');
    const slides = qsa('.collab-slide');
    const nodes = qsa('.diagram-node');
    const progressBar = qs('#collab-progress');
    const diagramPath = qs('#collab-path');
    if (!steps.length || !slides.length) return null;

    function applyStep(index, animate = true) {
      const next = clamp(index, 0, slides.length - 1);
      const changed = next !== state.collab.step;
      state.collab.step = next;

      steps.forEach((btn, i) => {
        const active = i === next;
        btn.classList.toggle('is-active', active);
        if (active) btn.setAttribute('aria-current', 'step');
        else btn.removeAttribute('aria-current');
      });
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === next));
      nodes.forEach((node, i) => node.classList.toggle('is-active', i <= next));

      const progress = (next + 1) / slides.length;
      if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
      if (diagramPath) diagramPath.style.strokeDashoffset = String(1 - progress);

      if (changed && animate && !reduceMotion) {
        gsap.fromTo(slides[next], { y: 16, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: true
        });
      }
    }

    applyStep(0, false);

    steps.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const collabState = state.collab;
        if (collabState.pinned && collabState.trigger) {
          const start = collabState.trigger.start;
          const end = collabState.trigger.end;
          const segment = (end - start) / slides.length;
          const y = start + segment * i + segment * 0.12;
          scrollToY(y, { duration: 0.9 });
        } else {
          applyStep(i, true);
        }
      });
    });

    return { applyStep };
  }

  function setupCollabScroll() {
    const initPin = (endFactor) => () => {
      const section = qs('#collaborer');
      const pin = qs('.collab__pin');
      if (!section || !pin || !modules.collab) return;

      const slideCount = qsa('.collab-slide', section).length || 4;
      const progressBar = qs('#collab-progress');
      const diagramPath = qs('#collab-path');

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * endFactor),
        pin,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate(self) {
          const p = self.progress;
          const idx = clamp(Math.floor(Math.min(0.9999, p) * slideCount), 0, slideCount - 1);
          if (idx !== state.collab.step) modules.collab.applyStep(idx, true);
          if (progressBar) progressBar.style.transform = `scaleX(${p})`;
          if (diagramPath) diagramPath.style.strokeDashoffset = String(1 - p);
        },
        onRefresh(self) {
          const p = self.progress || 0;
          const idx = clamp(Math.floor(Math.min(0.9999, p) * slideCount), 0, slideCount - 1);
          if (idx !== state.collab.step) modules.collab.applyStep(idx, false);
          if (progressBar) progressBar.style.transform = `scaleX(${p})`;
          if (diagramPath) diagramPath.style.strokeDashoffset = String(1 - p);
        }
      });

      state.collab.pinned = true;
      state.collab.trigger = trigger;

      return () => {
        state.collab.pinned = false;
        state.collab.trigger = null;
        if (modules.collab) modules.collab.applyStep(0, false);
      };
    };

    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', initPin(3.2));
    /* Mobile portrait / tablette : panneau épinglé compact, 4 temps scrubbés au doigt */
    mm.add('(max-width: 960px) and (min-height: 501px) and (prefers-reduced-motion: no-preference)', initPin(2.4));
  }

  /* ═════════════════════════════════════════════════════════════════════
     MOUVEMENTS D'AMBIANCE · marquee, mockups, pied de page
     ═════════════════════════════════════════════════════════════════════ */
  function initAmbientMotion() {
    if (reduceMotion) return;

    /* Bandeau typographique infini, accéléré par la vitesse de scroll */
    const marqueeTrack = qs('#marquee-track');
    if (marqueeTrack) {
      const marqueeTween = gsap.to(marqueeTrack, {
        xPercent: -50,
        ease: 'none',
        duration: 32,
        repeat: -1
      });
      let resetTimer = 0;
      ScrollTrigger.create({
        trigger: '.marquee',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(self) {
          const boost = clamp(Math.abs(self.getVelocity()) / 700, 0, 2.2);
          gsap.to(marqueeTween, { timeScale: 1 + boost, duration: 0.45, overwrite: true });
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            gsap.to(marqueeTween, { timeScale: 1, duration: 0.9, overwrite: true });
          }, 180);
        }
      });
    }

    /* Histogrammes du rapport hebdomadaire */
    qsa('.case-card').forEach((card) => {
      const bars = qsa('.report-kpi__bars i', card);
      if (!bars.length) return;
      gsap.from(bars, {
        scaleY: 0,
        duration: 0.9,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 72%', once: true }
      });
    });

    /* Pulsations des schémas de compétences */
    if (qs('.art-pulse')) {
      gsap.to('.art-pulse', {
        scale: 1.1,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.22,
        transformOrigin: 'center center'
      });
    }

    /* Badges de maquettes : flottement très discret */
    if (qs('.mock-badge')) {
      gsap.to('.mock-badge', {
        y: -4,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.35
      });
    }

    /* Parallaxe du guillemet de la section Citations */
    const quoteMark = qs('.quotes__mark');
    if (quoteMark) {
      gsap.to(quoteMark, {
        y: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: '.quotes__stage',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6
        }
      });
    }

    /* Grand wordmark du pied de page */
    const footerLetters = qsa('.footer__wordmark span');
    if (footerLetters.length) {
      gsap.from(footerLetters, {
        yPercent: 72,
        opacity: 0,
        duration: 1.15,
        stagger: 0.065,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.footer', start: 'top 84%', once: true }
      });
    }
  }

  /* ═════════════════════════════════════════════════════════════════════
     CITATIONS · onglets ARIA, clavier, lecture automatique douce
     ═════════════════════════════════════════════════════════════════════ */
  function initQuotes() {
    const section = qs('#citations');
    const layout = qs('.quotes__layout');
    const stage = qs('.quotes__stage');
    const tabs = qsa('.quote-tab');
    const slides = qsa('.quote-slide');
    if (!section || !tabs.length || !slides.length) return null;

    const AUTOPLAY_MS = 6500;
    const q = state.quotes;
    const progressBar = qs('#quotes-progress', section);
    let progressTween = null;
    let markTimer = 0;

    /* Chaque citation est découpée en mots masqués : révélation mot à mot à l'entrée. */
    slides.forEach((slide) => {
      const paragraph = qs('blockquote p', slide);
      if (!paragraph) return;
      const words = paragraph.textContent.trim().split(/\s+/).filter(Boolean);
      if (words.length < 2) return;
      paragraph.textContent = '';
      words.forEach((word, index) => {
        const outer = document.createElement('span');
        outer.className = 'quote-word';
        const inner = document.createElement('span');
        inner.className = 'quote-word__in';
        inner.textContent = word;
        outer.appendChild(inner);
        paragraph.appendChild(outer);
        if (index < words.length - 1) paragraph.appendChild(document.createTextNode(' '));
      });
    });

    function stopAutoplay() {
      if (q.timer) {
        window.clearInterval(q.timer);
        q.timer = 0;
      }
      if (progressTween) {
        progressTween.kill();
        progressTween = null;
      }
    }

    function restartProgress() {
      if (progressTween) {
        progressTween.kill();
        progressTween = null;
      }
      if (!progressBar || reduceMotion || !q.inView || q.hovered || q.focused || document.hidden) return;
      progressTween = gsap.fromTo(progressBar,
        { scaleX: 0 },
        { scaleX: 1, duration: AUTOPLAY_MS / 1000, ease: 'none', overwrite: true }
      );
    }

    function startAutoplay() {
      stopAutoplay();
      if (reduceMotion || !q.inView || q.hovered || q.focused || document.hidden) return;
      restartProgress();
      q.timer = window.setInterval(() => {
        if (q.hovered || q.focused || !q.inView || document.hidden) return;
        showSlide(q.index + 1, true, 1);
      }, AUTOPLAY_MS);
    }

    function pulseMark() {
      if (!stage || reduceMotion) return;
      stage.classList.remove('is-switching');
      void stage.offsetWidth;
      stage.classList.add('is-switching');
      window.clearTimeout(markTimer);
      markTimer = window.setTimeout(() => stage.classList.remove('is-switching'), 840);
    }

    function setTabState(index) {
      q.index = clamp(index, 0, slides.length - 1);
      tabs.forEach((tab, i) => {
        const active = i === q.index;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      const counter = qs('#quote-current', section);
      if (counter) counter.textContent = String(q.index + 1).padStart(2, '0');
    }

    function showSlide(nextIndex, animate = true, requestedDir = 0) {
      const raw = nextIndex;
      const next = ((raw % slides.length) + slides.length) % slides.length;
      const previousIndex = q.index;
      const previousSlide = slides[previousIndex];
      const nextSlide = slides[next];

      if (next === previousIndex) {
        setTabState(next);
        return;
      }

      const dir = requestedDir || (raw < 0 ? -1 : raw >= slides.length ? 1 : next > previousIndex ? 1 : -1);

      setTabState(next);

      if (!animate || reduceMotion) {
        slides.forEach((slide, i) => {
          const active = i === next;
          slide.hidden = !active;
          slide.classList.toggle('is-active', active);
          gsap.set(slide, { clearProps: 'opacity,transform' });
          const words = qsa('.quote-word__in', slide);
          if (words.length) gsap.set(words, { clearProps: 'transform' });
          const bits = qsa('.quote-slide__author, .quote-slide__meaning', slide);
          if (bits.length) gsap.set(bits, { clearProps: 'opacity,transform' });
        });
        restartProgress();
        return;
      }

      pulseMark();

      const inwardX = dir > 0 ? 74 : -74;
      const outwardX = dir > 0 ? -58 : 58;
      const inwardRot = dir > 0 ? 14 : -14;
      const outwardRot = dir > 0 ? -12 : 12;

      if (previousSlide) {
        gsap.killTweensOf(previousSlide);
        gsap.to(previousSlide, {
          x: outwardX,
          rotationY: outwardRot,
          scale: 0.94,
          opacity: 0,
          transformPerspective: 1200,
          transformOrigin: 'center center',
          duration: 0.42,
          ease: 'power2.in',
          overwrite: true,
          onComplete() {
            previousSlide.hidden = true;
            previousSlide.classList.remove('is-active');
            gsap.set(previousSlide, { clearProps: 'opacity,transform' });
          }
        });
      }

      gsap.killTweensOf(nextSlide);
      nextSlide.hidden = false;
      nextSlide.classList.add('is-active');
      gsap.fromTo(nextSlide,
        {
          x: inwardX,
          rotationY: inwardRot,
          scale: 0.94,
          opacity: 0,
          transformPerspective: 1200,
          transformOrigin: 'center center'
        },
        {
          x: 0,
          rotationY: 0,
          scale: 1,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          overwrite: true,
          onComplete() {
            gsap.set(nextSlide, { clearProps: 'opacity,transform' });
          }
        }
      );

      const words = qsa('.quote-word__in', nextSlide);
      if (words.length) {
        gsap.fromTo(words,
          { yPercent: 118 },
          {
            yPercent: 0,
            duration: 0.72,
            ease: 'power4.out',
            stagger: 0.032,
            overwrite: true,
            onComplete() {
              gsap.set(words, { clearProps: 'transform' });
            }
          }
        );
      }

      const captionBits = qsa('.quote-slide__author, .quote-slide__meaning', nextSlide);
      if (captionBits.length) {
        gsap.fromTo(captionBits,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            stagger: 0.08,
            delay: 0.12,
            overwrite: true,
            onComplete() {
              gsap.set(captionBits, { clearProps: 'opacity,transform' });
            }
          }
        );
      }

      restartProgress();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        showSlide(index, true, index > q.index ? 1 : -1);
        startAutoplay();
      });

      tab.addEventListener('keydown', (event) => {
        let target = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = tabs.length - 1;
        if (target === null) return;
        event.preventDefault();
        showSlide(target, true, target > index ? 1 : -1);
        tabs[target].focus();
        startAutoplay();
      });
    });

    /* Balayage tactile gauche / droite sur la carte citation (mobile et tablette). */
    if (stage) {
      let touchX = 0;
      let touchY = 0;
      let touching = false;
      stage.addEventListener('touchstart', (event) => {
        if (event.touches.length !== 1) {
          touching = false;
          return;
        }
        touching = true;
        touchX = event.touches[0].clientX;
        touchY = event.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', (event) => {
        if (!touching) return;
        touching = false;
        const touch = event.changedTouches[0];
        if (!touch) return;
        const dx = touch.clientX - touchX;
        const dy = touch.clientY - touchY;
        if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
        showSlide(q.index + (dx < 0 ? 1 : -1), true, dx < 0 ? 1 : -1);
        startAutoplay();
      }, { passive: true });
    }

    if (layout) {
      layout.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
          q.hovered = true;
          stopAutoplay();
        }
      });
      layout.addEventListener('pointerleave', () => {
        q.hovered = false;
        startAutoplay();
      });
      layout.addEventListener('focusin', (event) => {
        let keyboardFocus = false;
        try { keyboardFocus = !!(event.target && event.target.matches && event.target.matches(':focus-visible')); } catch (error) { keyboardFocus = false; }
        if (keyboardFocus) {
          q.focused = true;
          stopAutoplay();
        }
      });
      layout.addEventListener('focusout', (event) => {
        if (!layout.contains(event.relatedTarget)) {
          q.focused = false;
          startAutoplay();
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) q.inView = entry.isIntersecting;
        if (q.inView) startAutoplay();
        else stopAutoplay();
      }, { threshold: 0.22 });
      observer.observe(section);
    } else {
      q.inView = true;
      startAutoplay();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    return { showSlide, stopAutoplay, startAutoplay };
  }

  /* ═════════════════════════════════════════════════════════════════════
     FORMULAIRE DE CONTACT · validation accessible + Gmail / WhatsApp préremplis
     ═════════════════════════════════════════════════════════════════════ */
  function initContactForm() {
    const form = qs('#contact-form');
    if (!form) return;

    const nameInput = qs('#cf-name', form);
    const emailInput = qs('#cf-email', form);
    const phoneInput = qs('#cf-phone', form);
    const companyInput = qs('#cf-company', form);
    const messageInput = qs('#cf-message', form);
    const needWrap = qs('.field--needs', form);
    const nameError = qs('#err-name', form);
    const emailError = qs('#err-email', form);
    const phoneError = qs('#err-phone', form);
    const needError = qs('#err-need', form);
    const messageError = qs('#err-message', form);
    const needInputs = qsa('input[name="need"]', form);
    const status = qs('#form-status', form);
    const formWrap = qs('.contact__form-wrap');
    const whatsappBtn = qs('#contact-whatsapp', form);
    const fallbackBox = qs('#form-fallback', form);
    const fallbackGmail = qs('#fallback-gmail', form);
    const fallbackWa = qs('#fallback-wa', form);
    const fallbackMailto = qs('#fallback-mailto', form);
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!nameInput || !emailInput || !phoneInput || !messageInput) return;

    const NEED_MAP = {
      formation: "Formation à l'IA",
      academy: 'KNI·FD Academy',
      automatisation: 'Automatisation des tâches',
      diagnostic: 'Diagnostic de productivité',
      'site-vitrine': 'Site vitrine',
      visuels: 'Visuels publicitaires',
      motion: 'Motion design publicitaire',
      snapchat: 'Filtre Snapchat / événement',
      boutique: 'Boutique design & motion',
      autre: 'Autre demande'
    };

    const FORMATIONS = {
      'site-web-ia': 'Créer un site web professionnel avec l’IA',
      'assistant-virtuel': 'Créer son assistant virtuel',
      'design-graphique-ia': 'Design graphique professionnel avec l’IA',
      'saas-ia': 'Créer et lancer son SaaS avec l’IA',
      'prompt-engineering': 'Prompt engineering',
      'videos-ia': 'Créer et monétiser des vidéos IA',
      'montage-video': 'Montage vidéo sur Adobe After Effects, Adobe Premiere Pro et Vibe Motion Design',
      'filtres-snapchat': 'Création de filtres Snapchat',
      'produits-digitaux': 'Créer et vendre des produits digitaux'
    };

    function setFieldError(input, errorEl, message) {
      if (!input) return;
      const field = input.closest('.field');
      if (field) field.classList.toggle('has-error', !!message);
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errorEl) errorEl.textContent = message || '';
    }

    function setNeedError(message) {
      if (needWrap) needWrap.classList.toggle('has-error', !!message);
      if (needError) needError.textContent = message || '';
      needInputs.forEach((input) => {
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      });
    }

    function validateName() {
      const value = nameInput.value.trim();
      const message = !value
        ? 'Indiquez votre nom.'
        : value.length < 2
          ? 'Votre nom doit contenir au moins 2 caractères.'
          : '';
      setFieldError(nameInput, nameError, message);
      return !message;
    }

    function validateEmail() {
      const value = emailInput.value.trim();
      const message = !value
        ? 'Indiquez votre adresse e-mail.'
        : !EMAIL_RE.test(value)
          ? 'Entrez une adresse e-mail valide (ex. nom@entreprise.com).'
          : '';
      setFieldError(emailInput, emailError, message);
      return !message;
    }

    function validatePhone() {
      const value = phoneInput.value.trim();
      const digits = value.replace(/[^0-9]/g, '');
      const message = !value
        ? 'Indiquez votre numéro de téléphone.'
        : digits.length < 8
          ? 'Entrez un numéro de téléphone valide (au moins 8 chiffres).'
          : '';
      setFieldError(phoneInput, phoneError, message);
      return !message;
    }

    function validateMessage() {
      const value = messageInput.value.trim();
      const message = !value
        ? 'Écrivez quelques lignes sur votre besoin.'
        : value.length < 10
          ? 'Décrivez votre besoin en quelques mots (10 caractères minimum).'
          : '';
      setFieldError(messageInput, messageError, message);
      return !message;
    }

    function resetFallbacks() {
      if (!fallbackBox) return;
      fallbackBox.hidden = true;
      [fallbackGmail, fallbackWa, fallbackMailto].forEach((link) => {
        if (link) link.setAttribute('href', '#');
      });
    }

    function openInNewTab(url) {
      try {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (error) {
        window.open(url, '_blank', 'noopener');
      }
    }

    function showFallbacks(urls) {
      if (!fallbackBox) return;
      if (fallbackGmail) fallbackGmail.href = urls.gmail;
      if (fallbackWa) fallbackWa.href = urls.whatsapp;
      /* « Ouvrir ma messagerie » pointe vers Gmail web prérempli : fiable même sans client mail configuré. */
      if (fallbackMailto) fallbackMailto.href = urls.gmail;
      fallbackBox.hidden = false;
    }

    function validateForm() {
      const okName = validateName();
      const okEmail = validateEmail();
      const okPhone = validatePhone();
      const okMessage = validateMessage();
      const checkedNeeds = needInputs.filter((input) => input.checked).map((input) => input.value);
      const okNeed = checkedNeeds.length > 0;
      setNeedError(okNeed ? '' : 'Choisissez au moins un besoin (plusieurs choix possibles).');

      if (!okName || !okEmail || !okPhone || !okNeed || !okMessage) {
        const focusTarget = !okName ? nameInput : !okEmail ? emailInput : !okPhone ? phoneInput : !okNeed ? needInputs[0] : messageInput;
        if (status) status.textContent = 'Merci de compléter les champs signalés.';
        if (focusTarget) focusTarget.focus();
        return null;
      }

      return {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        company: companyInput ? companyInput.value.trim() : '',
        message: messageInput.value.trim(),
        needs: checkedNeeds
      };
    }

    function buildBrandedMessage(data) {
      const needsLabel = data.needs.join(', ');
      const subject = `[Site KNI·FD] ${needsLabel} · ${data.name}`;
      const body = [
        'Bonjour KNI·FD,',
        '',
        data.message,
        '',
        'Coordonnées :',
        `Nom : ${data.name}`,
        data.company ? `Entreprise : ${data.company}` : null,
        `E-mail : ${data.email}`,
        `Téléphone : ${data.phone}`,
        `${data.needs.length > 1 ? 'Besoins' : 'Besoin'} : ${needsLabel}`
      ].filter((line) => line !== null).join('\n');
      const gmailParams = [
        'view=cm',
        'fs=1',
        `to=${encodeURIComponent('knifuturedigital@gmail.com')}`,
        `su=${encodeURIComponent(subject)}`,
        `body=${encodeURIComponent(body)}`
      ];
      return {
        gmail: `https://mail.google.com/mail/?${gmailParams.join('&')}`,
        whatsapp: `https://wa.me/237688507428?text=${encodeURIComponent(body)}`
      };
    }

    [nameInput, emailInput, phoneInput, messageInput].forEach((input) => {
      input.addEventListener('input', () => {
        if (status) status.textContent = '';
        resetFallbacks();
        const field = input.closest('.field');
        if (!field || !field.classList.contains('has-error')) return;
        if (input === nameInput) validateName();
        else if (input === emailInput) validateEmail();
        else if (input === phoneInput) validatePhone();
        else validateMessage();
      });

      input.addEventListener('blur', () => {
        if (input.value.trim()) {
          if (input === nameInput) validateName();
          else if (input === emailInput) validateEmail();
          else if (input === phoneInput) validatePhone();
          else validateMessage();
        }
      });
    });

    needInputs.forEach((input) => {
      input.addEventListener('change', () => {
        setNeedError('');
        if (status) status.textContent = '';
        resetFallbacks();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (status) status.textContent = '';
      resetFallbacks();

      const data = validateForm();
      if (!data) return;

      const urls = buildBrandedMessage(data);
      openInNewTab(urls.gmail);
      if (status) status.textContent = 'Votre message est prêt dans Gmail (nouvel onglet). S’il ne s’ouvre pas, utilisez les liens ci-dessous.';
      showFallbacks(urls);
    });

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', () => {
        if (status) status.textContent = '';
        resetFallbacks();

        const data = validateForm();
        if (!data) return;

        const urls = buildBrandedMessage(data);
        openInNewTab(urls.whatsapp);
        if (status) status.textContent = 'WhatsApp s’ouvre dans un nouvel onglet avec votre message prérempli. S’il ne s’ouvre pas, utilisez les liens ci-dessous.';
        showFallbacks(urls);
      });
    }

    /* Préremplissage depuis l'URL : contact.html?need=...&formation=... (plusieurs need possibles) */
    function prefillFromQuery() {
      let params;
      try { params = new URLSearchParams(location.search); } catch (error) { return false; }
      const needKeys = params.getAll('need');
      const formation = params.get('formation');
      if (!needKeys.length && !formation) return false;

      let applied = false;
      needKeys.forEach((needKey) => {
        const needValue = NEED_MAP[needKey];
        if (!needValue) return;
        const box = needInputs.find((input) => input.value === needValue);
        if (box) {
          box.checked = true;
          applied = true;
        }
      });
      if (applied) setNeedError('');
      if (formation && FORMATIONS[formation] && !messageInput.value.trim()) {
        messageInput.value = `Bonjour, je souhaite recevoir le programme et les modalités de la formation « ${FORMATIONS[formation]} ».`;
        applied = true;
      }
      if (applied && formWrap) {
        formWrap.classList.remove('is-prefilled');
        void formWrap.offsetWidth;
        formWrap.classList.add('is-prefilled');
      }
      return applied;
    }

    if (prefillFromQuery() && formWrap) {
      /* Amène le visiteur directement sur le formulaire prérempli (après le rideau d'entrée s'il y en a un). */
      const delay = entering ? 1550 : 700;
      window.setTimeout(() => {
        ScrollTrigger.refresh();
        const y = formWrap.getBoundingClientRect().top + window.scrollY - Math.min(110, window.innerHeight * 0.12);
        scrollToY(y, { duration: 1.1 });
      }, delay);
    }

    /* Compatibilité : CTA internes portant data-need (si présents) */
    qsa('[data-need]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const value = NEED_MAP[trigger.dataset.need];
        if (!value) return;
        const box = needInputs.find((input) => input.value === value);
        if (box) {
          box.checked = true;
          setNeedError('');
          if (status) status.textContent = '';
        }
        if (formWrap) {
          formWrap.classList.remove('is-prefilled');
          void formWrap.offsetWidth;
          formWrap.classList.add('is-prefilled');
        }
      });
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     COPIE DE L'ADRESSE E-MAIL
     ═════════════════════════════════════════════════════════════════════ */
  function copyWithFallback(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (error) {
      return false;
    }
  }

  function initCopyEmail() {
    const buttons = qsa('[data-copy]');
    const liveStatus = qs('#copy-status');
    if (!buttons.length) return;

    buttons.forEach((button) => {
      let resetTimer = 0;
      button.addEventListener('click', async () => {
        const text = button.dataset.copy || '';
        let copied = false;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            copied = true;
          } else {
            copied = copyWithFallback(text);
          }
        } catch (error) {
          copied = copyWithFallback(text);
        }

        if (liveStatus) {
          liveStatus.textContent = copied
            ? 'Adresse e-mail copiée dans le presse-papiers.'
            : "La copie automatique est indisponible. L'adresse est knifuturedigital@gmail.com.";
        }

        if (!copied) return;

        const useEl = qs('use', button);
        const tipEl = qs('.copy-btn__tip', button);
        button.classList.add('is-copied');
        if (useEl) useEl.setAttribute('href', '#i-check');
        if (tipEl) tipEl.textContent = 'Copié !';

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          button.classList.remove('is-copied');
          if (useEl) useEl.setAttribute('href', '#i-copy');
          if (tipEl) tipEl.textContent = 'Copier';
        }, 2200);
      });
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     MICRO-INTERACTIONS · boutons magnétiques, retour en haut
     ═════════════════════════════════════════════════════════════════════ */
  function initMagneticButtons() {
    if (reduceMotion || !finePointer) return;

    qsa('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      const isNav = el.closest('.nav');

      const onMove = (event) => {
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        xTo(clamp(relX, -1.2, 1.2) * (isNav ? 5 : 8));
        yTo(clamp(relY, -1.2, 1.2) * (isNav ? 4 : 6));
      };
      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      el.addEventListener('blur', onLeave);
    });
  }

  function initBackToTop() {
    const button = qs('#back-to-top');
    if (!button) return;
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const startY = window.scrollY;
      if (lenis) {
        try { lenis.start(); } catch (error) { /* ignore */ }
      }
      scrollToY(0, { duration: 1.35 });
      /* Filet de sécurité : si le défilement fluide ne démarre pas, on remonte directement. */
      window.setTimeout(() => {
        if (startY > 0 && Math.abs(window.scrollY - startY) < 2) {
          try {
            if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
          } catch (error) { /* ignore */ }
          if (window.scrollY > 0) window.scrollTo(0, 0);
        }
      }, 260);
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     TILT 3D DES CARTES [data-tilt] · pointeur fin uniquement
     ═════════════════════════════════════════════════════════════════════ */
  function initTilt() {
    if (reduceMotion || !finePointer) return;

    qsa('[data-tilt]').forEach((el) => {
      const setRX = gsap.quickTo(el, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      const setRY = gsap.quickTo(el, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      gsap.set(el, { transformPerspective: 1100, transformOrigin: 'center center' });
      let active = false;

      const reset = () => {
        if (!active) return;
        active = false;
        setRX(0);
        setRY(0);
      };

      el.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        if (event.target && event.target.closest && event.target.closest('input, textarea, select, button, a, label')) {
          reset();
          return;
        }
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        active = true;
        setRX(clamp(relY, -1, 1) * -4.2);
        setRY(clamp(relX, -1, 1) * 5.2);
      });

      el.addEventListener('pointerleave', reset);
      el.addEventListener('pointercancel', reset);
      el.addEventListener('blur', reset, true);
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     CONSTELLATIONS SVG · tracés et nœuds révélés au scroll
     ═════════════════════════════════════════════════════════════════════ */
  function initConstellationReveals() {
    if (reduceMotion) return;

    qsa('[data-constellation]').forEach((svg) => {
      const lines = qsa('.constellation__line', svg);
      const nodes = qsa('.constellation__node', svg);

      if (lines.length) {
        gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.to(lines, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: svg,
            start: 'top 94%',
            end: 'bottom 60%',
            scrub: 0.6,
            invalidateOnRefresh: true
          }
        });
      }

      if (nodes.length) {
        gsap.set(nodes, { scale: 0, opacity: 0.35 });
        gsap.to(nodes, {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'back.out(2.2)',
          scrollTrigger: { trigger: svg, start: 'top 90%', once: true }
        });
      }
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     PARALLAXE DES VISUELS · images [data-plx] dans leur cadre
     ═════════════════════════════════════════════════════════════════════ */
  function initImageParallax() {
    if (reduceMotion) return;

    qsa('[data-plx]').forEach((img) => {
      const scope = img.closest('[data-plx-scope]') || img.parentElement;
      if (!scope) return;
      const speed = parseFloat(img.dataset.plx) || 0.05;
      const amp = clamp(speed * 140, 3.5, 8);
      gsap.fromTo(img, { yPercent: -amp }, {
        yPercent: amp,
        ease: 'none',
        scrollTrigger: {
          trigger: scope,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.75,
          invalidateOnRefresh: true
        }
      });
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     MASTHEAD · parallaxe souris du titre (en plus de la scène 3D)
     ═════════════════════════════════════════════════════════════════════ */
  function initMastheadPointer() {
    if (reduceMotion || !finePointer) return;
    const hero = qs('.page-hero');
    if (!hero) return;
    const inner = qs('.page-hero__inner', hero);
    if (!inner) return;

    const xTo = gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'power3.out' });
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width) return;
      const relX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      xTo(relX * 9);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => xTo(0));
  }

  /* ═════════════════════════════════════════════════════════════════════
     CURSEUR SIGNAL · anneau discret autour du pointeur (desktop)
     ═════════════════════════════════════════════════════════════════════ */
  function initCursorSignal() {
    if (reduceMotion || !finePointer) return;
    const el = qs('#cursor-signal');
    if (!el) return;

    html.classList.add('has-cursor');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });
    gsap.set(el, { x: -100, y: -100 });
    let visible = false;

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (!visible) {
        visible = true;
        html.classList.add('cursor-visible');
      }
      xTo(event.clientX);
      yTo(event.clientY);
      const target = event.target;
      const interactive = !!(target && target.closest && target.closest('a, button, [data-tilt], label, input, select, textarea, [data-magnetic]'));
      el.classList.toggle('is-hover', interactive);
    }, { passive: true });

    const hide = () => {
      visible = false;
      html.classList.remove('cursor-visible');
      el.classList.remove('is-hover');
    };
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
  }

  /* ═════════════════════════════════════════════════════════════════════
     NAVIGATION MOBILE · la barre s'efface au scroll vers le bas, revient au scroll vers le haut
     ═════════════════════════════════════════════════════════════════════ */
  function initMobileNavAutoHide() {
    if (reduceMotion) return;
    const navWrap = qs('.nav-wrap');
    if (!navWrap) return;
    const mq = window.matchMedia('(max-width: 960px)');
    let hidden = false;
    let lastY = window.scrollY;
    let ticking = false;

    const apply = (hide) => {
      if (hide === hidden) return;
      hidden = hide;
      gsap.to(navWrap, {
        y: hide ? -88 : 0,
        autoAlpha: hide ? 0 : 1,
        duration: hide ? 0.32 : 0.4,
        ease: hide ? 'power2.in' : 'power3.out',
        overwrite: 'auto'
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const delta = y - lastY;
        lastY = y;
        if (!mq.matches || state.menuOpen || state.introLocked || state.transitionBusy || html.classList.contains('is-intro') || html.classList.contains('is-locked')) {
          apply(false);
          return;
        }
        if (y < 140) apply(false);
        else if (delta > 8) apply(true);
        else if (delta < -8) apply(false);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', () => {
        lastY = window.scrollY;
        apply(false);
      });
    }
  }

  /* ═════════════════════════════════════════════════════════════════════
     TITRES EN LIGNES (SplitText) · après chargement des polices
     ═════════════════════════════════════════════════════════════════════ */
  let splitInitialized = false;

  function initLineReveals() {
    if (!hasSplit || splitInitialized) return;
    splitInitialized = true;

    qsa('[data-split-lines]').forEach((heading) => {
      SplitText.create(heading, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.05,
            stagger: 0.085,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 86%',
              once: true
            }
          });
        }
      });
    });
  }

  /* ═════════════════════════════════════════════════════════════════════
     ANCRE INITIALE (hash direct) · après refresh des pins
     ═════════════════════════════════════════════════════════════════════ */
  let initialHashHandled = false;

  function scrollToInitialHash() {
    if (initialHashHandled) return;
    const hash = location.hash;
    if (!hash || hash.length <= 1) return;
    let target = null;
    try { target = qs(hash); } catch (error) { target = null; }
    if (!target) return;
    initialHashHandled = true;
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const y = hash === '#accueil' ? 0 : target.getBoundingClientRect().top + window.scrollY;
      scrollToY(y, { immediate: true });
      updateRail();
    });
  }

  function afterFonts() {
    if (heroScene && typeof heroScene.resize === 'function') heroScene.resize();
    if (pageScene && typeof pageScene.resize === 'function') pageScene.resize();
    initLineReveals();
    ScrollTrigger.refresh();
    scrollToInitialHash();
    updateRail();
  }

  /* ═════════════════════════════════════════════════════════════════════
     DÉMARRAGE
     ═════════════════════════════════════════════════════════════════════ */
  modules.collab = initCollab();
  initQuotes();
  initContactForm();
  initCopyEmail();
  initMagneticButtons();
  initBackToTop();
  initScrollRail();
  initTilt();
  initCursorSignal();
  initMastheadPointer();
  initMobileNavAutoHide();

  prepareHero();
  setupReveals();
  initConstellationReveals();
  setupHeroScroll();
  setupMastheadScroll();
  setupSkillsScroll();
  setupRailScroll();
  setupCasesScroll();
  setupCollabScroll();
  initAmbientMotion();
  setupStatementScrub();
  initImageParallax();

  /* Transition d'entrée (si on arrive d'une autre page) puis intro / contenus */
  initPageTransition();
  ScrollTrigger.refresh();
  setupIntro();

  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(afterFonts).catch(afterFonts);
  } else {
    afterFonts();
  }

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
    scrollToInitialHash();
    updateRail();
  }, { once: true });

  if (currentFile) html.dataset.currentPage = currentFile.replace(/\.html$/i, '');
  window.__knifdReady = true;
}
