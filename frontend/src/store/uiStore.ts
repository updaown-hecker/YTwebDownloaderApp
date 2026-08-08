import { create } from 'zustand';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'theme';

/** Read the persisted theme, defaulting to dark on first visit. */
function readPersistedTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

/** Keep the <html> class and localStorage in sync with the active theme. */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add(theme);
  root.classList.remove(theme === 'dark' ? 'light' : 'dark');
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore write failures (e.g. private mode) */
  }
}

interface UIState {
  theme: Theme;
  mobileNavOpen: boolean;
  toggleTheme: () => void;
  setMobileNavOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: readPersistedTheme(),
  mobileNavOpen: false,
  toggleTheme: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    set({ theme: next });
  },
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
}));
