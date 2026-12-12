(() => {
  const languages = new Set(['tr', 'en', 'es', 'pt']);
  const anchors = { '#english': 'en', '#espanol': 'es' };
  const buttons = [...document.querySelectorAll('[data-language]')];
  const localLinks = [...document.querySelectorAll('a[href]')].flatMap(link => {
    const href = link.getAttribute('href');
    if (!/^(?:\.\.\/)?(?:index|legal\/index|privacy|terms|deletion|support)\.html(?:[?#]|$)/.test(href)) {
      return [];
    }
    return [[link, href]];
  });

  const normalize = tag => {
    const code = (tag || '').toLowerCase().split(/[-_]/)[0];
    return languages.has(code) ? code : null;
  };

  function setLanguage(language, updateUrl = false) {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
    const pickerLabel = { tr: 'Dil', en: 'Language', es: 'Idioma', pt: 'Idioma' }[language];
    const navigationLabel = { tr: 'Yasal sayfalar', en: 'Legal pages', es: 'Páginas legales', pt: 'Páginas legais' }[language];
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
      const linkLanguage = anchors[target.hash] || language;
      target.searchParams.set('lang', linkLanguage);
      link.setAttribute('href', href.split(/[?#]/)[0] + target.search + target.hash);
    }
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      if (anchors[url.hash]) url.hash = '';
      if (url.href !== location.href) history.pushState(null, '', url);
    }
  }

  function readLanguage() {
    const params = new URLSearchParams(location.search);
    const language = anchors[location.hash] || normalize(params.get('lang')) ||
      (navigator.languages || [navigator.language]).map(normalize).find(Boolean) || 'tr';
    setLanguage(language);
  }
  readLanguage();
  window.addEventListener('popstate', readLanguage);
  window.addEventListener('hashchange', readLanguage);
  buttons.forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.language, true));
  });
})();
