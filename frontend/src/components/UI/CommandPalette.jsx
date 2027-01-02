import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Archive, Code2, Home, LayoutDashboard, Moon, Plus, Search, Sun, User, X } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../Theme/ThemeContext.jsx';

function CommandPalette({ isOpen, onClose }) {
  const { isAuthenticated } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [snippets, setSnippets] = useState([]);
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) { d.showModal(); setQuery(''); setSnippets([]); setActive(0); setTimeout(() => inputRef.current?.focus(), 0); }
    else if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const q = query.trim();
    if (!q) { setSnippets([]); setSearching(false); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const reqs = [axios.get('/api/snippets', { params: { q, limit: 5, meta: 'true' }, signal: ctrl.signal })];
        if (isAuthenticated) reqs.push(axios.get('/api/snippets/my-snippets', { params: { q, limit: 5, meta: 'true' }, signal: ctrl.signal }));
        const results = await Promise.allSettled(reqs);
        const map = new Map();
        results.forEach((r, i) => { if (r.status === 'fulfilled') for (const s of r.value.data?.snippets || []) if (!map.has(s._id)) map.set(s._id, { ...s, scope: i === 1 ? 'Mine' : 'Public' }); });
        setSnippets(Array.from(map.values()).slice(0, 8));
        setActive(0);
      } catch { /* ignore */ } finally { setSearching(false); }
    }, 200);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query, isOpen, isAuthenticated]);

  const actions = useMemo(() => {
    const base = [{ id: 'browse', label: 'Browse collection', icon: Archive, run: () => navigate('/collection') }, { id: 'theme', label: isDark ? 'Light mode' : 'Dark mode', icon: isDark ? Sun : Moon, run: toggleTheme }];
    if (isAuthenticated) return [{ id: 'new', label: 'New snippet', icon: Plus, run: () => navigate('/mysnippet/new') }, { id: 'mine', label: 'My snippets', icon: Code2, run: () => navigate('/mysnippet') }, { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, run: () => navigate('/dashboard') }, { id: 'profile', label: 'Profile', icon: User, run: () => navigate('/profile') }, ...base];
    return [{ id: 'home', label: 'Home', icon: Home, run: () => navigate('/') }, ...base];
  }, [isAuthenticated, isDark, navigate, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? actions.filter(a => a.label.toLowerCase().includes(q)) : actions;
  }, [actions, query]);

  const items = useMemo(() => [
    ...snippets.map(s => ({ id: `s-${s._id}`, type: 'snippet', snippet: s, run: () => navigate(s.scope === 'Mine' ? `/mysnippet/${s._id}` : `/snippets/${s._id}`, { state: { fromList: s.scope === 'Mine' } }) })),
    ...filtered.map(a => ({ id: a.id, type: 'action', action: a, run: a.run }))
  ], [snippets, filtered, navigate]);

  const pick = (it) => {
    if (!it) return;
    it.run();
    onClose();
  };
  const handleKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => items.length ? (i + 1) % items.length : 0); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => items.length ? (i - 1 + items.length) % items.length : 0); }
    else if (e.key === 'Enter' && items[active]) { e.preventDefault(); pick(items[active]); }
  };

  if (!isOpen) return null;

  return (
    <dialog ref={dialogRef} onCancel={e => { e.preventDefault(); onClose(); }} aria-label="Command palette" className="fixed inset-0 z-50 m-0 flex h-screen w-screen items-start justify-center pt-[12vh] px-4 bg-black/50 backdrop-blur-sm">
      <button onClick={onClose} className="fixed inset-0 bg-black/50 backdrop-blur-sm" aria-label="Close palette" />
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-neutral-200 bg-white dark:border-border-primary dark:bg-bg-card shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b px-4 py-3 border-neutral-200 dark:border-border-primary">
          <Search size={18} className="text-neutral-400 dark:text-neutral-500" />
          <input ref={inputRef} type="text" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={handleKey} placeholder="Search snippets or navigate..." className="w-full bg-transparent text-sm outline-none text-neutral-900 placeholder-neutral-500 dark:text-white dark:placeholder-neutral-500" />
          <button onClick={onClose} className="p-1.5 rounded transition-colors text-neutral-500 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900" aria-label="Close"><X size={16} /></button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {searching && <p className="px-3 py-2 text-caption text-neutral-500 dark:text-neutral-400">Searching…</p>}
          {items.length === 0 && !searching && <p className="px-3 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">No results</p>}
          {items.map((it, i) => {
            const sel = i === active;
            const cls = `flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${sel ? 'bg-[#FF5F1F]/10 text-[#FF5F1F] dark:bg-[#FF5F1F]/10 dark:text-[#FF854D]' : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'}`;
            if (it.type === 'snippet') return (
              <button key={it.id} onClick={() => pick(it)} onMouseEnter={() => setActive(i)} className={cls}>
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{it.snippet.title}</p><p className="truncate text-caption text-neutral-500 dark:text-neutral-400">{it.scope} • {it.snippet.description || 'No description'}</p></div>
                <span className={`shrink-0 badge badge-primary text-[10px] ${badgeColor(it.snippet.language)}`}>{it.snippet.language}</span>
              </button>
            );
            const Icon = it.action.icon;
            return <button key={it.id} onClick={() => pick(it)} onMouseEnter={() => setActive(i)} className={cls}><span className="flex items-center gap-2.5"><Icon size={15} className="text-neutral-400 dark:text-neutral-500" /><span>{it.action.label}</span></span></button>;
          })}
        </div>
        <div className="flex items-center justify-between border-t px-4 py-2 text-[0.625rem] border-neutral-200 text-neutral-500 dark:border-border-primary dark:text-neutral-400"><span>↑ ↓ navigate</span><span>Enter select · Esc close</span></div>
      </div>
    </dialog>
  );
}

function badgeColor(lang) { const c = { javascript: 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-600/30', python: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-600/30', java: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-600/30', typescript: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-600/30', default: 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700' }; return c[lang.toLowerCase()] || c.default; }

export default CommandPalette;