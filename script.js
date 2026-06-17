/* =====================================================================
   Travailler efficacement avec Claude — Guide Étudiant
   Logique interactive (sans framework, vanilla JS)
   Pr. Youssouf EL ALLIOUI — FPK, USMS
   ===================================================================== */

(function () {
  'use strict';

  /* -------------------------------------------------------------------
     1. Barre de progression au scroll (pourcentage lu)
     ------------------------------------------------------------------- */
  const progressBar = document.getElementById('progressBar');

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();


  /* -------------------------------------------------------------------
     2. Sidebar mobile (hamburger + overlay)
     ------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  function toggleSidebar(open) {
    const isOpen = open !== undefined ? open : !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', isOpen);
    overlay.classList.toggle('show', isOpen);
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  }

  hamburger.addEventListener('click', () => toggleSidebar());
  overlay.addEventListener('click', () => toggleSidebar(false));

  // Fermer la sidebar après un clic sur un lien (mobile)
  sidebar.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 900) toggleSidebar(false);
    });
  });


  /* -------------------------------------------------------------------
     3. Filtre par niveau (Tous / Débutant / Intermédiaire / Avancé)
        Filtre les sections ET les cartes via l'attribut data-level.
     ------------------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  // Tous les éléments filtrables (cartes, sections, accordéons de workflow)
  const filterables = document.querySelectorAll('[data-level]');

  function applyFilter(level) {
    filterables.forEach((el) => {
      const levels = (el.getAttribute('data-level') || '').split(/\s+/);
      const match = level === 'all' || levels.includes(level);
      el.classList.toggle('is-hidden', !match);
    });

    // Masquer une <section> entière si aucune de ses cartes n'est visible
    document.querySelectorAll('.section').forEach((section) => {
      const sectionLevels = (section.getAttribute('data-level') || '').split(/\s+/);
      const sectionMatch = level === 'all' || sectionLevels.includes(level);
      section.classList.toggle('is-hidden', !sectionMatch);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyFilter(btn.getAttribute('data-filter'));
    });
  });


  /* -------------------------------------------------------------------
     4. Prompt Lab : révéler le prompt fort (slide-down)
     ------------------------------------------------------------------- */
  document.querySelectorAll('.lab-weak').forEach((btn) => {
    btn.addEventListener('click', () => {
      const strong = btn.nextElementSibling; // .lab-strong
      const isOpen = strong.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      const toggle = btn.querySelector('.lab-toggle');
      if (toggle) {
        toggle.textContent = isOpen ? 'Masquer la version forte ▴' : 'Voir la version forte ▾';
      }
    });
  });


  /* -------------------------------------------------------------------
     5. Bouton "Copier" sur chaque bloc prompt + feedback "Copié ✓"
     ------------------------------------------------------------------- */
  function copyText(text) {
    // API moderne avec fallback (utile en file://)
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.prompt-block');
      const codeEl = block ? block.querySelector('code') : null;
      if (!codeEl) return;

      copyText(codeEl.innerText.trim()).then(() => {
        const original = btn.textContent;
        btn.textContent = 'Copié ✓';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('copied');
        }, 1600);
      }).catch(() => {
        btn.textContent = 'Erreur';
        setTimeout(() => { btn.textContent = 'Copier'; }, 1600);
      });
    });
  });


  /* -------------------------------------------------------------------
     6. Animations fade-in à l'apparition (Intersection Observer)
     ------------------------------------------------------------------- */
  const fadeEls = document.querySelectorAll('.fade-in');
  if ('IntersectionObserver' in window) {
    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    fadeEls.forEach((el) => fadeObserver.observe(el));
  } else {
    // Fallback : tout afficher
    fadeEls.forEach((el) => el.classList.add('visible'));
  }


  /* -------------------------------------------------------------------
     7. Liens de sidebar actifs au scroll (Intersection Observer)
     ------------------------------------------------------------------- */
  const sections = document.querySelectorAll('section.section');
  const navLinks = document.querySelectorAll('.nav-link');

  function setActiveLink(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + id);
    });
  }

  if ('IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, {
      // Active la section dont le haut atteint ~30% du viewport
      rootMargin: '-30% 0px -65% 0px',
      threshold: 0
    });
    sections.forEach((s) => spyObserver.observe(s));
  }

})();
