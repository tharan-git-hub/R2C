import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Globe, Lock, Search, Tag, Terminal } from 'lucide-react';
import { useTheme } from '../../Theme/ThemeContext.jsx';

const SAMPLE_LINES = [
  { num: '1', text: 'export function debounce(fn, delay = 250) {', cls: 'text-sky-400' },
  { num: '2', text: '  let timer;', cls: 'text-slate-300' },
  { num: '3', text: '  return (...args) => {', cls: 'text-slate-300' },
  { num: '4', text: '    clearTimeout(timer);', cls: 'text-amber-300' },
  { num: '5', text: '    timer = setTimeout(() => fn(...args), delay);', cls: 'text-emerald-300' },
  { num: '6', text: '  };', cls: 'text-slate-300' },
  { num: '7', text: '}', cls: 'text-sky-400' },
];

const HIGHLIGHTS = [
  {
    icon: Terminal,
    title: 'Syntax-aware editor',
    detail: 'Write snippets in CodeMirror 6 with live highlighting, bracket matching, and tab indentation.',
  },
  {
    icon: Tag,
    title: 'Tag-based organization',
    detail: 'Group snippets by language and tag so utility code stays searchable across projects.',
  },
  {
    icon: Lock,
    title: 'Private by default',
    detail: 'Keep internal snippets private, or flip any snippet public to generate a shareable link.',
  },
  {
    icon: Search,
    title: 'Fast retrieval',
    detail: 'Filter personal or public snippets, copy to clipboard, or download with proper file extensions.',
  },
];

function Home() {
  const { isDark } = useTheme();

  const pageBg = isDark ? 'bg-[#060913] text-white' : 'bg-[#fafaf9] text-gray-900';
  const muted = isDark ? 'text-slate-400' : 'text-gray-600';
  const border = isDark ? 'border-[#1e2942]' : 'border-gray-200';
  const cardBg = isDark ? 'bg-[#0f1626]' : 'bg-white';

  return (
    <div className={`min-h-[calc(100vh-4rem)] transition-colors duration-300 ${pageBg}`}>
      {/* Hero */}
      <section className={`border-b ${border}`}>
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <div
              className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                isDark
                  ? 'border-[#1e2942] bg-[#0f1626] text-slate-300'
                  : 'border-gray-200 bg-white text-gray-700'
              }`}
            >
              <Code2 size={14} className="text-orange-500" />
              R2C — Code Snippet Manager
            </div>

            <h1 className="mb-5 text-4xl font-bold tracking-tight sm:text-5xl">
              Your reusable code, organized and ready to share.
            </h1>

            <p className={`mb-8 max-w-xl text-base leading-relaxed sm:text-lg ${muted}`}>
              Save snippets in a syntax-aware editor, organize them by language and tags, and
              share public links with clean highlighting and one-click downloads.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
              >
                Get started
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/collection"
                className={`inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold transition-colors ${
                  isDark
                    ? 'border-[#1e2942] bg-[#0f1626] text-slate-200 hover:bg-[#131b2e]'
                    : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
                }`}
              >
                <Globe size={15} />
                Browse public snippets
              </Link>
            </div>
          </div>

          {/* Code preview card */}
          <div className={`overflow-hidden rounded-xl border shadow-xl ${border} bg-[#0b101f]`}>
            <div className="flex items-center justify-between border-b border-[#1e2942] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-xs text-slate-400">debounce.js</span>
              </div>
              <span className="rounded-md border border-yellow-600/30 bg-yellow-900/30 px-2 py-0.5 text-[11px] font-medium text-yellow-400">
                JavaScript
              </span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-6 sm:text-sm">
              <code>
                {SAMPLE_LINES.map((line) => (
                  <div key={line.num} className="flex gap-4">
                    <span className="w-4 select-none text-right text-slate-600">{line.num}</span>
                    <span className={line.cls}>{line.text}</span>
                  </div>
                ))}
              </code>
            </pre>
            <div className="flex items-center justify-between border-t border-[#1e2942] px-4 py-2 text-xs text-slate-400">
              <span>#utility #performance</span>
              <span>Public • Ready to copy</span>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities grid */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`rounded-xl border p-5 transition-colors ${border} ${cardBg}`}
              >
                <div
                  className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border ${
                    isDark
                      ? 'border-[#1e2942] bg-[#131b2e] text-orange-400'
                      : 'border-orange-200 bg-orange-50 text-orange-600'
                  }`}
                >
                  <Icon size={18} />
                </div>
                <h2 className="mb-1.5 text-sm font-semibold">{item.title}</h2>
                <p className={`text-sm leading-relaxed ${muted}`}>{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t py-8 ${border}`}>
        <div className={`mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs sm:flex-row ${muted}`}>
          <span>R2C — Ready to Code</span>
          <div className="flex items-center gap-5">
            <Link to="/features" className="hover:underline">Features</Link>
            <Link to="/collection" className="hover:underline">Collection</Link>
            <Link to="/login" className="hover:underline">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
