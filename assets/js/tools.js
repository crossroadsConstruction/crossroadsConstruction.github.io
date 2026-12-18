/* Crossroads | local project planning and financial worksheets.
   A link carries the selected facts in its fragment. No account, market feed or remote storage. */
(() => {
  'use strict';
  const by = (id) => document.getElementById(id);
  const planner = by('plan'),
    calc = by('estimate');
  const query = new URLSearchParams(location.search);
  const frag = new URLSearchParams(location.hash.slice(1));
  const types = ['home', 'adu', 'multi', 'development'];
  const places = ['Cameron', 'Hidalgo', 'Willacy', 'Other'];
  const statuses = ['I own the property', 'Under contract', 'Considering a site', 'Still looking'];
  const adus = ['Detached casita', 'Attached suite', 'Above a garage', 'Undecided'];
  const names = { home: 'Custom home', adu: 'Casita / ADU', multi: 'Multifamily', development: 'Subdivision' };
  const modes = { value: 'Home equity', sale: 'Build & sell', rent: 'Rental income', lots: 'Lot sales' };
  const purposes = {
    home: { value: 'Live in it', sale: 'Build to sell', rent: 'Rent it out' },
    adu: { family: 'Family or guests', rent: 'Rental income' },
    multi: { live: 'Live in one, rent the rest', rent: 'Rent all homes', sale: 'Sell the whole building' },
    development: { lots: 'Sell the lots' },
  };
  const fmt = (n, digits = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(n);
  const dollars = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (n) => (n <= -0.005 ? '−' : '') + '$' + dollars.format(Math.abs(n)).replace(/\.00$/, '');
  const allow = (val, arr, fallback = '') => (arr.includes(val) ? val : fallback);
  const safeInt = (v, cap) => (/^\d+$/.test(v) && Number(v) > 0 && Number(v) <= cap ? String(Number(v)) : '');
  const initial = allow(frag.get('type') || query.get('type'), types, 'home');
  const read = (k, options, def = '') => allow(frag.get(k), options, def);
  const seed = {
    type: initial,
    county: read('county', places),
    status: read('status', statuses),
    use: read('use', Object.keys(purposes[initial]), Object.keys(purposes[initial])[0]),
  };
  if (initial === 'multi') seed.units = read('units', ['2', '3', '4', '5'], '2');
  if (initial === 'adu') seed.style = read('style', adus, 'Undecided');
  if (initial === 'development') {
    seed.lots = safeInt(frag.get('lots'), 10000);
    if (+seed.lots < 2) seed.lots = '';
    seed.front = safeInt(frag.get('front'), 1000000);
    const size = Number(frag.get('acres'));
    if (size >= 0.001 && size <= 1000000 && Number.isFinite(size) && Number(size.toFixed(3)) === size)
      seed.acres = String(size);
  } else if (seed.units !== '5') {
    seed.area = safeInt(frag.get('area'), 1000000);
  }
  const purpose = (p) => purposes[p.type][p.use] || '';
  const project = (p) =>
    p.type === 'multi'
      ? { 2: 'Duplex', 3: 'Triplex', 4: 'Fourplex', 5: '5+ homes' }[p.units]
      : p.type === 'adu' && p.style && p.style !== 'Undecided'
        ? p.style
        : names[p.type];
  const sizeLine = (p) =>
    p.type === 'development'
      ? [
          p.acres && fmt(+p.acres, 3) + (+p.acres === 1 ? ' acre' : ' acres'),
          p.front && fmt(+p.front) + ' ft frontage',
          p.lots && fmt(+p.lots) + ' lots',
        ]
          .filter(Boolean)
          .join(' · ')
      : p.area
        ? fmt(+p.area) + ' sq ft' + (p.type === 'multi' ? ' per home' : '')
        : '';
  function route(file, p, extra = {}) {
    const state = new URLSearchParams();
    Object.entries({ ...p, ...extra }).forEach(([k, v]) => {
      if (v != null && v !== '') state.set(k, String(v));
    });
    return file + '.html#' + state.toString();
  }
  function connect(p, additional = {}) {
    const contact = route('contact', p, additional);
    const top = document.querySelector('[data-discuss]');
    if (top) top.setAttribute('href', contact);
    return contact;
  }
  const set = (id, v) => {
    by(id).textContent = v;
  };
  function facts(id, list) {
    const dl = by(id);
    dl.replaceChildren();
    list.filter(Boolean).forEach(([a, b]) => {
      const row = document.createElement('div');
      const label = document.createElement('dt');
      const val = document.createElement('dd');
      label.textContent = a;
      val.textContent = b;
      row.append(label, val);
      dl.append(row);
    });
  }
  function options(id, title, values) {
    return (
      '<label>' +
      title +
      '<select id="' +
      id +
      '">' +
      Object.entries(values)
        .map(([value, label]) => '<option value="' + value + '">' + label + '</option>')
        .join('') +
      '</select></label>'
    );
  }
  function number(id, label, unit = '', max = 999999999, min = 0, step = 1) {
    const prefix = unit === '$';
    return (
      '<label>' +
      label +
      '<span class="unit">' +
      (prefix ? '<b>$</b>' : '') +
      '<input type="number" name="' +
      id +
      '" id="' +
      id +
      '" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" inputmode="' +
      (step === 1 ? 'numeric' : 'decimal') +
      '">' +
      (unit && !prefix ? '<b>' + unit + '</b>' : '') +
      '</span></label>'
    );
  }
  const usd = (id, text) => number(id, text, '$', 999999999, 0, 0.01);
  const pct = (id, label) => number(id, label, '%', 99.99, 0, 0.01);
  const tip = (text) => '<p class="minor">' + text + '</p>';
  function validate(container, id) {
    let issue = '';
    for (const input of container.querySelectorAll('input[type=number]')) {
      const v = input.validity;
      const invalid = !v.valid;
      input.setAttribute('aria-invalid', String(invalid));
      if (invalid && !issue) {
        const name = input.closest('label').firstChild.textContent;
        issue =
          name +
          ' · ' +
          (v.badInput
            ? 'Enter a number.'
            : v.stepMismatch && input.step === '1'
              ? 'Use a whole number.'
              : v.stepMismatch
                ? 'Check the decimal places.'
                : 'Use ' + fmt(+input.min) + ' to ' + fmt(+input.max) + '.');
      }
    }
    set(id, issue);
    return !issue;
  }
  function activate(root, key) {
    root
      .querySelectorAll('[data-tab]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === key)));
  }
  function fieldValues(el) {
    return Object.fromEntries([...el.querySelectorAll('input,select')].map((e) => [e.id, e.value]));
  }
  function restore(el, values) {
    el.querySelectorAll('input,select').forEach((e) => {
      if (values[e.id] != null) e.value = values[e.id];
    });
  }
  // Simple block studies, never structural details or a survey. All geometry and labels use validated values.
  function sketch(p) {
    const photo = by('pl-visual'),
      live = by('pl-sketch'),
      cap = by('concept').querySelector('figcaption');
    const multi = p.type === 'multi' && +p.units >= 3;
    const lots = p.type === 'development' && +p.lots >= 2;
    const attached = p.type === 'adu' && ['Attached suite', 'Above a garage'].includes(p.style);
    photo.hidden = !!(multi || lots || attached);
    live.hidden = !photo.hidden;
    if (!photo.hidden) {
      cap.textContent =
        p.type === 'development'
          ? 'Four-lot reference'
          : p.type === 'adu'
            ? 'Detached example'
            : 'Concept sketch';
      return;
    }
    const line = '#ebddc5',
      high = '#f4ad7d',
      fill = '#36493f';
    const txt = (x, y, s, c = line, size = 21) =>
      `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" stroke="none" text-anchor="middle">${s}</text>`;
    const box = (x, y, w, h, bg, stroke = line) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${stroke}" fill="${bg}"/>`;
    const tick = (x, y) => `<path d="M${x - 6} ${y + 6}l12 -12" stroke="${high}" stroke-width="2.6"/>`;
    const measure = (label, left = 76, right = 724) =>
      `<path d="M${left} 97V43M${right} 97V43M${left - 12} 60H${right + 12}" stroke="${high}"/>` +
      tick(left, 60) +
      tick(right, 60) +
      box(251, 38, 298, 40, '#24312d', 'none') +
      txt(400, 67, label, high);
    const street = `<path d="M0 336H800V392H0" fill="#1b2623"/><path d="M0 342H800M0 386H800" opacity=".45"/><path d="M0 364H800" stroke-dasharray="45 20" stroke="${high}"/>`;
    let shapes = '',
      caption = 'Block study';
    if (lots) {
      const count = +p.lots,
        shown = Math.min(count, 12),
        w = 648 / shown;
      shapes = measure(
        count > shown
          ? 'FIRST 12 LOTS'
          : p.front
            ? fmt(+p.front) + ' FT FRONTAGE'
            : fmt(count) + ' PROPOSED LOTS',
      );
      for (let i = 0; i < shown; i++) {
        const x = 76 + i * w;
        shapes += box(x, 105, w, 209, i === 0 ? '#694b39' : i % 2 ? fill : '#2c3e37');
        shapes += box(x + 6, 111, w - 12, 39, 'url(#hatch)', 'none');
        shapes += txt(x + w / 2, 227, String(i + 1).padStart(2, '0'), i === 0 ? high : line, 26);
        shapes += tick(x, 314);
      }
      shapes += tick(724, 314) + street;
      caption = count > shown ? 'Frontage detail' : 'Equal shares';
    } else if (multi) {
      const count = +p.units,
        w = 600 / count;
      shapes = measure(
        count === 5 ? '5+ UNIT REVIEW' : p.area ? fmt(+p.area) + ' SQ FT / HOME' : count + ' HOMES',
        100,
        700,
      );
      shapes += '<path d="M53 93H747V315H53Z" stroke-dasharray="8 6" opacity=".65"/>';
      for (let i = 0; i < count; i++) {
        const x = 100 + i * w,
          mid = x + w / 2,
          own = p.use === 'live' && i === 0;
        shapes +=
          box(x, 132, w, 129, own ? '#684c3a' : fill, own ? high : line) +
          box(x + 6, 138, w - 12, 23, 'url(#hatch)', 'none');
        shapes += txt(
          mid,
          215,
          own ? 'OWNER' : count === 5 && i === 4 ? '05+' : String(i + 1).padStart(2, '0'),
          own ? high : line,
          own ? 19 : 24,
        );
        shapes +=
          box(mid - 18, 261, 36, 75, 'url(#hatch)', '#908c7d') +
          `<path d="M${mid - 23} 261h46" stroke="${high}" stroke-width="6"/>`;
      }
      shapes += street;
      caption = 'Entry study';
    } else {
      const upstairs = p.style === 'Above a garage';
      if (upstairs) {
        shapes = measure(p.area ? fmt(+p.area) + ' SQ FT ADU' : 'UPPER LEVEL', 211, 589);
        shapes +=
          box(211, 99, 378, 103, '#684c3a', high) +
          txt(400, 158, 'ADU', high, 26) +
          box(211, 202, 378, 122, fill);
        shapes +=
          box(221, 211, 358, 18, 'url(#hatch)', 'none') +
          txt(400, 278, 'GARAGE') +
          '<path d="M95 324H705M115 332H685" stroke-width="2"/>';
        shapes += box(115, 333, 570, 22, 'url(#hatch)', 'none');
        caption = 'Section study';
      } else {
        shapes = measure(p.area ? fmt(+p.area) + ' SQ FT ADU' : 'ATTACHED SUITE', 113, 687);
        shapes +=
          box(113, 97, 350, 191, fill) +
          box(463, 144, 224, 144, '#684c3a', high) +
          txt(288, 200, 'EXISTING HOME') +
          txt(575, 224, 'ADU', high, 26);
        shapes += box(249, 288, 55, 48, 'url(#hatch)') + box(548, 288, 55, 48, 'url(#hatch)') + street;
        caption = 'Separate entries';
      }
    }
    cap.textContent = caption;
    live.innerHTML = `<svg viewBox="0 0 800 450" aria-hidden="true" fill="none" stroke="${line}" stroke-width="1.5">
 <defs><pattern id="pad-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" opacity=".14"/></pattern>
 <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" opacity=".35"/></pattern></defs>
 <rect width="800" height="450" fill="url(#pad-grid)" stroke="none"/>
 <path d="M0 105H800M0 314H800M76 0V450M724 0V450" stroke="${high}" opacity=".4" stroke-dasharray="28 4 4 4"/>${shapes}</svg>`;
  }

  // Restore this tab's worksheet on Back, even when the browser rebuilds dynamic controls.
  // Save only tool fields in the current history entry. No contact fields are handled here.
  const pageKey = planner ? 'plan' : 'estimate';
  const back = history.state?.sheet === pageKey ? history.state : null;
  function onLeave(snapshot) {
    document.body.addEventListener(
      'click',
      (e) => {
        if (!e.target.closest('a[href]')) return;
        try {
          history.replaceState({ sheet: pageKey, ...snapshot() }, '');
        } catch {
          /* Storage may be disabled. */
        }
      },
      true,
    );
  }
  if (planner) {
    const area = by('plan-fields'),
      saved = back?.saved || {};
    let type = back?.type || initial;
    const art = { home: 'courtyard', adu: 'casita', multi: 'duplex', development: 'division' };
    const descriptions = {
      home: 'Look at shade, drive access and the yard you want to keep.',
      adu: 'Check the route to the door, utility connections and rules for a second dwelling.',
      multi: 'Allow space for private entrances, parking and utility access.',
      development: 'Confirm access, drainage and utility requirements before counting on a lot split.',
    };
    const large = 'Five or more homes need a site-specific review. Bring the location and proposed unit count.';
    const p5 = () => type === 'multi' && by('units')?.value === '5';
    by('status').value = back?.status ?? seed.status;
    by('county').value = back?.county ?? seed.county;
    function drawPlan(v) {
      activate(planner, type);
      set('build-kind', names[type]);
      const dev = type === 'development';
      let html = '';
      if (type === 'multi')
        html += options('units', 'Homes', { 2: 'Duplex', 3: 'Triplex', 4: 'Fourplex', 5: '5 or more' });
      if (type === 'adu') html += options('style', 'Structure', Object.fromEntries(adus.map((n) => [n, n])));
      if (dev)
        html +=
          number('acres', 'Tract size', 'acres', 1000000, 0.001, 0.001) +
          number('lots', 'Planned sale lots', '', 10000, 2) +
          number('front', 'Road frontage', 'ft', 1000000, 1);
      else if (!(type === 'multi' && v.units === '5'))
        html +=
          options('use', 'Intended use', purposes[type]) +
          number('area', type === 'multi' ? 'Area per home' : 'Living area', 'sq ft', 1000000, 1);
      area.innerHTML = html;
      restore(area, v);
      const imgPath = 'assets/plans/drawing-' + art[type] + '.svg';
      by('pl-visual').src = window.previewArt?.[imgPath] || imgPath;
      by('pl-visual').alt = names[type] + ' concept, for illustration only';
      refresh();
    }
    function refresh() {
      const ok = validate(area, 'plan-error');
      const many = p5(),
        dev = type === 'development';
      const p = { type, status: by('status').value, county: by('county').value, ...fieldValues(area) };
      if (dev) p.use = 'lots';
      if (!ok) area.querySelectorAll('[aria-invalid="true"]').forEach((e) => delete p[e.id]);
      const { units, area: size, acres, lots, front } = p;
      sketch(p);
      const parts = [];
      if (dev) {
        if (acres) parts.push(['Gross site area', fmt(acres * 43560) + ' sq ft']);
        if (lots && acres) parts.push(['Gross average per lot', fmt((acres * 43560) / lots) + ' sq ft']);
        if (lots && front) parts.push(['Frontage per lot', fmt(front / lots) + ' ft']);
        if (!parts.length) parts.push(['Lot count', lots ? fmt(+lots) : 'Open']);
      } else {
        if (!many) parts.push(['Goal', purpose(p)]);
        if (size) parts.push(['Total living area', fmt(+size * (Number(units) || 1)) + ' sq ft']);
        if (units && ['live', 'rent'].includes(p.use))
          parts.push(['Rentable homes', Number(units) - (p.use === 'live' ? 1 : 0)]);
      }
      if (p.status) parts.push(['Site', p.status]);
      set('plan-region', places.slice(0, 3).includes(p.county) ? p.county + ' County' : 'Your project');
      set('plan-result', dev && lots ? fmt(+lots) + ' proposed lots' : project(p));
      facts('plan-facts', parts);
      set(
        'plan-hint',
        many
          ? large
          : dev && lots && (acres || front)
            ? 'Equal shares before streets, drainage and easements. Confirm usable lots locally.'
            : descriptions[type],
      );
      by('plan-calc').querySelector('span').textContent = dev
        ? 'Estimate lot profit'
        : p.use === 'rent' || p.use === 'live'
          ? 'Estimate cash flow'
          : p.use === 'sale'
            ? 'Estimate sale profit'
            : 'Estimate equity';
      set(
        'plan-next',
        many
          ? 'Continue with a site review.'
          : !ok
            ? 'Check the highlighted fields before estimating.'
            : 'Your project details carry over. You can edit them before sending.',
      );
      by('plan-calc').hidden = many || !ok;
      by('plan-ask').className = many ? 'btn-arc' : 'quiet';
      by('plan-ask').href = connect(p);
      by('plan-calc').href = route('profit-estimator', p);
      let n = document.querySelector('[data-go="profit-estimator"]');
      n.href = many || !ok ? 'profit-estimator.html' : by('plan-calc').getAttribute('href');
    }
    planner.addEventListener('input', (e) => {
      if (e.target.id !== 'units') refresh();
    });
    planner.addEventListener('change', (e) => {
      if (e.target.id === 'units') {
        const v = fieldValues(area);
        if (v.units === '5') saved.prevMulti = { ...v };
        drawPlan({ ...saved.prevMulti, ...v });
      } else refresh();
    });
    planner.querySelectorAll('[data-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.tab === type) return;
        saved[type] = fieldValues(area);
        type = b.dataset.tab;
        drawPlan(saved[type] || { style: 'Undecided' });
      }),
    );
    by('plan-clear').addEventListener('click', () => {
      Object.keys(saved).forEach((k) => delete saved[k]);
      by('status').value = by('county').value = '';
      drawPlan({ style: 'Undecided' });
    });
    drawPlan(back?.current || seed);
    onLeave(() => ({
      type,
      saved,
      current: fieldValues(area),
      county: by('county').value,
      status: by('status').value,
    }));
    window.addEventListener('pageshow', () => setTimeout(refresh, 0));
    return;
  }
  if (!calc) return;
  const hasPlan = types.includes(frag.get('type'));
  const m =
    seed.type === 'development'
      ? 'lots'
      : seed.use === 'sale'
        ? 'sale'
        : seed.use === 'live' || seed.use === 'rent'
          ? 'rent'
          : 'value';
  let mode = back?.mode || (hasPlan ? m : 'sale');
  const container = by('calc-fields');
  const layouts = { home: 'Single home', adu: 'Home + ADU', two: 'Duplex', three: 'Triplex', four: 'Fourplex' };
  const qty = { home: 1, adu: 2, two: 2, three: 3, four: 4 };
  const original =
    initial === 'multi'
      ? { 2: 'two', 3: 'three', 4: 'four' }[seed.units]
      : initial === 'development'
        ? ''
        : initial;
  let layout = back?.layout || (hasPlan && original ? original : 'home');
  let county = back?.county ?? seed.county;
  const cache = back?.cache || {};
  const key = () => (mode === 'lots' ? 'lots' : mode + '-' + layout);
  const val = (id) => by(id)?.value || '';
  function diagram(n, kind, owner) {
    const graphic = by('units-view');
    graphic.classList.toggle('lot-symbol', kind === 'lots');
    const str = [n, kind, owner].join('-');
    if (graphic.dataset.view === str) return;
    graphic.dataset.view = str;
    if (kind === 'lots') {
      const shown = Math.min(n || 1, 12);
      let dividers = '';
      for (let i = 1; i < shown; i++) {
        const x = 12 + (336 * i) / shown;
        dividers += '<path d="M' + x + ' 9v49" stroke-dasharray="4 2"/>';
      }
      graphic.innerHTML =
        '<svg viewBox="0 0 360 85"><path d="M12 9H348V58H12ZM3 66H357M3 80H357M9 73H355" />' +
        dividers +
        '</svg>';
      return;
    }
    const home =
      '<path d="M6 36 60 5l54 31M12 33v51h96V33L60 5Z"/><path d="M12 41h96M49 84V52h22v32M22 54h17v18H22ZM81 54h17v18H81ZM30.5 54v18M89.5 54v18M22 63h17M81 63h17M55 69h2M1 84h118M55 26h10M55 30h10"/>';
    const suite =
      '<path d="m9 50 51-26 51 26M17 46v38h86V46L60 24Z"/><path d="M17 51h86M28 84V60h19v24M60 60h30v16H60ZM75 60v16M60 68h30M33 73h2M6 84h108"/>';
    graphic.innerHTML = Array.from(
      { length: n },
      (_, i) =>
        '<svg viewBox="0 0 120 85"' +
        (owner && i === 0 ? ' class="owner"' : '') +
        '>' +
        (kind === 'adu' && i === 1 ? suite : home) +
        '</svg>',
    ).join('');
  }
  const method = {
    value:
      'Equity equals completed property value less debt still owed. Value above cost compares that same value with your full project cost, including land.',
    sale: 'Profit equals the sale price less selling fees and all project costs. Margin divides profit by the sale price. Count financing charges once and exclude loan principal from costs.',
    rent: 'Collected rent allows for vacancy. Subtract variable costs on collections, fixed expenses and the mortgage. Break-even and target rents round up per paying home.',
    lots: 'Assumes every proposed lot sells at the average price. Subtract selling fees, the tract purchase and all development and holding costs. Break-even is per lot.',
  };
  function fields() {
    activate(calc, mode);
    const lot = mode === 'lots',
      rent = mode === 'rent',
      adu = layout === 'adu',
      unit = qty[layout];
    const v = cache[key()] || {};
    const owned = v.occupancy || (adu || (seed.use === 'live' && layout === original) ? 'owner' : 'all');
    let h = options('county', 'County', {
      '': 'Undecided',
      Cameron: 'Cameron',
      Hidalgo: 'Hidalgo',
      Willacy: 'Willacy',
      Other: 'Other',
    });
    if (!lot) h = options('layout', 'Property', layouts) + h;
    else h = number('lots', 'Lots for sale', '', 10000, 2) + h;
    if (lot) {
      h +=
        usd('price', 'Average sale per lot') +
        usd('land', 'Tract cost') +
        usd('build', 'Total development') +
        usd('carry', 'Financing & holding') +
        usd('lotfee', 'Other costs per lot') +
        pct('fee', 'Selling fees');
      h += tip('Include roads, utilities and design in total development. Enter shared costs once.');
    } else if (rent) {
      if (unit > 1)
        h += options('occupancy', 'Occupancy', {
          all: 'Rent all homes',
          owner: adu ? 'Rent only the ADU' : 'Live in one',
        });
      h +=
        usd('rent', 'Monthly rent per unit') +
        usd('payment', 'Mortgage / month') +
        usd('fixed', 'Other fixed costs / month') +
        pct('vacancy', 'Vacancy') +
        pct('variable', 'Costs on rent collected') +
        usd('goal', 'Cash flow goal / month');
      h += tip(
        'Keep the mortgage separate from fixed costs. Count taxes and insurance once. Blank costs count as zero.',
      );
    } else if (mode === 'sale') {
      h +=
        usd('price', 'Total sale price') +
        usd('land', adu ? 'Existing property cost' : 'Land cost') +
        usd('build', 'Building & site work') +
        usd('carry', 'Financing & holding') +
        usd('other', 'Other costs') +
        pct('fee', 'Selling fees');
      h += tip('Include land, design and permits. For financing, count interest and fees only.');
    } else {
      h += usd('value', 'Value when complete') + usd('debt', 'Debt at completion');
      if (adu) h += usd('before', 'Value before ADU') + usd('cost', 'ADU cost');
      else h += usd('cost', 'Total cost including land');
      h += tip(
        adu
          ? 'Use values for the entire property before and after the addition.'
          : 'Use the whole property value and remaining loan balance. Enter 0 for no debt.',
      );
    }
    container.innerHTML = h;
    restore(container, {
      ...v,
      layout,
      county,
      occupancy: owned,
      lots: v.lots ?? (hasPlan ? seed.lots || '' : ''),
    });
    set(
      'calc-heading',
      mode === 'lots'
        ? 'Subdivision costs'
        : mode === 'rent'
          ? 'Monthly figures'
          : mode === 'sale'
            ? 'Sale & costs'
            : 'Completed property',
    );
    by('math').querySelector('p').textContent =
      mode === 'value' && adu
        ? 'Equity is completed value minus total debt. The ADU’s added value is the change in property value, compared with the cost to build it.'
        : method[mode];
    by('rental-wrap').hidden = !rent;
    by('rent-help').checked = !!v.help;
    by('math').open = false;
    compute();
  }
  function remember() {
    cache[key()] = {
      ...fieldValues(container),
      help: by('rent-help').checked,
    };
  }
  function compute() {
    const ok = validate(container, 'calc-error');
    const num = (k) => Number(val(k)),
      entered = (k) => val(k) !== '';
    const lots = mode === 'lots',
      rent = mode === 'rent';
    const kind = lots ? 'development' : layout === 'home' || layout === 'adu' ? layout : 'multi';
    const owner = rent && val('occupancy') === 'owner',
      n = lots ? num('lots') : qty[layout];
    const renting = n - (owner ? 1 : 0);
    const inherited = hasPlan && kind === seed.type && (kind !== 'multi' || seed.units === String(n));
    const p = { ...(inherited ? seed : {}), type: kind, county };
    if (lots) {
      p.lots = by('lots').validity.valid ? val('lots') : '';
      p.use = 'lots';
    }
    if (kind === 'multi') p.units = String(n);
    if (!lots)
      p.use = rent
        ? owner && kind === 'multi'
          ? 'live'
          : 'rent'
        : mode === 'value'
          ? inherited
            ? seed.use
            : kind === 'home'
              ? 'value'
              : ''
          : 'sale';
    // A nonstandard scenario (such as selling a house with an ADU) can still be discussed.
    if (!purpose(p) && !['value', 'sale'].includes(p.use)) delete p.use;
    const ref = inherited ? sizeLine(lots ? { ...p, lots: '' } : p) : '';
    const context = by('calc-context');
    context.hidden = !ref;
    context.textContent = ref ? 'From your plan · ' + ref : '';
    document.querySelector('[data-go="project-planning"]').href = route('project-planning', p);
    set(
      'mode-name',
      lots
        ? n > 0 && ok
          ? fmt(n) + ' proposed lots' + (n > 12 ? ' · first 12 shown' : '')
          : 'Lot sales'
        : rent
          ? renting + (renting === 1 ? ' rental' : ' rentals') + (owner ? ' + owner' : '')
          : layouts[layout],
    );
    set(
      'location-caption',
      places.slice(0, 3).includes(county) ? county + ' County' : county === 'Other' ? 'Other county' : 'RGV',
    );
    diagram(ok ? n : 0, lots ? 'lots' : layout, owner);
    let heading = '',
      result = null,
      note = '',
      rows = [],
      summary = '';
    const ceil = (n) => Math.ceil(n - 1e-7);
    const fixed = num('fixed') + num('payment');
    if (ok && rent) {
      const factor = renting * (1 - num('vacancy') / 100) * (1 - num('variable') / 100);
      const brk = ceil(fixed / factor),
        goal = ceil((fixed + num('goal')) / factor);
      const net = num('rent') * factor - fixed;
      const costs = entered('payment') || entered('fixed');
      heading = 'Monthly cash flow';
      if (costs) {
        rows = [['Break-even rent / unit', money(brk)], num('goal') > 0 && ['Target rent / unit', money(goal)]];
        summary =
          'Monthly costs ' +
          money(fixed) +
          ' · ' +
          renting +
          ' rented · Break-even ' +
          money(brk) +
          '/unit' +
          (num('goal') > 0 ? ' · Target ' + money(goal) + '/unit for ' + money(num('goal')) + '/month' : '');
        if (num('vacancy') || num('variable'))
          summary += ' · Vacancy ' + fmt(num('vacancy')) + '% · Variable costs ' + fmt(num('variable')) + '%';
        if (entered('rent')) {
          result = net;
          note =
            net < -0.005 ? 'Monthly shortfall after expenses.' : 'After estimated expenses and debt payments.';
          rows.unshift(['Annual cash flow', money(net * 12)]);
          summary += ' · Rent ' + money(num('rent')) + '/unit · Net ' + money(net) + '/month';
        } else note = 'Add a rent to see expected monthly cash flow.';
      } else note = 'Enter the monthly payment or fixed costs to see the rent you’d need.';
    } else if (ok && mode === 'value') {
      heading = 'Estimated equity';
      if (entered('value') && entered('debt')) {
        result = num('value') - num('debt');
        note = 'Property value less remaining debt. Equity includes your contribution.';
        summary =
          'Completed value ' +
          money(num('value')) +
          ' · Debt ' +
          money(num('debt')) +
          ' · Equity ' +
          money(result);
      } else note = 'Enter the completed value and debt balance. Use 0 if paid in full.';
      if (entered('value') && (layout !== 'adu' || entered('before'))) {
        const uplift = num('value') - num('before');
        if (layout === 'adu') {
          rows.push(['Value added by ADU', money(uplift)]);
          summary += ' · ADU value change ' + money(uplift);
        }
        if (entered('cost')) {
          const diff = uplift - num('cost');
          rows.push([layout === 'adu' ? 'Value added less ADU cost' : 'Value less total cost', money(diff)]);
          summary +=
            (layout === 'adu' ? ' · Added value less ADU cost ' : ' · Value less total cost ') + money(diff);
        }
      }
    } else if (ok) {
      heading = lots ? 'Profit if all lots sell' : 'Estimated sale profit';
      const total = num('land') + num('build') + num('carry') + num('other') + num('lotfee') * n;
      const rate = 1 - num('fee') / 100;
      const sales = num('price') * (lots ? n : 1);
      const profit = sales * rate - total;
      if ((!lots || n >= 2) && entered('land') && entered('build')) {
        const brk = ceil(total / (rate * (lots ? n : 1)));
        rows = [
          ['Costs before selling fees', money(total)],
          [lots ? 'Break-even / lot' : 'Break-even sale', money(brk)],
        ];
        summary = 'Project cost ' + money(total) + ' · Break-even ' + money(brk) + (lots ? '/lot' : '');
        if (entered('price')) {
          result = profit;
          note = 'Before income tax. Unfilled optional costs count as zero.';
          rows.push(
            lots && ['Gross lot sales', money(sales)],
            ['After selling fees', money(sales * rate)],
            ['Profit margin', sales > 0 ? fmt((100 * profit) / sales) + '%' : 'N/A'],
          );
          summary +=
            ' · ' +
            (lots ? 'Per lot ' : 'Sale ') +
            money(num('price')) +
            ' · Selling fees ' +
            fmt(num('fee')) +
            '% · Estimated profit ' +
            money(profit);
        } else note = 'Add a sale price to calculate projected profit.';
      } else
        note = lots
          ? 'Enter lot count, tract cost and total development costs to begin.'
          : 'Enter land and building costs to begin. Use 0 for any that do not apply.';
    }
    if (!ok) {
      heading = 'Check the inputs';
      note = 'Correct the highlighted values to update the estimate.';
    }
    set('headline', heading);
    set('outcome', result === null ? '' : money(result));
    set('result-note', note);
    facts('details', rows);
    by('outcome').classList.toggle('long', result !== null && money(result).length > 11);
    by('include-wrap').hidden = !summary;
    const attach = summary && by('share-result').checked;
    const details = {};
    if (attach) details.estimate = modes[mode] + ' · ' + summary.replace(/^ · /, '');
    if (rent && by('rent-help').checked) details.help = 'yes';
    if (rent && kind === 'adu') details.rentScope = owner ? 'adu' : 'both';
    by('discuss').href = connect(p, details);
  }
  container.addEventListener('input', (e) => {
    if (!['layout', 'county'].includes(e.target.id)) compute();
  });
  container.addEventListener('change', (e) => {
    if (e.target.id === 'layout') {
      remember();
      layout = val('layout');
      fields();
    } else {
      county = val('county');
      compute();
    }
  });
  calc.querySelectorAll('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      if (mode === b.dataset.tab) return;
      remember();
      mode = b.dataset.tab;
      fields();
    }),
  );
  ['share-result', 'rent-help'].forEach((id) => by(id).addEventListener('change', compute));
  by('calc-reset').addEventListener('click', () => {
    delete cache[key()];
    fields();
  });
  by('share-result').checked = back?.share !== false;
  fields();
  onLeave(() => {
    remember();
    return { mode, layout, county, cache, share: by('share-result').checked };
  });
  window.addEventListener('pageshow', () =>
    setTimeout(() => {
      county = val('county');
      compute();
    }, 0),
  );
})();
