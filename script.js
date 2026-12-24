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

function paper({title, lines}) {
  const card = document.createElement('article');
  const fields = {};
  const links = [];
  for (const line of lines) {
    const field = line.match(/^(Image|Authors|Venue):\s*(.*)/i);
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
  const body = document.createElement('div');
  body.innerHTML = '<h3>' + inline(title) + '</h3>';
  for (const key of ['authors','venue']) {
    if (fields[key]) body.insertAdjacentHTML('beforeend', '<p class="'+key+'">'+inline(fields[key])+'</p>');
  }
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.innerHTML = links.join(' ');
  actions.querySelectorAll('a').forEach(a => {
    if (!a.getAttribute('href')) a.remove();
    else a.dataset.label = a.textContent;
  });
  if (actions.childElementCount) body.append(actions);
  card.append(body);
  return card;
}

function navigate() {
  const hash = location.hash || '#about';
  select('nav').querySelectorAll('a').forEach(a => {
    if (a.getAttribute('href') === hash) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (hash === '#news') select('#updates').focus();
}

async function load() {
  const [profile, about, news, publications, navigation] = await Promise.all(
    ['profile','about','news','selected-publications','navigation'].map(read)
  );
  select('#profile').innerHTML = marked.parse(profile);
  select('#about').innerHTML = marked.parse(about);
  select('nav').innerHTML = inline(navigation);
  for (const {title, lines} of entries(news)) {
    select('#updates').insertAdjacentHTML('beforeend','<div><h3>'+inline(title)+'</h3>'+marked.parse(lines.join('\n'))+'</div>');
  }
  select('#papers').append(...entries(publications).map(paper));
  window.addEventListener('hashchange', navigate);
  navigate();
}
load().catch(error => {
  console.error(error);
  select('#about').innerHTML = 'Homepage unavailable. <a href="documents/CV.pdf">Open my CV</a>';
});

const feed = select('#updates');
const track = document.createElement('div');
track.className = 'track';
track.setAttribute('aria-hidden','true');
const thumb = track.appendChild(document.createElement('span'));
select('#news').append(track);
function showPosition() {
  track.hidden = feed.scrollHeight <= feed.clientHeight;
  track.style.top = feed.offsetTop + 'px';
  thumb.style.height = 100 * feed.clientHeight / feed.scrollHeight + '%';
  thumb.style.transform = 'translateY(' + 100 * feed.scrollTop / feed.clientHeight + '%)';
}
feed.addEventListener('scroll', showPosition, {passive:true});
new ResizeObserver(showPosition).observe(feed);
new MutationObserver(showPosition).observe(feed, {childList:true});
