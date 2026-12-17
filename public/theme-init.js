(function initTheme() {
  try {
    var raw = localStorage.getItem('fortis.preferences.v1');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && (parsed.theme === 'dark' || parsed.theme === 'light')) {
        document.documentElement.dataset.theme = parsed.theme;
        document.documentElement.style.colorScheme = parsed.theme;
        return;
      }
    }
  } catch (e) {
    // Ignore storage errors and fall back to system preference
  }

  var prefersLight =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches;

  var initialTheme = prefersLight ? 'light' : 'dark';
  document.documentElement.dataset.theme = initialTheme;
  document.documentElement.style.colorScheme = initialTheme;
})();
