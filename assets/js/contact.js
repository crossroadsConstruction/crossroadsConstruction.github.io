/* Crossroads Construction Co. | Formspark routing. Recipient addresses belong in Formspark. */
(() => {
  'use strict';

  const config = {
    endpoint: 'https://submit-form.com/WwLeQG85n', // All inquiry types.

    turnstileSiteKey: '', // Optional PUBLIC key. Set the matching secret only in Formspark.
  };

  const root = document.getElementById('inquiry');
  if (!root) return;
  const get = (id) => root.querySelector('#ci-' + id);
  const form = get('form');
  const fields = get('fields');
  const tabs = [...root.querySelectorAll('button[data-route]')];
  const query = new URLSearchParams(location.search);
  const param = (key, max = 250) => (query.get(key) || '').trim().slice(0, max);
  const owns = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const serviceCounties = ['Cameron', 'Hidalgo', 'Willacy', 'Other'];
  const lotChoices = ['I own the property', 'Under contract', 'Considering a site', 'Still looking'];

  // Each project type has two optional questions and a short planning tip.
  const types = {
    home: {
      label: 'Custom home',
      questions: [
        ['lot', 'Property status', lotChoices],
        ['size', 'Approximate living area', '1,850 sq ft'],
      ],
      title: 'Think beyond square feet.',
      tip: 'Which rooms should face the yard? Think about the spaces you’ll use every day.',
    },
    adu: {
      label: 'Casita / ADU',
      questions: [
        [
          'use',
          'Who will use it?',
          ['Family or guests', 'Rental income', 'Long-term tenants', 'Short-term visitors', 'Still deciding'],
        ],
        ['lot', 'Property status', lotChoices],
      ],
      title: 'Walk the route to the door.',
      tip: 'Can you reach the casita from the street without crossing the main patio?',
    },
    multi: {
      label: 'Multifamily',
      questions: [
        ['units', 'Number of homes', ['2 homes', '3 homes', '4 homes', '5 or more', 'Still deciding']],
        [
          'use',
          'How will you use them?',
          [
            'Live in one and rent the rest',
            'Rent all homes',
            'Share with family',
            'Sell the whole building',
            'Still deciding',
          ],
        ],
      ],
      title: 'Who gets the quiet side?',
      tip: 'Which rooms share walls? Consider where cars, entrances and utilities will go.',
    },
    development: {
      label: 'Subdivision planning and development',
      questions: [
        ['tract', 'Tract size or frontage', 'Acres or feet of road frontage'],
        ['lots', 'Target lot count', 'Four lots, two phases, undecided…'],
      ],
      title: 'What needs to happen first?',
      tip: 'What road access and utilities are in place? Which lots would you build on, keep or sell?',
    },
    land: {
      label: 'Land and site planning',
      questions: [
        ['lot', 'Property status', lotChoices],
        ['area', 'Lot size or acreage', '65 × 120 ft or 2.5 acres'],
      ],
      title: 'A parcel is a starting point.',
      tip: 'Describe what you want to build and where you are looking. If you have a parcel in mind, note the road access, visible utilities and anything you hope to preserve.',
    },
    addition: {
      label: 'Structural addition',
      questions: [
        ['space', 'What would you add?', 'Bedroom, office, garage…'],
        ['size', 'Approximate new area', '450 sq ft'],
      ],
      title: 'Start where the rooms meet.',
      tip: 'Which room would you walk through to reach the addition? A photo or a quick sketch of that connection can help frame the first conversation.',
    },
    deck: {
      label: 'Covered patio, deck or outdoor structure',
      questions: [
        ['structure', 'Structure type', 'Deck, pergola, patio cover…'],
        ['size', 'Rough dimensions', '12 × 24 ft'],
      ],
      title: 'Follow the afternoon shade.',
      tip: 'When do you want to use the space most? Note where the sun hits at that hour and how people will move between the house, the table and the yard.',
    },
    fence: {
      label: 'Fencing',
      questions: [
        ['material', 'Preferred material', 'Wood, metal…'],
        ['length', 'Approximate length', '180 linear ft'],
      ],
      title: 'Plan the openings first.',
      tip: 'Think about the widest vehicle or piece of equipment that needs a path into the yard. Everyday foot traffic might be easier with a second, smaller gate.',
    },
    epoxy: {
      label: 'Decorative epoxy flooring',
      questions: [
        ['area', 'Floor area', '450 sq ft or two-car garage'],
        [
          'slab',
          'Concrete condition',
          ['New slab', 'Bare concrete', 'Existing coating', 'Cracks or staining', 'Unsure'],
        ],
      ],
      title: 'Tell us about the concrete.',
      tip: 'A floor’s size is only part of the job. Mention any old paint, cracks or oil stains, along with how long the space can stay empty. Photos can follow by email.',
    },
    commercial: {
      label: 'Commercial building',
      questions: [
        ['use', 'Building use', 'Office, retail…'],
        ['size', 'Approximate area', '3,000 sq ft'],
      ],
      title: 'Picture a busy morning.',
      tip: 'Where do customers enter, how do deliveries arrive and which staff areas need privacy? A short description of a typical day helps shape the site discussion.',
    },
    industrial: {
      label: 'Light industrial',
      questions: [
        ['use', 'Building use', 'Workshop, storage…'],
        ['size', 'Approximate area', '6,000 sq ft'],
      ],
      title: 'Trace the largest delivery.',
      tip: 'What comes through the gate, where does it unload and how much room does it need to leave? Those movements help set priorities for doors, driveways and the yard.',
    },
    other: {
      label: 'Another project or still exploring',
      questions: [
        ['idea', 'What would help most?', 'Extra room, rental space…'],
        ['lot', 'Property status', lotChoices],
      ],
      title: 'Start with what you need.',
      tip: 'A little more privacy? A place for a parent to live nearby? Tell us what you wish your property could do, even if you haven’t settled on a design.',
    },
  };

  const routes = {
    project: {
      heading: 'What are you planning?',
      intro: 'If you’re still looking for land, enter a target area.',
      action: 'Send inquiry',
      next: 'We’ll start with the site, budget and next steps.',
      after: 'Thanks for sharing your plans.',
      message: 'We’ll review the project and follow up about the next step.',
    },
    bid: {
      heading: 'What should we price?',
      intro: 'Include a scope, location and deadline. Add a shared link if plans are available.',
      action: 'Send invitation',
      label: 'Bid invitation',
      title: 'Make the scope clear.',
      tip: 'Which trades, materials or alternates should the price cover? Include any site walk dates and the revision number on the drawings. Sensitive plans can be arranged separately.',
      next: 'We’ll check the schedule and confirm whether we can submit a bid before the deadline.',
      after: 'Thanks for the invitation.',
      message: 'We’ll review the scope and timing, then confirm separately whether we can submit a bid.',
    },
    work: {
      heading: 'Introduce yourself or your crew.',
      intro: 'Tell us your trade and service area. This is an introduction for future work.',
      action: 'Send introduction',
      label: 'Trade partners and individuals',
      title: 'Show us a job you know well.',
      tip: 'Tell us what you handled on a recent project, the kind of work you want next and how far you travel. A link to a few photos is welcome.',
      next: 'This is a contact list for future work. Choose in the next step whether you’d like us to keep your details for future projects.',
      after: 'Thanks for introducing yourself.',
      message: 'We’ll use your details to review this introduction.',
    },
  };

  // Project and estimate links use a local fragment. Carry only the visible, editable summary.
  const plan = new URLSearchParams(location.hash.slice(1));
  const read = (key, max = 150) => (plan.get(key) || '').trim().slice(0, max);
  const member = (key, arr) => (arr.includes(read(key)) ? read(key) : '');
  const type = owns(types, read('type')) ? read('type') : owns(types, param('type')) ? param('type') : '';
  const county =
    member('county', serviceCounties) ||
    serviceCounties.find((c) => c.toLowerCase() === param('county').toLowerCase()) ||
    '';
  const place = member('status', lotChoices);
  const d = { type, county };
  const transfer = [];
  const numeric = (k, min, max) => {
    const n = Number(read(k));
    return n >= min && n <= max && Number.isFinite(n)
      ? n.toLocaleString('en-US', { maximumFractionDigits: 3 })
      : '';
  };
  const area = numeric('area', 1, 1000000);
  const uses = {
    value: 'Personal use',
    family: 'Family or guests',
    sale: 'Build to sell',
    rent: 'Rental income',
    live: 'Live in one, rent the rest',
    lots: 'Sell the lots',
  };
  const goal = owns(uses, read('use')) ? uses[read('use')] : '';
  if (['home', 'adu'].includes(type)) d.lot = place;
  else if (place) d.stage = place;
  if (type === 'home' && area) d.size = area + ' sq ft';
  if (type === 'multi') {
    const count = read('units') || param('units');
    d.units = ['2', '3', '4'].includes(count) ? count + ' homes' : count === '5' ? '5 or more' : '';
    if (area) transfer.push(area + ' sq ft per home');
    if (d.units !== '5 or more') {
      if (read('use') === 'live') d.use = 'Live in one and rent the rest';
      if (read('use') === 'rent') d.use = 'Rent all homes';
      if (read('use') === 'sale') d.use = 'Sell the whole building';
    }
  }
  if (type === 'development') {
    const acres = numeric('acres', 0.001, 1000000),
      front = numeric('front', 1, 1000000);
    d.tract = [acres && acres + (acres === '1' ? ' acre' : ' acres'), front && front + ' ft frontage']
      .filter(Boolean)
      .join(', ');
    d.lots = numeric('lots', 2, 10000);
  }
  if (type === 'adu') {
    if (['family', 'rent'].includes(read('use'))) d.use = goal;
    if (read('use') === 'rent' && read('rentScope') === 'both') transfer.push('Rent the main home and ADU.');
    const style = member('style', ['Detached casita', 'Attached suite', 'Above a garage']);
    if (style) transfer.push(style);
    if (area) transfer.push(area + ' sq ft');
  }
  if (goal && !d.use && type !== 'development') transfer.push(goal);
  if (read('help') === 'yes') transfer.push('Please include rental management in our discussion.');
  if (read('estimate', 620)) transfer.push(read('estimate', 620));
  if (transfer.length) d.summary = transfer.join('\n');
  const drafts = {
    project: d,
    bid: { zone: 'Central' },
    work: { role: param('role') === 'individual' ? 'individual' : 'trade' },
  };
  const campaign = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'ref']) {
    if (param(key)) campaign[key] = param(key);
  }
  let route = owns(routes, param('route')) ? param('route') : 'project';
  let step = 1;
  let busy = false;
  let sent = false;
  let challengeId;
  let challengeLoader;
  let challengeSerial = 0;
  let labels = {};
  const data = () => drafts[route];
  const currentType = () => (owns(types, data().type) ? types[data().type] : types.other);

  function endpoint() {
    const raw = config.endpoint.trim();
    const id = raw.replace(/^https:\/\/submit-form\.com\//, '').replace(/\/$/, '');
    return /^[A-Za-z0-9_-]+$/.test(id) ? 'https://submit-form.com/' + id : '';
  }

  function add(key, title, hint, options = {}) {
    const label = document.createElement('label');
    const select = Array.isArray(hint);
    const area = options.type === 'textarea';
    const control = document.createElement(select ? 'select' : area ? 'textarea' : 'input');
    labels[key] = title;
    label.className = options.full ? 'ci-full' : '';
    label.textContent = title + (options.required ? ' *' : '');
    if (select) {
      if (!['zone', 'role'].includes(key)) control.add(new Option(options.prompt || 'Choose if known', ''));
      hint.forEach((item) =>
        control.add(Array.isArray(item) ? new Option(item[1], item[0]) : new Option(item, item)),
      );
    } else {
      if (area) control.rows = options.rows || 3;
      else control.type = options.type || 'text';
      control.maxLength = area ? 3000 : 150;
      control.placeholder = hint;
    }
    control.autocomplete = options.auto || 'off';
    control.id = 'ci-field-' + key;
    control.name = key;
    control.required = Boolean(options.required);
    if (data()[key]) control.value = data()[key];
    label.append(control);
    fields.append(label);
  }

  function projectQuestions() {
    add(
      'type',
      'Project type',
      Object.entries(types).map(([id, item]) => [id, item.label]),
      {
        full: true,
        prompt: 'Choose a project',
        required: true,
      },
    );
    add('city', 'City or ZIP code', 'City or ZIP', { required: true });
    add('county', 'County', serviceCounties);
    if (data().type) currentType().questions.forEach((q) => add(...q));
    if (!['home', 'adu', 'land'].includes(data().type))
      add('stage', 'Project stage', 'Considering a site, ready for pricing…');
    add('budget', 'Budget range', 'Optional');
    if (data().summary) {
      add('summary', 'Your summary (editable)', 'Optional summary', {
        type: 'textarea',
        rows: Math.min(
          9,
          Math.max(3, data().summary.split('\n').length + Math.ceil(data().summary.length / 62)),
        ),
        full: true,
      });
    }
    add(
      'notes',
      'Project notes',
      'What would you like to do with the property? Include any timing you have in mind.',
      {
        type: 'textarea',
        full: true,
        rows: data().notes?.length > 145 || data().notes?.includes('\n') ? 5 : 3,
      },
    );
  }

  function bidQuestions() {
    add('title', 'Project name', 'Palm Street duplex');
    add('city', 'City or ZIP code', 'San Benito', { required: true });
    add('scope', 'Scope to price', 'Which portions of the work should the bid cover?', {
      type: 'textarea',
      full: true,
      required: true,
    });
    add('due', 'Bid due date and time', '', { type: 'datetime-local', required: true });
    add('zone', 'Time zone', ['Central', 'Eastern', 'Mountain', 'Pacific', 'Other (include in scope)']);
    add('company', 'Company or organization', 'Company name', { auto: 'organization' });
    add('plans', 'Plans link', 'https://example.com/plans', { type: 'url' });
  }

  function workQuestions() {
    add(
      'role',
      'I’m interested in',
      [
        ['trade', 'Trade or subcontract work'],
        ['individual', 'Individual opportunities'],
      ],
      { full: true },
    );
    add('trade', 'Trade or skill', 'Framing, concrete…', { required: true });
    add('city', 'Service area', 'Cities or counties you cover', { required: true });
    if (data().role === 'trade')
      add('company', 'Business or crew name', 'Company name', { auto: 'organization' });
    add('availability', 'Availability', 'Weekdays, by project…', { full: data().role === 'individual' });
    add('portfolio', 'Work samples link', 'https://example.com/work', { type: 'url', full: true });
    add('experience', 'Relevant experience', 'Describe a recent project and your role.', {
      type: 'textarea',
      full: true,
    });
  }

  function contactDetails() {
    const live = Boolean(endpoint());
    add('name', 'Your name', 'Full name', { full: true, required: live, auto: 'name' });
    add('email', 'Email', 'you@example.com', { type: 'email', required: live, auto: 'email' });
    add('phone', 'Phone (optional)', '(956) 555-0100', { type: 'tel', auto: 'tel' });
    if (route === 'work') {
      const label = document.createElement('label');
      label.className = 'ci-full ci-consent';
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.name = 'retain';
      check.checked = data().retain === 'Yes';
      labels.retain = 'Consent to keep on roster';
      label.append(
        check,
        'Crossroads may keep my details on file and contact me about future work. Leave unchecked to limit use to this inquiry.',
      );
      fields.append(label);
    }
  }

  function saveFields() {
    for (const control of fields.querySelectorAll('[name]')) {
      data()[control.name] = control.type === 'checkbox' ? (control.checked ? 'Yes' : 'No') : control.value;
    }
  }

  function sidebar() {
    const current = route === 'project' ? currentType() : routes[route];
    get('topic').textContent = route === 'project' && !data().type ? 'Planning your build' : current.label;
    get('side-title').textContent = step === 1 ? current.title : 'Your inquiry';
    get('tip').textContent = step === 1 ? current.tip : 'Go back to change anything about the request.';
    get('next-tip').textContent =
      step === 2 && route === 'work'
        ? 'We’ll keep your information on the roster only if you opt in.'
        : routes[route].next;
    get('elevation').toggleAttribute('hidden', step === 2);
    const list = get('summary');
    list.hidden = step === 1;
    list.replaceChildren();
    if (step === 2) {
      for (const [label, value] of entries(false)) {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = value;
        row.append(dt, dd);
        list.append(row);
      }
    }
  }

  function entries(includeContact = true) {
    const result = [];
    for (const [key, label] of Object.entries(labels)) {
      if (!includeContact && ['name', 'email', 'phone', 'retain'].includes(key)) continue;
      let value = data()[key]?.trim();
      if (!value) continue;
      if (key === 'type') value = currentType().label;
      if (key === 'role') value = value === 'individual' ? 'Individual opportunities' : 'Trade partner';
      if (key === 'due') value = value.replace('T', ' ');
      result.push([key === 'summary' ? 'Project summary' : label, value, key]);
    }
    return result;
  }

  function clearStatus() {
    get('error').textContent = '';
    get('status').textContent = '';
    get('manual').hidden = true;
    get('draft').value = '';
  }

  function render(focus = '') {
    const live = Boolean(endpoint());
    clearStatus();
    stopChallenge();
    get('done').hidden = true;
    form.hidden = false;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.route === route));
    get('step').textContent = step === 1 ? '01 / 02  ·  Details' : '02 / 02  ·  Contact';
    get('preview').hidden = live;
    get('title').textContent =
      step === 1 ? routes[route].heading : live ? 'How can we reach you?' : 'Copy your draft.';
    get('instructions').textContent =
      step === 1
        ? routes[route].intro
        : live
          ? 'Fields with an asterisk are required. We’ll use your contact details to follow up.'
          : 'Online inquiries are not connected yet. Add optional contact details or just copy the information you entered.';
    get('help').hidden = live || step === 2;
    get('help').textContent = 'Preview only. You can copy your draft in the next step. Nothing will be sent.';
    get('back').hidden = step === 1;
    get('next').querySelector('span').textContent =
      step === 1 ? 'Continue' : live ? routes[route].action : 'Copy inquiry';
    get('copy').hidden = step === 1 || !live;
    fields.replaceChildren();
    if (step === 1) {
      labels = {};
      ({ project: projectQuestions, bid: bidQuestions, work: workQuestions })[route]();
    } else {
      contactDetails();
      if (live && config.turnstileSiteKey) showChallenge();
    }
    sidebar();
    if (focus) {
      const target = focus === 'title' ? get('title') : fields.querySelector('[name="' + focus + '"]');
      target?.focus({ preventScroll: true });
      if (focus === 'title') root.scrollIntoView({ block: 'start' });
    }
  }

  function valid() {
    for (const input of fields.querySelectorAll('[name]')) {
      input.setCustomValidity('');
      if (input.required && !input.value.trim()) input.setCustomValidity('Please complete this field.');
      if (input.type === 'url' && input.value && !/^https?:\/\//i.test(input.value.trim())) {
        input.setCustomValidity('Use a complete website address.');
      }
      if (!input.reportValidity()) return false;
    }
    return true;
  }

  function subject() {
    const d = data();
    let topic = '[PROJECT] ' + currentType().label;
    if (route === 'work') topic = (d.role === 'individual' ? '[WORK] ' : '[TRADE] ') + d.trade.trim();
    if (route === 'bid') topic = '[BID] ' + (d.title.trim() || 'Invitation to bid');
    const parts = ['Crossroads', topic.slice(0, 80), d.city?.trim().slice(0, 45) || d.county];
    if (route === 'bid') parts.push('Due ' + d.due.replace('T', ' ') + ' ' + d.zone);
    return parts
      .filter(Boolean)
      .join(' · ')
      .replace(/[\r\n\u2028\u2029]/g, ' ');
  }

  async function copyInquiry() {
    clearStatus();
    saveFields();
    const text = [
      'Crossroads Construction Co.',
      subject(),
      '',
      ...entries().map(([k, v]) => k + ': ' + v),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      get('status').textContent = 'Draft copied. Nothing was sent.';
    } catch {
      get('manual').hidden = false;
      get('draft').value = text;
      get('draft').focus();
      get('draft').select();
      get('status').textContent = 'Select and copy the text below. Nothing was sent.';
    }
  }

  // Load an optional challenge only at the contact step of a connected form.
  function stopChallenge() {
    challengeSerial++;
    if (challengeId != null && window.turnstile) window.turnstile.remove(challengeId);
    challengeId = undefined;
    get('human').hidden = true;
  }

  async function showChallenge() {
    const current = challengeSerial;
    get('human').hidden = false;
    try {
      if (!window.turnstile) {
        challengeLoader ||= new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
          script.addEventListener('load', resolve, { once: true });
          script.addEventListener('error', reject, { once: true });
          document.head.append(script);
        });
        await challengeLoader;
      }
      if (current !== challengeSerial) return;
      challengeId = window.turnstile.render(get('human'), {
        sitekey: config.turnstileSiteKey,
        size: get('human').clientWidth < 310 ? 'compact' : 'flexible',
      });
    } catch {
      challengeLoader = undefined;
      if (current === challengeSerial)
        get('error').textContent =
          'The verification could not load. Check your connection and try again, or copy your inquiry.';
    }
  }

  function lock(value) {
    busy = value;
    form.setAttribute('aria-busy', String(value));
    for (const item of [...tabs, ...fields.querySelectorAll('[name]'), ...form.querySelectorAll('button')])
      item.disabled = value;
    if (value) get('next').querySelector('span').textContent = 'Sending…';
    else get('next').querySelector('span').textContent = routes[route].action;
  }

  async function send() {
    clearStatus();
    const payload = { inquiry: routes[route].label || 'Project', ...campaign, _email: { subject: subject() } };
    for (const [label, value, key] of entries()) {
      const field = ['name', 'email', 'phone'].includes(key) ? key : label;
      payload[field] = value;
    }
    if (form.elements._honeypot.checked) {
      get('error').textContent = 'We could not verify this form. Please try again.';
      return;
    }
    payload._honeypot = '';
    if (config.turnstileSiteKey) {
      const token = challengeId != null ? window.turnstile.getResponse(challengeId) : '';
      if (!token) {
        get('error').textContent = 'Please complete the verification before sending.';
        if (!challengeLoader && challengeId == null) showChallenge();
        return;
      }
      payload['cf-turnstile-response'] = token;
    }
    lock(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    let accepted = false;
    try {
      const response = await fetch(endpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (response.status !== 200 || response.redirected) throw new Error('Rejected');
      const result = await response.json();
      accepted =
        result &&
        typeof result === 'object' &&
        !Array.isArray(result) &&
        !result.error &&
        result.success !== false;
    } catch {
      accepted = false;
    } finally {
      clearTimeout(timer);
      lock(false);
    }
    if (!accepted) {
      get('error').textContent =
        'We couldn’t confirm delivery. Your details are still here. Try again or copy your inquiry.';
      if (challengeId != null) window.turnstile.reset(challengeId);
      return;
    }
    const keep = route === 'work' && data().retain === 'Yes';
    const type = route === 'project' ? data().type : route === 'work' ? data().role : 'bid';
    stopChallenge();
    sent = true;
    form.hidden = true;
    fields.replaceChildren();
    drafts[route] = route === 'bid' ? { zone: 'Central' } : route === 'work' ? { role: 'trade' } : { type: '' };
    get('done').hidden = false;
    get('thanks').textContent = routes[route].after;
    get('message').textContent = keep
      ? 'We’ll keep your details on file and reach out if a future project fits.'
      : routes[route].message;
    get('summary').replaceChildren();
    get('summary').hidden = true;
    get('side-title').textContent = 'What’s next?';
    get('tip').textContent =
      route === 'work'
        ? 'If there’s a fit, we’ll reach out to discuss the scope, location and schedule.'
        : routes[route].next;
    get('elevation').removeAttribute('hidden');
    get('next-tip').textContent = 'Crossroads Construction Co. · Rio Grande Valley, Texas';
    get('thanks').focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
    root.dispatchEvent(new CustomEvent('crossroads:inquiry', { bubbles: true, detail: { route, type } }));
  }

  function start(next) {
    if (busy) return;
    if (!sent) saveFields();
    route = next;
    step = 1;
    sent = false;
    render('title');
  }

  fields.addEventListener('input', (event) => {
    event.target.setCustomValidity('');
    clearStatus();
  });
  fields.addEventListener('change', (event) => {
    const key = event.target.name;
    const summary = fields.querySelector('[name=summary]');
    if (summary && ['units', 'use', 'lots', 'size', 'tract'].includes(key)) {
      const rental = ['Rental income', 'Long-term tenants', 'Short-term visitors'];
      const sameRental =
        key === 'use' &&
        data().type === 'adu' &&
        rental.includes(data().use) &&
        rental.includes(event.target.value);
      if (!sameRental) {
        // Invalidate only generated lines. Leave personal notes intact.
        summary.value = summary.value
          .split('\n')
          .filter((line) => {
            if (
              key === 'use' &&
              [
                'Rent the main home and ADU.',
                'Please include rental management in our discussion.',
                'Personal use',
                'Build to sell',
              ].includes(line)
            )
              return false;
            return !['Home equity ·', 'Build & sell ·', 'Rental income ·', 'Lot sales ·'].some((x) =>
              line.startsWith(x),
            );
          })
          .join('\n');
        data().summary = summary.value;
      }
      data()[key] = event.target.value;
    }
    if (key === 'type' || key === 'role') {
      saveFields();
      // Keep common answers, never carry a project-specific answer to another service.
      if (key === 'type') {
        delete data().summary;
        delete data().stage;
        for (const item of Object.values(types)) {
          for (const [field] of item.questions) delete data()[field];
        }
      }
      render(key);
    }
  });
  for (const tab of tabs)
    tab.addEventListener('click', () => {
      if (tab.dataset.route !== route || sent) start(tab.dataset.route);
    });
  get('back').addEventListener('click', () => start(route));
  get('reset').addEventListener('click', () => start(route));
  get('copy').addEventListener('click', copyInquiry);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy || sent || !valid()) return;
    saveFields();
    if (step === 1) {
      step = 2;
      render('title');
    } else if (!endpoint()) {
      copyInquiry();
    } else {
      send();
    }
  });
  render();
  get('ui').hidden = false;
})();
