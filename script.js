const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });
  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const certGrid = document.querySelector('#cert-grid');
const searchInput = document.querySelector('#cert-search');
const filterButtons = [...document.querySelectorAll('.filter-button')];
let certificates = [];
let activeFilter = 'Todos';

function renderCertificates() {
  if (!certGrid) return;
  const query = (searchInput?.value || '').trim().toLocaleLowerCase('pt-BR');
  const filtered = certificates.filter((cert) => {
    const matchesFilter = activeFilter === 'Todos' || cert.category === activeFilter;
    const haystack = `${cert.title} ${cert.issuer} ${cert.detail}`.toLocaleLowerCase('pt-BR');
    return matchesFilter && haystack.includes(query);
  });
  certGrid.innerHTML = '';
  if (!filtered.length) {
    certGrid.innerHTML = '<div class="empty-state">Nenhum certificado encontrado com esse termo.</div>';
    return;
  }
  const fragment = document.createDocumentFragment();
  filtered.forEach((cert) => {
    const card = document.createElement('article');
    card.className = 'cert-card';
    const link = document.createElement('a');
    link.className = 'cert-preview';
    link.href = cert.file;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', `Abrir ${cert.title}`);
    const image = document.createElement('img');
    image.src = cert.preview;
    image.alt = `Prévia do certificado ${cert.title}`;
    image.loading = 'lazy';
    link.appendChild(image);
    const info = document.createElement('div');
    info.className = 'cert-info';
    const category = document.createElement('div');
    category.className = 'cert-category';
    category.textContent = cert.category;
    const title = document.createElement('h3');
    title.textContent = cert.title;
    const issuer = document.createElement('p');
    issuer.textContent = cert.issuer;
    info.append(category, title, issuer);
    card.append(link, info);
    fragment.appendChild(card);
  });
  certGrid.appendChild(fragment);
}

if (certGrid) {
  fetch('assets/certificados.json')
    .then((response) => {
      if (!response.ok) throw new Error('Não foi possível carregar a lista de certificados.');
      return response.json();
    })
    .then((data) => {
      certificates = data;
      const count = document.querySelector('#total-count');
      if (count) count.textContent = String(certificates.length);
      renderCertificates();
    })
    .catch(() => {
      certGrid.innerHTML = '<div class="empty-state">Não foi possível carregar os certificados. Abra o site por um servidor local para habilitar a galeria.</div>';
    });
}
filterButtons.forEach((button) => button.addEventListener('click', () => {
  filterButtons.forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  activeFilter = button.dataset.filter || 'Todos';
  renderCertificates();
}));
searchInput?.addEventListener('input', renderCertificates);

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}
