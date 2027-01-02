import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Globe, Lock, Search, Tag, Terminal } from 'lucide-react';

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
  { icon: Terminal, title: 'Syntax-aware editor', detail: 'Write snippets in CodeMirror 6 with live highlighting, bracket matching, and tab indentation.' },
  { icon: Tag, title: 'Tag-based organization', detail: 'Group snippets by language and tag so utility code stays searchable across projects.' },
  { icon: Lock, title: 'Private by default', detail: 'Keep internal snippets private, or flip any snippet public to generate a shareable link.' },
  { icon: Search, title: 'Fast retrieval', detail: 'Filter personal or public snippets, copy to clipboard, or download with proper file extensions.' },
];

function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)] transition-colors duration-300 bg-neutral-50 dark:bg-bg-primary text-neutral-900 dark:text-white">
      {/* Hero */}
      <section className="border-b border-neutral-200 dark:border-border-primary">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium border-neutral-200 bg-white dark:border-border-primary dark:bg-bg-card dark:text-neutral-300">
              <Code2 size={14} className="text-orange-500" />
              R2C — Code Snippet Manager
            </div>

            <h1 className="mb-5 text-h1">Your reusable code, organized and ready to share.</h1>

            <p className="mb-8 max-w-xl text-body text-neutral-600 dark:text-neutral-400 sm:text-lg">
              Save snippets in a syntax-aware editor, organize them by language and tags, and
              share public links with clean highlighting and one-click downloads.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get started
                <ArrowRight size={16} />
              </Link>
              <Link to="/collection" className="btn btn-secondary btn-lg">
                <Globe size={15} />
                Browse public snippets
              </Link>
            </div>
          </div>

          {/* Code preview card */}
          <div className="card overflow-hidden bg-neutral-950 border-neutral-800 dark:bg-neutral-950 dark:border-neutral-800 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-code text-neutral-400">debounce.js</span>
              </div>
              <span className="badge badge-primary">JavaScript</span>
            </div>
            <pre className="overflow-x-auto p-5 text-code leading-6 sm:text-sm">
              <code>
                {SAMPLE_LINES.map((line) => (
                  <div key={line.num} className="flex gap-4">
                    <span className="w-4 select-none text-right text-neutral-500">{line.num}</span>
                    <span className={line.cls}>{line.text}</span>
                  </div>
                ))}
              </code>
            </pre>
            <div className="flex items-center justify-between border-t border-neutral-800 px-4 py-2 text-xs text-neutral-500">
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
              <div key={item.title} className="card p-5">
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                  <Icon size={18} />
                </div>
                <h2 className="mb-1.5 text-h4">{item.title}</h2>
                <p className="text-body-sm text-neutral-600 dark:text-neutral-400">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 border-neutral-200 dark:border-border-primary">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs sm:flex-row text-neutral-500 dark:text-neutral-400">
          <span>R2C — Ready to Code</span>
          <div className="flex items-center gap-5">
            <Link to="/features" className="hover:underline hover:text-orange-500">Features</Link>
            <Link to="/collection" className="hover:underline hover:text-orange-500">Collection</Link>
            <Link to="/login" className="hover:underline hover:text-orange-500">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;