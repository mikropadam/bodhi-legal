(() => {
  const languages = new Set(['tr', 'en', 'es', 'pt', 'fr', 'de', 'hi']);
  const anchors = { '#english': 'en', '#espanol': 'es' };
  const normalize = tag => {
    const code = (tag || '').toLowerCase().split(/[-_]/)[0];
    // Match the app's language, optional script and optional region for Hindi.
    if (code === 'hi' && !/^hi(?:[-_][a-z]{4})?(?:[-_](?:[a-z]{2}|[0-9]{3}))?$/i.test(tag)) {
      return null;
    }
    return languages.has(code) ? code : null;
  };

  function readLanguage() {
    const params = new URLSearchParams(location.search);
    return anchors[location.hash] || normalize(params.get('lang')) ||
      (navigator.languages || [navigator.language]).map(normalize).find(Boolean) || 'tr';
  }

  const description = document.querySelector('meta[name="description"]');
  const originalDescription = description.content;

  function setMetadata(language) {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
    document.title = document.querySelector('title').dataset[language];
    description.content = description.getAttribute('data-description-' + language) || originalDescription;
  }

  // Loaded synchronously in the head, before any default-language body text.
  setMetadata(readLanguage());
  document.documentElement.style.display = 'none';
  document.addEventListener('DOMContentLoaded', () => {
    try {
      initialize();
    } finally {
      document.documentElement.style.removeProperty('display');
    }
  }, { once: true });

  function initialize() {
    const buttons = [...document.querySelectorAll('[data-language]')];
    const localLinks = [...document.querySelectorAll('a[href]')].flatMap(link => {
      const href = link.getAttribute('href');
      if (!/^(?:\.\.\/)?(?:index|legal\/index|privacy|terms|deletion|support)\.html(?:[?#]|$)/.test(href)) {
        return [];
      }
      return [[link, href]];
    });

    function setLanguage(language, updateUrl = false) {
      setMetadata(language);
      const pickerLabel = { tr: 'Dil', en: 'Language', es: 'Idioma', pt: 'Idioma', fr: 'Langue', de: 'Sprache', hi: 'भाषा' }[language];
      const navigationLabel = { tr: 'Yasal sayfalar', en: 'Legal pages', es: 'Páginas legales', pt: 'Páginas legais', fr: 'Informations juridiques', de: 'Rechtliche Hinweise', hi: 'कानूनी जानकारी' }[language];
      document.querySelector('[data-language-picker]')?.setAttribute('aria-label', pickerLabel);
      document.querySelector('[data-legal-navigation]')?.setAttribute('aria-label', navigationLabel);
      document.body.querySelectorAll('[data-' + language + ']').forEach(element => {
        element.textContent = element.dataset[language];
      });
      document.body.querySelectorAll('[data-view]').forEach(element => {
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

    const sync = () => setLanguage(readLanguage());
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    buttons.forEach(button => {
      button.addEventListener('click', () => setLanguage(button.dataset.language, true));
    });
  }
})();
