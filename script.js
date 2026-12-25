const select = selector => document.querySelector(selector);
const inline = value => marked.parseInline(value.trim());

async function read(name) {
  const response = await fetch('content/' + name + '.md');
  if (!response.ok) throw Error(name);
  return (await response.text()).replaceAll('\r', '').trim();
}

function entries(source) {
  return source.split(/^## +/m).slice(1).map(block => {
    const [title, ...lines] = block.trim().split('\n');
    return {title, lines};
  });
}

function addCitation(actions, card, file) {
  const toggle = element('button', 'BibTeX');
  const panel = element('div', '', 'citation');
  const copy = element('button', 'Copy');
  const pre = element('pre');
  panel.id = 'bib-' + file.replace(/\.bib$/, '');
  panel.hidden = true;
  toggle.setAttribute('aria-controls', panel.id);
  toggle.setAttribute('aria-expanded', 'false');
  copy.setAttribute('aria-live', 'polite');
  panel.append(copy, pre);
  actions.append(toggle);
  card.append(panel);

  let citation;
  toggle.onclick = async () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (panel.hidden || citation) return;
    pre.textContent = 'Loading citation…';
    copy.disabled = true;
    try {
      const response = await fetch('content/bibtex/' + encodeURIComponent(file));
      const text = (await response.text()).trim();
      if (!response.ok || !text.startsWith('@')) throw Error(file);
      citation = text;
      pre.replaceChildren();
      for (const line of text.split('\n')) {
        const parts = line.match(/^(\s*\w+|@\w+)(.*)$/);
        if (parts) {
          const label = document.createElement('span');
          label.textContent = parts[1];
          pre.append(label, parts[2], '\n');
        } else pre.append(line);
      }
      copy.disabled = false;
    } catch {
      pre.textContent = 'Citation unavailable. Close and reopen to retry.';
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      copy.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Selected — press ⌘C or Ctrl+C';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2400);
  };
}

