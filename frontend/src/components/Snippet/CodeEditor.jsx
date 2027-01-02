import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { sql } from '@codemirror/lang-sql';
import { php } from '@codemirror/lang-php';
import { rust } from '@codemirror/lang-rust';
import { go } from '@codemirror/lang-go';

const LANGUAGE_FACTORIES = {
  javascript: () => javascript({ jsx: true }),
  js: () => javascript({ jsx: true }),
  react: () => javascript({ jsx: true }),
  node: () => javascript({ jsx: true }),
  typescript: () => javascript({ jsx: true, typescript: true }),
  ts: () => javascript({ jsx: true, typescript: true }),
  python: () => python(),
  java: () => java(),
  c: () => cpp(),
  cpp: () => cpp(),
  'c++': () => cpp(),
  'c#': () => cpp(),
  csharp: () => cpp(),
  html: () => html(),
  css: () => css(),
  sql: () => sql(),
  php: () => php(),
  rust: () => rust(),
  go: () => go(),
};

function CodeEditor({ value, onChange, language = 'JavaScript', isDark = false, placeholder }) {
  const extensions = useMemo(() => {
    const factory = LANGUAGE_FACTORIES[language.toLowerCase()];
    return factory ? [factory()] : [];
  }, [language]);

  return (
    <div
      className={`overflow-hidden rounded-xl border text-sm transition-colors ${
        isDark ? 'border-[#1e2942] bg-[#0b101f]' : 'border-gray-300 bg-white'
      }`}
    >
      <CodeMirror
        value={value}
        height="340px"
        theme={isDark ? oneDark : 'light'}
        extensions={extensions}
        onChange={onChange}
        placeholder={placeholder}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          bracketMatching: true,
          closeBrackets: true,
          indentOnInput: true,
          autocompletion: true,
          tabSize: 2,
        }}
      />
    </div>
  );
}

export default CodeEditor;
