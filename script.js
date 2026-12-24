const controls = document.querySelector('.publication-controls');
const publications = [...document.querySelectorAll('.publication')];
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const search = document.querySelector('#publication-search');
let activeFilter = 'all';
function filterPublications() {
  const query = search.value.trim().toLocaleLowerCase();
  let count = 0;
  publications.forEach(publication => {
    const matches = (activeFilter === 'all' || publication.dataset.category === activeFilter) && publication.textContent.toLocaleLowerCase().includes(query);
    publication.hidden = !matches;
    if (matches) count++;
  });
  document.querySelector('#publication-count').textContent = `${count} of ${publications.length} publications`;
  document.querySelector('#no-results').hidden = count > 0;
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  filterButtons.forEach(item => {
    item.classList.toggle('selected', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  filterPublications();
}));
search.addEventListener('input', filterPublications);
controls.hidden = false;
filterPublications();
// Research links must also reveal papers hidden by a publication filter.
function revealLinkedPublication() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.classList.contains('publication')) {
    activeFilter = 'all';
    search.value = '';
    filterButtons.forEach(button => {
      button.classList.toggle('selected', button.dataset.filter === 'all');
      button.setAttribute('aria-pressed', String(button.dataset.filter === 'all'));
    });
    filterPublications();
    target.scrollIntoView({block: 'start'});
  }
}
window.addEventListener('hashchange', revealLinkedPublication);
revealLinkedPublication();
const navLinks = [...document.querySelectorAll('nav a')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
function updateNavigation() {
  let current = sections[0];
  sections.forEach(section => { if (section.getBoundingClientRect().top <= 150) current = section; });
  navLinks.forEach(link => {
    const active = link.getAttribute('href') === `#${current.id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let scheduled = false;
window.addEventListener('scroll', () => {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(() => { updateNavigation(); scheduled = false; });
  }
}, {passive: true});
updateNavigation();
