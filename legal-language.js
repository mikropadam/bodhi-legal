(() => {
  const languages = new Set(['tr', 'en', 'es']);
  const buttons = [...document.querySelectorAll('[data-language]')];
  const localLinks = [...document.querySelectorAll('a[href]')].flatMap(link => {
    const href = link.getAttribute('href');
    if (!/^(?:\.\.\/)?(?:index|privacy|terms|deletion|support)\.html(?:[?#]|$)/.test(href)) {
      return [];
    }
    return [[link, href]];
  });

  const normalize = tag => {
    const code = (tag || '').toLowerCase().split(/[-_]/)[0];
    return languages.has(code) ? code : null;
  };

  function setLanguage(language, updateUrl = false) {
    document.documentElement.lang = language;
    const pickerLabel = { tr: 'Dil', en: 'Language', es: 'Idioma' }[language];
    const navigationLabel = { tr: 'Yasal sayfalar', en: 'Legal pages', es: 'Páginas legales' }[language];
    document.querySelector('[data-language-picker]')?.setAttribute('aria-label', pickerLabel);
    document.querySelector('[data-legal-navigation]')?.setAttribute('aria-label', navigationLabel);
    document.querySelectorAll('[data-' + language + ']').forEach(element => {
      element.textContent = element.dataset[language];
    });
    document.querySelectorAll('[data-view]').forEach(element => {
      element.hidden = element.dataset.view !== language;
    });
    buttons.forEach(button => {
      const pressed = button.dataset.language === language;
      button.setAttribute('aria-pressed', String(pressed));
      button.classList.toggle('active', pressed);
    });
    for (const [link, href] of localLinks) {
      const target = new URL(href, location.href);
      const linkLanguage = target.hash === '#english' ? 'en' : language;
      target.searchParams.set('lang', linkLanguage);
      link.setAttribute('href', href.split(/[?#]/)[0] + target.search + target.hash);
    }
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      if (url.hash === '#english' || url.hash === '#espanol') url.hash = '';
      history.replaceState(null, '', url);
    }
  }

  const params = new URLSearchParams(location.search);
  const anchorLanguage = { '#english': 'en', '#espanol': 'es' }[location.hash];
  const language = anchorLanguage || normalize(params.get('lang')) ||
    (navigator.languages || [navigator.language]).map(normalize).find(Boolean) || 'tr';
  setLanguage(language);
  buttons.forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.language, true));
  });
})();
