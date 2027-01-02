export const SUPPORTED_LANGUAGES = [
  'JavaScript',
  'Python',
  'Java',
  'TypeScript',
  'C++',
  'C#',
  'PHP',
  'Ruby',
  'Go',
  'Rust',
  'Swift',
  'Kotlin',
  'HTML',
  'CSS',
  'SQL',
];

const FILE_EXTENSIONS = {
  javascript: 'js',
  js: 'js',
  typescript: 'ts',
  ts: 'ts',
  python: 'py',
  java: 'java',
  cpp: 'cpp',
  'c++': 'cpp',
  csharp: 'cs',
  'c#': 'cs',
  c: 'c',
  php: 'php',
  ruby: 'rb',
  go: 'go',
  rust: 'rs',
  swift: 'swift',
  kotlin: 'kt',
  html: 'html',
  css: 'css',
  sql: 'sql',
  react: 'jsx',
  jsx: 'jsx',
  node: 'js',
};

const PRISM_LANGUAGES = {
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  python: 'python',
  java: 'java',
  cpp: 'cpp',
  'c++': 'cpp',
  csharp: 'csharp',
  'c#': 'csharp',
  c: 'c',
  php: 'php',
  ruby: 'ruby',
  go: 'go',
  rust: 'rust',
  swift: 'swift',
  kotlin: 'kotlin',
  html: 'markup',
  css: 'css',
  sql: 'sql',
  react: 'jsx',
  jsx: 'jsx',
  node: 'javascript',
};

export const getFileExtension = (language = '') => {
  return FILE_EXTENSIONS[language.toLowerCase()] || 'txt';
};

export const getPrismLanguage = (language = '') => {
  return PRISM_LANGUAGES[language.toLowerCase()] || language.toLowerCase() || 'text';
};

const LANGUAGE_ALIASES = {
  'c++': 'cpp',
  'c#': 'csharp',
};

const LANGUAGE_COLORS = {
  javascript: {
    dark: 'bg-yellow-900/30 text-yellow-400 border-yellow-600/30',
    light: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  },
  typescript: {
    dark: 'bg-blue-900/30 text-blue-400 border-blue-600/30',
    light: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  python: {
    dark: 'bg-blue-900/30 text-blue-400 border-blue-600/30',
    light: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  java: {
    dark: 'bg-red-900/30 text-red-400 border-red-600/30',
    light: 'bg-red-100 text-red-800 border-red-200',
  },
  cpp: {
    dark: 'bg-purple-900/30 text-purple-400 border-purple-600/30',
    light: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  csharp: {
    dark: 'bg-emerald-900/30 text-emerald-400 border-emerald-600/30',
    light: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  c: {
    dark: 'bg-gray-900/30 text-gray-400 border-gray-600/30',
    light: 'bg-gray-100 text-gray-800 border-gray-200',
  },
  php: {
    dark: 'bg-indigo-900/30 text-indigo-400 border-indigo-600/30',
    light: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  ruby: {
    dark: 'bg-rose-900/30 text-rose-400 border-rose-600/30',
    light: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  go: {
    dark: 'bg-cyan-900/30 text-cyan-400 border-cyan-600/30',
    light: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  },
  rust: {
    dark: 'bg-orange-900/30 text-orange-400 border-orange-600/30',
    light: 'bg-orange-100 text-orange-800 border-orange-200',
  },
  swift: {
    dark: 'bg-orange-900/30 text-orange-400 border-orange-600/30',
    light: 'bg-orange-100 text-orange-800 border-orange-200',
  },
  kotlin: {
    dark: 'bg-violet-900/30 text-violet-400 border-violet-600/30',
    light: 'bg-violet-100 text-violet-800 border-violet-200',
  },
  html: {
    dark: 'bg-orange-900/30 text-orange-400 border-orange-600/30',
    light: 'bg-orange-100 text-orange-800 border-orange-200',
  },
  css: {
    dark: 'bg-pink-900/30 text-pink-400 border-pink-600/30',
    light: 'bg-pink-100 text-pink-800 border-pink-200',
  },
  sql: {
    dark: 'bg-sky-900/30 text-sky-400 border-sky-600/30',
    light: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  react: {
    dark: 'bg-cyan-900/30 text-cyan-400 border-cyan-600/30',
    light: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  },
  node: {
    dark: 'bg-green-900/30 text-green-400 border-green-600/30',
    light: 'bg-green-100 text-green-800 border-green-200',
  },
  default: {
    dark: 'bg-[#1e2942]/60 text-slate-300 border-[#1e2942]/60',
    light: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
};

export const getLanguageColor = (language = '', isDark = false) => {
  const key = language.toLowerCase();
  const normalized = LANGUAGE_ALIASES[key] || key;
  const palette = LANGUAGE_COLORS[normalized] || LANGUAGE_COLORS.default;
  return isDark ? palette.dark : palette.light;
};

export const downloadSnippetFile = (snippet) => {
  const extension = getFileExtension(snippet.language);
  const safeTitle = (snippet.title || 'snippet')
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase();
  const fileName = `${safeTitle}.${extension}`;

  const blob = new Blob([snippet.code], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const element = document.createElement('a');
  element.href = url;
  element.download = fileName;
  document.body.appendChild(element);
  element.click();
  element.remove();
  URL.revokeObjectURL(url);
};
