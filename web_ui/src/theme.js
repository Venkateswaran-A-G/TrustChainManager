const DARK_KEY = 'tc_dark';

export function isDark() {
  const saved = localStorage.getItem(DARK_KEY);
  if (saved !== null) return saved === '1';
  // Default to dark mode for TrustChain
  return true;
}

export function applyTheme() {
  if (isDark()) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  updateIcon();
}

export function toggleTheme() {
  const d = !isDark();
  localStorage.setItem(DARK_KEY, d ? '1' : '0');
  applyTheme();
  return d;
}

function updateIcon() {
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = isDark() ? 'dark_mode' : 'light_mode';
}

applyTheme();
