(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('#theme-toggle');
  const menuButton = document.querySelector('#menu-toggle');
  const navigation = document.querySelector('#primary-nav');
  const copyButton = document.querySelector('#copy-email');
  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('[data-category]'));

  const storedTheme = (() => { try { return localStorage.getItem('sidhant-portfolio-theme'); } catch { return null; } })();
  if (storedTheme === 'light' || storedTheme === 'dark') root.dataset.theme = storedTheme;

  function updateThemeLabel() {
    const isLight = root.dataset.theme === 'light';
    themeButton?.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    if (themeButton) themeButton.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
  }
  updateThemeLabel();
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('sidhant-portfolio-theme', root.dataset.theme); } catch {}
    updateThemeLabel();
  });

  function closeMenu() {
    navigation.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  }
  menuButton?.addEventListener('click', () => {
    const opening = !navigation.classList.contains('is-open');
    navigation.classList.toggle('is-open', opening);
    menuButton?.setAttribute('aria-expanded', String(opening));
    menuButton?.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
  });
  navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (event) => {
    if (menuButton && navigation && !menuButton.contains(event.target) && !navigation.contains(event.target)) closeMenu();
  });

  filterButtons.forEach(button => button.addEventListener('click', () => {
    const selection = button.dataset.filter;
    filterButtons.forEach(b => {
      const active = b === button;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    projectCards.forEach(card => {
      const show = selection === 'all' || card.dataset.category.split(' ').includes(selection);
      card.hidden = !show;
    });
  }));

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.07, rootMargin: '0px 0px 24px 0px' });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
  }

  copyButton?.addEventListener('click', async () => {
    const label = copyButton.querySelector('span');
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copy);
      label.textContent = 'Email copied';
    } catch {
      label.textContent = 'Email: ' + copyButton.dataset.copy;
    }
    window.setTimeout(() => { label.textContent = 'Copy email'; }, 2000);
  });
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