function paper({title, lines}) {
  const card = document.createElement('article');
  card.className = 'publication';
  const fields = {};
  const links = [];
  for (const line of lines) {
    const field = line.match(/^(Image|Authors|Venue|Highlight|BibTeX):\s*(.*)/i);
    if (field) fields[field[1].toLowerCase()] = field[2].trim();
    if (line.trim().startsWith('[')) links.push(inline(line));
  }
  if (fields.image) {
    const media = document.createElement('div');
    media.className = 'thumbnail';
    const [file, region] = fields.image.split('#');
    const image = new Image();
    image.alt = '';
    image.src = 'images/publications/' + file;
    // The three temporary thumbnails share a single mockup sprite.
    if (file === 'demo.png') media.dataset.demo = region;
    media.append(image);
    card.append(media);
  }
  if (!fields.image) card.insertAdjacentHTML('afterbegin','<div class="thumbnail blank" aria-hidden="true"></div>');
  const body = document.createElement('div');
  body.innerHTML = '<h3>' + inline(title) + '</h3>';
  for (const key of ['authors','venue','highlight']) {
    if (fields[key]) body.insertAdjacentHTML('beforeend', '<p class="'+key+'">'+inline(fields[key])+'</p>');
  }
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.innerHTML = links.join(' ');
  actions.querySelectorAll('a').forEach(a => {
    if (!a.getAttribute('href')) a.remove();
    else {
      a.dataset.label = a.textContent.trim();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
  body.className = 'paper-details';
  card.append(body);
  if (fields.bibtex) addCitation(actions, card, fields.bibtex);
  if (actions.childElementCount) body.append(actions);
  return card;
}

function renderPublications(page, source) {
  const sections = groups(source);
  const controls = element('div', '', 'view-switch');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Publication view');
  const results = element('div', '', 'publication-results');
  page.append(controls, results);

  function show(list) {
    for (const button of controls.children) {
      button.setAttribute('aria-pressed', String(button.dataset.view === (list ? 'list' : 'grid')));
    }
    results.replaceChildren();
    if (!list) {
      for (const {heading, cards} of sections) {
        results.append(element('h2', inline(heading)), ...cards.map(paper));
      }
      return;
    }

    const years = new Map();
    for (const {title, lines} of sections.flatMap(section => section.cards)) {
      const venue = lines.find(line => /^Venue:/i.test(line))?.slice(6).trim() || '';
      const year = /submission|under review|major revision/i.test(venue)
        ? 'Under review' : venue.match(/\b(?:19|20)\d{2}\b/)?.[0] || 'Undated';
      if (!years.has(year)) years.set(year, element('ul', '', 'year-list'));
      const item = element('li');
      const paperLine = lines.find(line => /^\[Paper\]\(/i.test(line.trim()));
      const link = paperLine && element('span', inline(paperLine)).querySelector('a[href]');
      item.append(element('strong', inline(title)));
      if (link) {
        link.textContent = 'Paper';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        item.append(' ', link);
      }
      const authors = lines.find(line => /^Authors:/i.test(line))?.slice(8).trim();
      if (authors) item.append(element('p', inline(authors), 'authors'));
      item.append(element('span', inline(venue)));
      const actions = element('div', '', 'actions');
      for (const line of lines.filter(line => /^\[(PDF|Website)\]\(/i.test(line.trim()))) {
        const resource = element('span', inline(line)).querySelector('a[href]');
        if (resource?.getAttribute('href')) {
          resource.dataset.label = resource.textContent.trim();
          resource.target = '_blank';
          resource.rel = 'noopener noreferrer';
          actions.append(resource);
        }
      }
      const bib = lines.find(line => /^BibTeX:/i.test(line))?.slice(7).trim();
      item.append(actions);
      if (bib) addCitation(actions, item, bib);
      if (!actions.childElementCount) actions.remove();
      years.get(year).append(item);
    }
    const order = [...years.keys()].sort((a,b) => (Number(b) || 0) - (Number(a) || 0));
    for (const year of order) results.append(element('h2', year), years.get(year));
  }

  for (const view of ['grid', 'list']) {
    const button = element('button', view === 'grid' ? 'Grid' : 'List');
    button.dataset.view = view;
    button.onclick = () => show(view === 'list');
    controls.append(button);
  }
  show(false);
}

function renderNews(feed, news) {
  for (const group of news.split(/^# +/m).filter(Boolean)) {
    const year = document.createElement(feed.id === 'updates' ? 'h3' : 'h2');
    year.textContent = group.split('\n')[0].trim();
    feed.append(year);
    for (const {title, lines} of entries(group)) {
      const item = document.createElement('p');
      const date = document.createElement('strong');
      date.textContent = title.replace(/\?$/, '') + ': ';
      item.append(date);
      const description = element('span',inline(lines.join(' ')));
      item.append(description);
      if (title.endsWith('?')) {
        description.insertAdjacentHTML('beforeend', ' <small>(day tentative)</small>');
      }
      feed.append(item);
    }
  }
}

function groups(source) {
  return source.split(/^# +/m).filter(part => part.trim()).map(part => ({
    heading: part.split('\n')[0].trim(), cards: entries(part)
  }));
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.innerHTML = content;
  if (className) node.className = className;
  return node;
}

function project({title, lines}) {
  const card = element('article', '', 'project');
  const photos = element('div', '', 'photos');
  const links = element('footer', '<strong>Publications</strong>');
  const description = [];
  for (const line of lines) {
    if (line.startsWith('![')) {
      const figure = element('figure', inline(line));
      const photo = figure.querySelector('img');
      if (photo?.alt) figure.append(element('figcaption', inline(photo.alt)));
      photos.append(figure);
    } else if (line.startsWith('[')) {
      links.insertAdjacentHTML('beforeend', inline(line));
    } else description.push(line);
  }
  card.append(element('h2', inline(title)));
  if (photos.childElementCount) card.append(photos);
  card.insertAdjacentHTML('beforeend', marked.parse(description.join('\n')));
  if (links.querySelector('a')) card.append(links);
  return card;
}

function detailsPage(page, source, services) {
  groups(source).forEach(({heading, cards}, index) => {
    const section = element('section');
    if (services || index) section.append(element('h2', inline(heading)));
    if (services && !index) {
      for (const {title, lines} of cards) {
        section.append(element('h3', inline(title)));
        for (const line of lines.filter(line => line.startsWith('- '))) {
          const [venue, dates, distinction] = line.slice(2).split('|');
          const entry = element('div', inline(venue), 'review');
          if (dates) entry.append(element('em', inline(dates)));
          if (distinction) entry.append(element('b', inline(distinction)));
          section.append(entry);
        }
      }
    } else {
      const grid = element('div', '', 'cards');
      for (const {title, lines} of cards) {
        const [date, ...details] = lines.filter(line => line.trim());
        const card = element('article');
        card.append(element('h3', inline(title)), element('div', inline(date || ''), 'date'));
        for (const line of details) card.append(element('p', inline(line)));
        grid.append(card);
      }
      section.append(grid);
    }
    page.append(section);
  });
}

async function load() {
  const names = ['profile','navigation','news','news-tab','about','selected-publications','publications','projects','services','awards'];
  const content = Object.fromEntries(await Promise.all(names.map(async name => [name, await read(name)])));
  select('#profile').innerHTML = marked.parse(content.profile);
  for (const link of select('#profile').querySelectorAll('a')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  select('nav').innerHTML = inline(content.navigation);
  renderNews(select('#updates'), content['news-tab']);

  function navigate() {
    const page = select('#page');
    const main = select('main');
    const links = [...select('nav').querySelectorAll('a[href^="#"]')];
    const current = links.find(link => link.hash === location.hash) || links[0];
    const route = current.hash.slice(1);
    links.forEach(link => link.removeAttribute('aria-current'));
    current.setAttribute('aria-current','page');
    document.title = 'Shaid Hasan | ' + current.textContent;
    main.dataset.route = route;
    page.replaceChildren();
    const selected = content['selected-publications'];
    select('aside').hidden = route !== 'about';
    page.setAttribute('aria-label', current.textContent);
    switch (route) {
      case 'about':
        page.append(element('div',marked.parse(content.about)));
        page.firstChild.id = 'about';
        page.append(element('h2','Selected Publications <a href="#publications">View all →</a>','featured'));
        page.append(...entries(selected).map(paper));
        break;
      case 'news':
        renderNews(page, content.news);
        break;
      case 'publications':
        renderPublications(page, content.publications);
        break;
      case 'projects':
        page.append(...entries(content.projects).map(project));
        break;
      case 'services':
      case 'awards':
        detailsPage(page,content[route],route === 'services');
        break;
    }
    main.scrollTop = 0;
    if (location.hash) {
      page.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  window.addEventListener('hashchange', navigate);
  navigate();
}
load().catch(error => {
  console.error(error);
  select('#page').innerHTML = 'Content unavailable. <a href="documents/CV.pdf">Open my CV</a>';
});
