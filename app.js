(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const PLACEHOLDER = 'MEGA_LINK_PLACEHOLDER';
  let expectedHash = '';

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
      expectedHash = rel.sha256.toLowerCase();
      $('ver').textContent = 'Версія ' + rel.version;
      $('dlMeta').textContent = [formatSize(rel.size), 'Android ' + rel.minAndroid + '+', rel.date].join(' · ');
      $('heroMeta').textContent = 'v' + rel.version + ' · ' + formatSize(rel.size) + ' · Android ' + rel.minAndroid + '+';
      $('hash').textContent = expectedHash;
      $('fileName').textContent = rel.file;

      const prev = rel.previous;
      if (prev && prev.version) {
        $('prevRow').hidden = false;
        const pl = $('prevLink');
        pl.textContent = 'v' + prev.version + ' · ' + formatSize(prev.size) + ' · ' + prev.date;
        if (prev.url && prev.url !== PLACEHOLDER) pl.href = prev.url; else pl.removeAttribute('href');
        $('prevHash').textContent = (prev.sha256 || '').toLowerCase();
      }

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

  $('copyBtn').addEventListener('click', async () => {
    if (!expectedHash) return;
    try {
      await navigator.clipboard.writeText(expectedHash);
      $('copyBtn').textContent = 'Скопійовано ✓';
    } catch {
      getSelection().selectAllChildren($('hash'));
      $('copyBtn').textContent = 'Виділено';
    }
    setTimeout(() => { $('copyBtn').textContent = 'Копіювати'; }, 1800);
  });

  // Перевірка SHA-256 завантаженого файлу прямо в браузері.
  const result = $('verifyResult');
  const verify = async (file) => {
    if (!file) return;
    if (!crypto.subtle) {
      result.className = 'verify-result bad';
      result.textContent = 'Браузер не підтримує перевірку (потрібен HTTPS).';
      return;
    }
    result.className = 'verify-result';
    result.textContent = 'Рахуємо хеш ' + file.name + '…';
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const ok = hex === expectedHash;
    result.className = 'verify-result ' + (ok ? 'ok' : 'bad');
    result.textContent = ok
      ? '✓ Хеш збігається — файл справжній.'
      : '✗ Хеш не збігається! Не встановлюйте цей файл. Отримано: ' + hex;
  };

  const zone = $('dropZone');
  $('pickBtn').addEventListener('click', () => $('fileInput').click());
  $('fileInput').addEventListener('change', (e) => verify(e.target.files[0]));
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('over'); }));
  zone.addEventListener('drop', (e) => verify(e.dataTransfer.files[0]));
})();
