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

export const getLanguageColor = (language = '', isDark = false) => {
  const key = language.toLowerCase();
  const normalized =
    key === 'c++' ? 'cpp' : key === 'c#' ? 'csharp' : key;

  const colors = {
    javascript: isDark
      ? 'bg-yellow-900/30 text-yellow-400 border-yellow-600/30'
      : 'bg-yellow-100 text-yellow-800 border-yellow-200',
    typescript: isDark
      ? 'bg-blue-900/30 text-blue-400 border-blue-600/30'
      : 'bg-blue-100 text-blue-800 border-blue-200',
    python: isDark
      ? 'bg-blue-900/30 text-blue-400 border-blue-600/30'
      : 'bg-blue-100 text-blue-800 border-blue-200',
    java: isDark
      ? 'bg-red-900/30 text-red-400 border-red-600/30'
      : 'bg-red-100 text-red-800 border-red-200',
    cpp: isDark
      ? 'bg-purple-900/30 text-purple-400 border-purple-600/30'
      : 'bg-purple-100 text-purple-800 border-purple-200',
    csharp: isDark
      ? 'bg-emerald-900/30 text-emerald-400 border-emerald-600/30'
      : 'bg-emerald-100 text-emerald-800 border-emerald-200',
    c: isDark
      ? 'bg-gray-900/30 text-gray-400 border-gray-600/30'
      : 'bg-gray-100 text-gray-800 border-gray-200',
    php: isDark
      ? 'bg-indigo-900/30 text-indigo-400 border-indigo-600/30'
      : 'bg-indigo-100 text-indigo-800 border-indigo-200',
    ruby: isDark
      ? 'bg-rose-900/30 text-rose-400 border-rose-600/30'
      : 'bg-rose-100 text-rose-800 border-rose-200',
    go: isDark
      ? 'bg-cyan-900/30 text-cyan-400 border-cyan-600/30'
      : 'bg-cyan-100 text-cyan-800 border-cyan-200',
    rust: isDark
      ? 'bg-orange-900/30 text-orange-400 border-orange-600/30'
      : 'bg-orange-100 text-orange-800 border-orange-200',
    swift: isDark
      ? 'bg-orange-900/30 text-orange-400 border-orange-600/30'
      : 'bg-orange-100 text-orange-800 border-orange-200',
    kotlin: isDark
      ? 'bg-violet-900/30 text-violet-400 border-violet-600/30'
      : 'bg-violet-100 text-violet-800 border-violet-200',
    html: isDark
      ? 'bg-orange-900/30 text-orange-400 border-orange-600/30'
      : 'bg-orange-100 text-orange-800 border-orange-200',
    css: isDark
      ? 'bg-pink-900/30 text-pink-400 border-pink-600/30'
      : 'bg-pink-100 text-pink-800 border-pink-200',
    sql: isDark
      ? 'bg-sky-900/30 text-sky-400 border-sky-600/30'
      : 'bg-sky-100 text-sky-800 border-sky-200',
    react: isDark
      ? 'bg-cyan-900/30 text-cyan-400 border-cyan-600/30'
      : 'bg-cyan-100 text-cyan-800 border-cyan-200',
    node: isDark
      ? 'bg-green-900/30 text-green-400 border-green-600/30'
      : 'bg-green-100 text-green-800 border-green-200',
    default: isDark
      ? 'bg-[#1e2942]/60 text-slate-300 border-[#1e2942]/60'
      : 'bg-indigo-100 text-indigo-800 border-indigo-200',
  };

  return colors[normalized] || colors.default;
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
  document.body.removeChild(element);
  URL.revokeObjectURL(url);
};
