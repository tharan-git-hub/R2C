import { useState, useEffect, useContext, useRef, useId } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Code2,
  Menu,
  X,
  User,
  LogOut,
  Home,
  Star,
  Archive,
  Sun,
  Moon,
  Search,
  Palette,
  Check,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext.jsx';
import { useTheme } from '../Theme/ThemeContext.jsx';

function AccentPicker({ accent, setAccent, accentColors, customColor, setCustomColor, compact = false }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const colorInputId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const isCustom = accent === 'custom';
  const current = isCustom
    ? { id: 'custom', label: `Custom (${customColor.toUpperCase()})`, swatch: customColor }
    : accentColors.find((item) => item.id === accent) || accentColors[0];

  const handleCustomChange = (event) => {
    setCustomColor(event.target.value);
  };

  if (compact) {
    return (
      <div className="px-4 py-2.5">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          <Palette size={14} />
          <span>Accent color</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {accentColors.map((item) => {
            const active = item.id === accent;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAccent(item.id)}
                title={item.label}
                aria-label={`Set accent color to ${item.label}`}
                aria-pressed={active}
                className={`relative flex h-7 w-7 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                  active
                    ? 'border-neutral-900 dark:border-white scale-110'
                    : 'border-neutral-300/80 dark:border-white/20'
                }`}
                style={{
                  backgroundColor: item.swatch,
                }}
              >
                {active && <Check size={13} className="text-white drop-shadow" />}
              </button>
            );
          })}
          <label
            htmlFor={colorInputId}
            title={`Custom color (${customColor.toUpperCase()})`}
            aria-label="Pick a custom accent color"
            className={`relative flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-transform hover:scale-110 ${
              isCustom
                ? 'border-neutral-900 dark:border-white scale-110'
                : 'border-neutral-300/80 dark:border-white/20'
            }`}
            style={{
              background: isCustom
                ? customColor
                : 'conic-gradient(from 0deg, #ff5f1f, #eab308, #10b981, #3b82f6, #a855f7, #ec4899, #ff5f1f)',
            }}
          >
            {isCustom && <Check size={13} className="text-white drop-shadow pointer-events-none" />}
            <input
              id={colorInputId}
              type="color"
              value={customColor}
              onChange={handleCustomChange}
              aria-label="Custom accent color picker"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Change accent color"
        aria-expanded={open}
        title={`Accent: ${current.label}`}
        className="flex items-center gap-1.5 p-2 rounded-lg transition-colors text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
      >
        <span
          className="h-4 w-4 rounded-full border border-black/15 dark:border-white/25"
          style={{ backgroundColor: current.swatch }}
        />
        <Palette size={15} />
      </button>

      {open && (
        <div
          className="glass-chrome absolute right-0 top-full mt-2 w-48 rounded-xl border p-2.5 shadow-xl animate-fade-in"
          role="menu"
          aria-label="Accent color options"
        >
          <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Accent color
          </p>
          <div className="space-y-1">
            {accentColors.map((item) => {
              const active = item.id === accent;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setAccent(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors ${
                    active
                      ? 'bg-black/5 dark:bg-white/10 text-neutral-900 dark:text-white font-medium'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-4 w-4 rounded-full border border-black/15 dark:border-white/25"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <span>{item.label}</span>
                  </span>
                  {active && <Check size={14} />}
                </button>
              );
            })}
          </div>
          <div className="my-2 border-t border-black/10 dark:border-white/10" />
          <label
            htmlFor={colorInputId}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors ${
              isCustom
                ? 'bg-black/5 dark:bg-white/10 text-neutral-900 dark:text-white font-medium'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span
                className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full border border-black/15 dark:border-white/25"
                style={{
                  background: isCustom
                    ? customColor
                    : 'conic-gradient(from 0deg, #ff5f1f, #eab308, #10b981, #3b82f6, #a855f7, #ec4899, #ff5f1f)',
                }}
              />
              <span>Custom</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase text-neutral-500 dark:text-neutral-400">
                {customColor}
              </span>
              {isCustom && <Check size={14} />}
            </span>
            <input
              id={colorInputId}
              type="color"
              value={customColor}
              onChange={handleCustomChange}
              aria-label="Custom accent color picker"
              className="sr-only"
            />
          </label>
        </div>
      )}
    </div>
  );
}

function Navbar({ onOpenSearch }) {
  const { isDark, toggleTheme, accent, setAccent, accentColors, customColor, setCustomColor } = useTheme();
  const { isAuthenticated, logout } = useContext(AuthContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/login');
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const isActivePath = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinks = isAuthenticated
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: <Home size={16} /> },
        { to: '/mysnippet', label: 'My Snippets', icon: <Code2 size={16} /> },
        { to: '/collection', label: 'Collection', icon: <Archive size={16} /> },
        { to: '/profile', label: 'Profile', icon: <User size={16} /> },
      ]
    : [
        { to: '/', label: 'Home', icon: <Home size={16} /> },
        { to: '/features', label: 'Features', icon: <Star size={16} /> },
        { to: '/collection', label: 'Collection', icon: <Archive size={16} /> },
      ];

  return (
    <nav
      className="glass-chrome sticky top-0 z-50 transition-colors duration-200 border-b"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center space-x-2 font-bold text-lg tracking-tight transition-colors group text-neutral-900 dark:text-white"
            aria-label="R2C Home"
          >
            <div className="p-1.5 rounded-lg bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform group-hover:scale-105">
              <Code2 size={18} className="text-white" />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight">R2C</span>
              <span className="text-[10px] font-medium tracking-wider uppercase text-neutral-500 dark:text-neutral-400">
                Code Snippets
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const active = isActivePath(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                    active
                      ? 'text-[#FF5F1F] dark:text-[#FF854D] bg-black/5 dark:bg-white/10'
                      : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={onOpenSearch}
              className="ml-2 flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Open command palette"
            >
              <Search size={14} />
              <span className="hidden xl:inline">Search</span>
              <kbd className="rounded px-1.5 py-0.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400 bg-black/5 dark:bg-white/10">
                Ctrl K
              </kbd>
            </button>

            <AccentPicker
              accent={accent}
              setAccent={setAccent}
              accentColors={accentColors}
              customColor={customColor}
              setCustomColor={setCustomColor}
            />

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg transition-colors text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-500/10"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2 ml-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile right actions */}
          <div className="flex lg:hidden items-center gap-1">
            <button
              type="button"
              onClick={onOpenSearch}
              className="p-2 rounded-lg transition-colors text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Open command palette"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              onClick={toggleMobileMenu}
              className="p-2 rounded-lg transition-colors text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-black/10 dark:border-white/10 max-h-[calc(100vh-3.5rem)] overflow-y-auto animate-fade-in">
          <div className="container mx-auto px-4 py-3 space-y-1">
            {navLinks.map((link) => {
              const active = isActivePath(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMobileMenu}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                    active
                      ? 'text-[#FF5F1F] dark:text-[#FF854D] bg-black/5 dark:bg-white/10'
                      : 'text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="my-2 border-t border-black/10 dark:border-white/10" />

            <button
              type="button"
              onClick={() => {
                toggleTheme();
                closeMobileMenu();
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <AccentPicker
              accent={accent}
              setAccent={setAccent}
              accentColors={accentColors}
              customColor={customColor}
              setCustomColor={setCustomColor}
              compact
            />

            <div className="pt-2 border-t border-black/10 dark:border-white/10">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap transition-colors text-red-600 dark:text-red-400 hover:bg-red-500/10"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="btn btn-secondary justify-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="btn btn-primary justify-center"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
