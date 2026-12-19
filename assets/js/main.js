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

/* Crossroads measurement. This file is deferred once on each of the four pages. */
(() => {
  'use strict';
  // Keep offline reviews and local development out of production analytics.
  if (!/^https?:$/.test(location.protocol) ||
      /^(?:localhost|.*\.localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[::1\])$/i.test(location.hostname)) return;
  if (document.querySelector('script[src*="gtm.js?id=GTM-PJR275XH"]')) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // Report paths only. URLs can contain project details and optional financial summaries.
  const settings = {
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer.split(/[?#]/)[0],
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  };
  const query = new URLSearchParams(location.search);
  for (const key of ['source', 'medium', 'campaign', 'content', 'term', 'id']) {
    const label = query.get('utm_' + key);
    if (label && /^[a-z0-9][a-z0-9 ._~-]{0,99}$/i.test(label)) {
      settings['campaign_' + (key === 'campaign' ? 'name' : key)] = label;
    }
  }
  // Enhanced measurement reads this destination. The form still posts through contact.js.
  document.getElementById('ci-form')?.setAttribute('action', location.pathname);
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('set', settings);
  gtag('js', new Date());
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-PJR275XH';
  document.head.appendChild(tag);

  // The published container owns GA4 configuration and the page view.
  function track(name, fields) {
    gtag('event', name, fields);
  }

  // Record deliberate engagement only. No default selections or individual keystrokes.
  function watch(id, choices, event, field) {
    const root = document.getElementById(id);
    if (!root) return;
    const seen = new Set();
    function record(e) {
      if (e.type === 'click' && !e.target.closest('[data-tab]')) return;
      const key = root.querySelector('[data-tab][aria-pressed="true"]')?.dataset.tab;
      if (!choices.includes(key) || seen.has(key)) return;
      if (id === 'estimate' && !document.getElementById('outcome').textContent.trim()) return;
      if (id === 'plan' && document.getElementById('plan-error').textContent.trim()) return;
      seen.add(key);
      track(event, { [field]: key });
    }
    root.addEventListener('click', record);
    root.addEventListener('change', record);
    if (id === 'estimate') root.addEventListener('input', record);
  }
  const projects = ['home', 'adu', 'multi', 'development'];
  watch('plan', projects, 'planner_start', 'project_type');
  watch('estimate', ['value', 'sale', 'rent', 'lots'], 'estimate_ready', 'estimate_type');

  // Only the existing Formspark success callback emits this event. No form contents are copied.
  document.getElementById('inquiry')?.addEventListener('crossroads:inquiry', (e) => {
    const { route, type } = e.detail || {};
    if (route === 'work' && ['trade', 'individual'].includes(type)) {
      track('work_inquiry', { work_type: type });
    } else if (route === 'bid' && type === 'bid') {
      track('generate_lead', { inquiry_type: 'bid' });
    } else if (route === 'project') {
      const known = [...projects, 'land', 'addition', 'deck', 'fence', 'epoxy', 'commercial', 'industrial'];
      track('generate_lead', { inquiry_type: 'project', project_type: known.includes(type) ? type : 'other' });
    }
  });
})();
