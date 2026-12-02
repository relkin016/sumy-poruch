(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const PLACEHOLDER = 'MEGA_LINK_PLACEHOLDER';

  // Тема: system -> dark -> light, вибір зберігається в localStorage.
  const root = document.documentElement;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* приватний режим */ } },
  };
  const applyTheme = (t) => (t ? root.setAttribute('data-theme', t) : root.removeAttribute('data-theme'));
  applyTheme(store.get('theme'));
  $('themeBtn').addEventListener('click', () => {
    const next = { '': 'dark', dark: 'light', light: '' }[root.getAttribute('data-theme') || ''];
    applyTheme(next);
    store.set('theme', next);
  });

  $('year').textContent = new Date().getFullYear();

  const formatSize = (bytes) => (bytes / 1024 / 1024).toFixed(1) + ' МБ';

  fetch('release.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rel) => {
      $('ver').textContent = 'Версія ' + rel.version;
      $('dlMeta').textContent = [formatSize(rel.size), 'Android ' + rel.minAndroid + '+', rel.date].join(' · ');
      $('heroMeta').textContent = 'v' + rel.version + ' · ' + formatSize(rel.size) + ' · Android ' + rel.minAndroid + '+';

      const link = $('apkLink');
      if (!rel.url || rel.url === PLACEHOLDER) {
        link.textContent = 'Посилання скоро буде';
        link.classList.add('disabled');
        link.setAttribute('aria-disabled', 'true');
        link.removeAttribute('href');
      } else {
        link.href = rel.url;
        link.target = '_blank';
      }
    })
    .catch(() => { $('dlMeta').textContent = 'Не вдалося завантажити дані про реліз.'; });
})();