import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Code2, Menu, X, User, LogOut, Home, Star, Archive, Sun, Moon, Search } from 'lucide-react';
import { AuthContext } from '../context/AuthContext.jsx';
import { useTheme } from '../Theme/ThemeContext.jsx';

function Navbar({ onOpenSearch }) {
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, logout } = useContext(AuthContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { setIsMobileMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); setIsMobileMenuOpen(false); navigate('/login'); };
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const isActivePath = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinks = isAuthenticated ? [
    { to: '/dashboard', label: 'Dashboard', icon: <Home size={16} /> },
    { to: '/mysnippet', label: 'My Snippets', icon: <Code2 size={16} /> },
    { to: '/collection', label: 'Collection', icon: <Archive size={16} /> },
    { to: '/profile', label: 'Profile', icon: <User size={16} /> },
  ] : [
    { to: '/', label: 'Home', icon: <Home size={16} /> },
    { to: '/features', label: 'Features', icon: <Star size={16} /> },
    { to: '/collection', label: 'Collection', icon: <Archive size={16} /> },
  ];

  return (
    <nav className="sticky top-0 z-50 h-14 transition-colors var(--transition-base) bg-white/80 dark:bg-bg-primary/80 backdrop-blur-xl border-b border-neutral-200 dark:border-border-primary" role="navigation" aria-label="Main navigation">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center space-x-2 font-bold text-lg tracking-tight transition-colors group text-neutral-900 dark:text-white group-hover:text-[#FF5F1F] dark:group-hover:text-[#FF5F1F]" aria-label="R2C Home">
            <div className="p-1.5 rounded-lg bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform group-hover:scale-110"><Code2 size={18} className="text-white" /></div>
            <div className="hidden sm:flex flex-col"><span className="text-xl font-extrabold tracking-tight">R2C</span><span className="text-xs font-medium tracking-wider uppercase text-neutral-500 dark:text-neutral-400 group-hover:text-[#FF5F1F] dark:group-hover:text-[#FF854D] transition-colors">Code Snippets</span></div>
          </Link>

          <div className="hidden lg:flex items-center space-x-0.5">
            {navLinks.map((link) => {
              const active = isActivePath(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-all var(--transition-fast) relative ${
                    active
                      ? 'text-[#FF5F1F] dark:text-[#FF854D] bg-transparent'
                      : 'text-neutral-600 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D]'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="relative z-10 flex items-center space-x-1.5">
                    {link.icon}
                    <span>{link.label}</span>
                  </span>
                  {!active && <span className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity var(--transition-fast) bg-gradient-to-r from-[#FF5F1F]/10 to-[#FF854D]/10" />}
                  {active && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 group-hover:w-full transition-all var(--transition-fast) h-0.5 bg-[#FF5F1F] rounded-full" />}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={onOpenSearch}
              className="ml-2 flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-colors text-neutral-500 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900"
              aria-label="Open command palette"
            >
              <Search size={13} />
              <span className="hidden xl:inline">Search</span>
              <kbd className="rounded px-1.5 py-0.5 font-mono text-[0.625rem] text-neutral-400 dark:text-neutral-500 bg-transparent">Ctrl K</kbd>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg transition-colors text-neutral-500 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} className="transition-transform hover:rotate-12" /> : <Moon size={18} className="transition-transform hover:-rotate-12" />}
            </button>

            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-colors text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 bg-transparent hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <LogOut size={16} className="transition-transform hover:translate-x-0.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2 ml-3">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg font-medium text-sm transition-colors text-neutral-600 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900"
                >
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                >
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>

          <button onClick={toggleMobileMenu} className="lg:hidden p-2 rounded-lg transition-colors text-neutral-500 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900" aria-label="Toggle mobile menu" aria-expanded={isMobileMenuOpen}>
            <div className="relative w-5 h-5">
              <Menu size={20} className={`absolute inset-0 transition-transform duration-300 ${isMobileMenuOpen ? 'opacity-0 rotate-180' : 'opacity-100 rotate-0'}`} />
              <X size={20} className={`absolute inset-0 transition-transform duration-300 ${isMobileMenuOpen ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-180'}`} />
            </div>
          </button>
        </div>
      </div>

      <div className={`lg:hidden transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0 overflow-hidden'}`}>
        <div className="px-4 pt-4 border-t border-neutral-200 dark:border-border-primary">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActivePath(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                    active
                      ? 'text-[#FF5F1F] dark:text-[#FF854D] bg-[#FF5F1F]/10 dark:bg-[#FF5F1F]/10'
                      : 'text-neutral-600 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] hover:bg-neutral-100 dark:hover:bg-neutral-900'
                  }`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                  {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#FF5F1F]" />}
                </Link>
              );
            })}
          </div>

          <button onClick={() => { toggleTheme(); closeMobileMenu(); }} className="w-full justify-start px-4 py-3 rounded-lg font-medium text-sm transition-colors text-neutral-600 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900">
            {isDark ? <> <Sun size={16} /> <span className="ml-3">Light Mode</span> </> : <> <Moon size={16} /> <span className="ml-3">Dark Mode</span> </>}
          </button>

          <div className="pt-3 mt-3 border-t border-neutral-200 dark:border-border-primary">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="w-full justify-start px-4 py-3 rounded-lg font-medium text-sm transition-colors text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 bg-transparent hover:bg-red-50 dark:hover:bg-red-900/20"><LogOut size={16} /><span className="ml-3">Logout</span></button>
            ) : (
              <div className="space-y-2">
                <Link to="/login" onClick={closeMobileMenu} className="btn btn-secondary w-full justify-center">Login</Link>
                <Link to="/register" onClick={closeMobileMenu} className="btn btn-primary w-full justify-center">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;