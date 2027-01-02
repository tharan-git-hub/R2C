import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext();

export const ACCENT_COLORS = [
  { id: 'orange', label: 'Orange', swatch: '#ff5f1f' },
  { id: 'yellow', label: 'Yellow', swatch: '#eab308' },
  { id: 'blue', label: 'Blue', swatch: '#3b82f6' },
  { id: 'green', label: 'Green', swatch: '#10b981' },
  { id: 'purple', label: 'Purple', swatch: '#a855f7' },
  { id: 'pink', label: 'Pink', swatch: '#ec4899' },
  { id: 'none', label: 'No Color', swatch: '#737373' },
];

const VALID_ACCENTS = new Set([...ACCENT_COLORS.map((item) => item.id), 'custom']);
const DEFAULT_CUSTOM_COLOR = '#06b6d4';
const HEX_COLOR_RE = /^#[\da-f]{6}$/i;

const CUSTOM_CSS_VARS = [
  '--color-accent-primary',
  '--color-accent-secondary',
  '--color-accent-hover',
  '--accent-rgb',
  '--accent-rgb-2',
  '--accent-on-primary',
  '--accent-glyph-dark',
  '--accent-glyph-light',
];

function hexToRgb(hex) {
  const clean = hex.slice(1);
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function rgbToHex({ r, g, b }) {
  const toHex = (n) => clampByte(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mixRgb(rgb, target, amount) {
  return {
    r: rgb.r + (target.r - rgb.r) * amount,
    g: rgb.g + (target.g - rgb.g) * amount,
    b: rgb.b + (target.b - rgb.b) * amount,
  };
}

function getContrastText({ r, g, b }) {
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#171717' : '#ffffff';
}

function applyCustomAccentVars(root, hex) {
  const base = hexToRgb(hex);
  const lighter = mixRgb(base, { r: 255, g: 255, b: 255 }, 0.28);
  const darker = mixRgb(base, { r: 0, g: 0, b: 0 }, 0.2);
  const lightGlyph = mixRgb(base, { r: 0, g: 0, b: 0 }, 0.25);

  root.style.setProperty('--color-accent-primary', hex);
  root.style.setProperty('--color-accent-secondary', rgbToHex(lighter));
  root.style.setProperty('--color-accent-hover', rgbToHex(darker));
  root.style.setProperty('--accent-rgb', `${base.r}, ${base.g}, ${base.b}`);
  root.style.setProperty(
    '--accent-rgb-2',
    `${clampByte(lighter.r)}, ${clampByte(lighter.g)}, ${clampByte(lighter.b)}`
  );
  root.style.setProperty('--accent-on-primary', getContrastText(base));
  root.style.setProperty(
    '--accent-glyph-dark',
    `rgba(${clampByte(lighter.r)}, ${clampByte(lighter.g)}, ${clampByte(lighter.b)}, 0.16)`
  );
  root.style.setProperty(
    '--accent-glyph-light',
    `rgba(${clampByte(lightGlyph.r)}, ${clampByte(lightGlyph.g)}, ${clampByte(lightGlyph.b)}, 0.22)`
  );
}

function clearCustomAccentVars(root) {
  for (const name of CUSTOM_CSS_VARS) {
    root.style.removeProperty(name);
  }
}

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : false;
  });

  const [accent, setAccentState] = useState(() => {
    const savedAccent = localStorage.getItem('accent');
    return savedAccent && VALID_ACCENTS.has(savedAccent) ? savedAccent : 'orange';
  });

  const [customColor, setCustomColorState] = useState(() => {
    const saved = localStorage.getItem('accentCustomColor');
    return saved && HEX_COLOR_RE.test(saved) ? saved : DEFAULT_CUSTOM_COLOR;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    localStorage.setItem('accent', accent);
    localStorage.setItem('accentCustomColor', customColor);
    root.dataset.accent = accent;

    if (accent === 'custom') {
      applyCustomAccentVars(root, customColor);
    } else {
      clearCustomAccentVars(root);
    }
  }, [accent, customColor]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const setAccent = useCallback((nextAccent) => {
    if (VALID_ACCENTS.has(nextAccent)) {
      setAccentState(nextAccent);
    }
  }, []);

  const setCustomColor = useCallback((nextHex) => {
    if (HEX_COLOR_RE.test(nextHex)) {
      setCustomColorState(nextHex.toLowerCase());
      setAccentState('custom');
    }
  }, []);

  const value = useMemo(
    () => ({
      isDark,
      toggleTheme,
      accent,
      setAccent,
      accentColors: ACCENT_COLORS,
      customColor,
      setCustomColor,
    }),
    [isDark, toggleTheme, accent, setAccent, customColor, setCustomColor]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
