const select = selector => document.querySelector(selector);
const inline = value => marked.parseInline(value.trim());

async function read(name) {
  const response = await fetch('test-home/content/' + name + '.md');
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
      const response = await fetch('test-home/content/bibtex/' + encodeURIComponent(file));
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


function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.innerHTML = content;
  if (className) node.className = className;
  return node;
}
(async () => {
  const names = ['profile','about','navigation','selected-publications'];
  const content = Object.fromEntries(await Promise.all(names.map(async name => [name, await read(name)])));
  select('#identity').innerHTML = marked.parse(content.profile);
  select('#identity').querySelectorAll('a').forEach(link => {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  select('#about').innerHTML = marked.parse(content.about);
  select('nav').innerHTML = inline(content.navigation);
  select('nav a').setAttribute('aria-current','page');
  select('#papers').append(...entries(content['selected-publications']).map(paper));
})().catch(error => {
  console.error(error);
  select('#about').textContent = 'Preview could not load. Please use the local preview server.';
});
