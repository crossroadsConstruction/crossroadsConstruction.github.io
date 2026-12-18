/**
 * Template Name: Arco
 * Template URL: https://bootstrapmade.com/arco-bootstrap-interior-design-template/
 * Updated: Nov 28 2026 with Bootstrap v5.3.8
 * Author: BootstrapMade.com
 * License: https://bootstrapmade.com/license/
 */

(function () {
  'use strict';

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (
      !selectHeader.classList.contains('scroll-up-sticky') &&
      !selectHeader.classList.contains('sticky-top') &&
      !selectHeader.classList.contains('fixed-top')
    )
      return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  // Keep the menu operable by touch and keyboard.
  const toggle = document.querySelector('.mobile-nav-toggle');
  const menu = document.querySelector('#navmenu');
  function mobileMenu(open) {
    document.body.classList.toggle('mobile-nav-active', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.querySelector('i').className = open ? 'bi bi-x-lg' : 'bi bi-list';
  }
  toggle.addEventListener('click', () => mobileMenu(!document.body.classList.contains('mobile-nav-active')));
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && (!menu.contains(e.target) || e.target.closest('a'))) mobileMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('mobile-nav-active')) {
      mobileMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width:1051px)').addEventListener('change', () => mobileMenu(false));
  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  // Pass campaign tags only. Do not store personal information.
  const campaign = new URLSearchParams(location.search);
  function attributes(e) {
    const a = e.target.closest('a[href]');
    if (!a || a.getAttribute('href').startsWith('#') || !campaign.size) return;
    const dest = new URL(a.href, location.href);
    if (dest.origin !== location.origin || !dest.pathname.endsWith('.html')) return;
    for (const key of [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'utm_id',
      'ref',
    ]) {
      if (campaign.get(key)) dest.searchParams.set(key, campaign.get(key).slice(0, 250));
    }
    a.href = dest.href;
  }
  document.addEventListener('click', attributes, true);
  document.addEventListener('auxclick', attributes, true);

  const draw = document.querySelector('[data-drawing]');
  if (draw) {
    const sync = () =>
      document
        .querySelector('.rc-lines')
        .setAttribute('preserveAspectRatio', window.innerWidth <= 575 ? 'xMaxYMid slice' : 'xMidYMid slice');
    sync();
    window.addEventListener('resize', sync);
    draw.addEventListener('click', () => {
      const view = document.getElementById('hero').classList.toggle('drawing');
      document.getElementById('hero').classList.add('has-viewed');
      draw.setAttribute('aria-pressed', String(view));
      draw.setAttribute('aria-label', view ? 'Show finished concept' : 'Show architectural drawing');
      draw.querySelector('span').textContent = view ? 'View finish' : 'View drawing';
    });
  }
  const stages = document.querySelector('.process');
  if (stages && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (items) => {
        if (items[0].isIntersecting) {
          stages.classList.add('is-in');
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    obs.observe(stages);
  }
})();
