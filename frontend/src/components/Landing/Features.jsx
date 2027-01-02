import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Download, Lock, Search, Share2, Tag } from 'lucide-react';

const FEATURES = [
  { icon: Code2, title: 'CodeMirror 6 editor', description: 'Live syntax highlighting, line numbers, bracket matching, and tab indentation across 15+ languages.' },
  { icon: Tag, title: 'Tag & visibility controls', description: 'Organize snippets with tags and switch each snippet between private storage and public sharing.' },
  { icon: Search, title: 'Case-insensitive tag search', description: 'Find personal or public snippets quickly using comma-separated tags with escaped regex matching.' },
  { icon: Share2, title: 'Direct share links', description: 'Copy clean permalinks for public snippets with author attribution and creation timestamps.' },
  { icon: Download, title: 'One-click export', description: 'Copy snippet contents to the clipboard or download files with the matching language extension.' },
  { icon: Lock, title: 'Hardened REST API', description: 'Protected by Zod schema validation, JWT verification, CORS allowlists, bcrypt hashing, and rate limits.' },
];

function Features() {
  return (
    <div className="min-h-[calc(100vh-4rem)] transition-colors duration-300 bg-neutral-50 dark:bg-bg-primary text-neutral-900 dark:text-white">
      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-caption font-semibold uppercase tracking-wider text-orange-500">Capabilities</p>
          <h1 className="mb-4 text-h1">Built for storing and sharing real code.</h1>
          <p className="text-body text-neutral-600 dark:text-neutral-400">
            Focused tooling without clutter — create, search, inspect, and export snippets from a
            fast, keyboard-friendly workspace.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="card p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                  <Icon size={18} />
                </div>
                <h2 className="mb-2 text-h4">{feature.title}</h2>
                <p className="text-body-sm text-neutral-600 dark:text-neutral-400">{feature.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 card p-8 sm:flex sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="mb-1 text-h3">Start organizing your snippets</h2>
            <p className="text-body-sm text-neutral-600 dark:text-neutral-400">
              Create an account or browse public snippets without signing in.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="btn btn-primary">
              Create account
              <ArrowRight size={16} />
            </Link>
            <Link to="/collection" className="btn btn-secondary">
              View collection
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Features;