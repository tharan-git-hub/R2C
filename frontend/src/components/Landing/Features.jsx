import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Download, Lock, Search, Share2, Tag } from 'lucide-react';
import { useTheme } from '../../Theme/ThemeContext.jsx';

const FEATURES = [
  {
    icon: Code2,
    title: 'CodeMirror 6 editor',
    description:
      'Live syntax highlighting, line numbers, bracket matching, and tab indentation across 15+ languages.',
  },
  {
    icon: Tag,
    title: 'Tag & visibility controls',
    description:
      'Organize snippets with tags and switch each snippet between private storage and public sharing.',
  },
  {
    icon: Search,
    title: 'Case-insensitive tag search',
    description:
      'Find personal or public snippets quickly using comma-separated tags with escaped regex matching.',
  },
  {
    icon: Share2,
    title: 'Direct share links',
    description:
      'Copy clean permalinks for public snippets with author attribution and creation timestamps.',
  },
  {
    icon: Download,
    title: 'One-click export',
    description:
      'Copy snippet contents to the clipboard or download files with the matching language extension.',
  },
  {
    icon: Lock,
    title: 'Hardened REST API',
    description:
      'Protected by Zod schema validation, JWT verification, CORS allowlists, bcrypt hashing, and rate limits.',
  },
];

function Features() {
  const { isDark } = useTheme();
  const pageBg = isDark ? 'bg-[#060913] text-white' : 'bg-[#fafaf9] text-gray-900';
  const muted = isDark ? 'text-slate-400' : 'text-gray-600';
  const border = isDark ? 'border-[#1e2942]' : 'border-gray-200';
  const cardBg = isDark ? 'bg-[#0f1626]' : 'bg-white';

  return (
    <div className={`min-h-[calc(100vh-4rem)] transition-colors duration-300 ${pageBg}`}>
      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-orange-500">
            Capabilities
          </p>
          <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Built for storing and sharing real code.
          </h1>
          <p className={`text-base leading-relaxed ${muted}`}>
            Focused tooling without clutter — create, search, inspect, and export snippets from a
            fast, keyboard-friendly workspace.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={`rounded-xl border p-6 transition-colors ${border} ${cardBg} ${
                  isDark ? 'hover:border-[#2d3c5e]' : 'hover:border-orange-300'
                }`}
              >
                <div
                  className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border ${
                    isDark
                      ? 'border-[#1e2942] bg-[#131b2e] text-orange-400'
                      : 'border-orange-200 bg-orange-50 text-orange-600'
                  }`}
                >
                  <Icon size={18} />
                </div>
                <h2 className="mb-2 text-base font-semibold">{feature.title}</h2>
                <p className={`text-sm leading-relaxed ${muted}`}>{feature.description}</p>
              </div>
            );
          })}
        </div>

        <div
          className={`mt-14 flex flex-col items-start justify-between gap-6 rounded-xl border p-8 sm:flex-row sm:items-center ${border} ${cardBg}`}
        >
          <div>
            <h2 className="mb-1 text-xl font-semibold">Start organizing your snippets</h2>
            <p className={`text-sm ${muted}`}>
              Create an account or browse public snippets without signing in.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
            >
              Create account
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/collection"
              className={`rounded-lg border px-5 py-2.5 text-sm font-semibold transition-colors ${
                isDark
                  ? 'border-[#1e2942] bg-[#131b2e] text-slate-200 hover:bg-[#19233b]'
                  : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
              }`}
            >
              View collection
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Features;
