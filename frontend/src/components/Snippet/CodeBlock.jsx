import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { prism, vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c';
import cpp from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import csharp from 'react-syntax-highlighter/dist/esm/languages/prism/csharp';
import php from 'react-syntax-highlighter/dist/esm/languages/prism/php';
import ruby from 'react-syntax-highlighter/dist/esm/languages/prism/ruby';
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go';
import rust from 'react-syntax-highlighter/dist/esm/languages/prism/rust';
import swift from 'react-syntax-highlighter/dist/esm/languages/prism/swift';
import kotlin from 'react-syntax-highlighter/dist/esm/languages/prism/kotlin';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import { getPrismLanguage } from '../../utils/languages.js';

SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('jsx', jsx);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('java', java);
SyntaxHighlighter.registerLanguage('c', c);
SyntaxHighlighter.registerLanguage('cpp', cpp);
SyntaxHighlighter.registerLanguage('csharp', csharp);
SyntaxHighlighter.registerLanguage('php', php);
SyntaxHighlighter.registerLanguage('ruby', ruby);
SyntaxHighlighter.registerLanguage('go', go);
SyntaxHighlighter.registerLanguage('rust', rust);
SyntaxHighlighter.registerLanguage('swift', swift);
SyntaxHighlighter.registerLanguage('kotlin', kotlin);
SyntaxHighlighter.registerLanguage('markup', markup);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('sql', sql);

const getEnhancedSyntaxStyle = (isDark) => {
  if (isDark) {
    return {
      ...vscDarkPlus,
      'pre[class*="language-"]': {
        ...vscDarkPlus['pre[class*="language-"]'],
        background: 'linear-gradient(135deg, #060913 0%, #0f1626 100%)',
        border: '1px solid #1e2942',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
      },
      'code[class*="language-"]': {
        ...vscDarkPlus['code[class*="language-"]'],
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
      },
    };
  }
  return {
    ...prism,
    'pre[class*="language-"]': {
      ...prism['pre[class*="language-"]'],
      background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
      border: '1px solid #cbd5e1',
      borderRadius: '16px',
      boxShadow: '0 4px 24px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
    },
  };
};

function CodeBlock({ code, language, isDark }) {
  return (
    <div className="relative group">
      <SyntaxHighlighter
        language={getPrismLanguage(language)}
        style={getEnhancedSyntaxStyle(isDark)}
        customStyle={{
          borderRadius: '16px',
          padding: '24px',
          margin: 0,
          fontSize: '14px',
          lineHeight: '1.6',
          maxHeight: '600px',
          overflow: 'auto',
          position: 'relative',
          ...(isDark
            ? {
                background: 'linear-gradient(135deg, #060913 0%, #0f1626 100%)',
                border: '1px solid #1e2942',
                boxShadow:
                  '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
              }
            : {
                background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
                border: '1px solid #cbd5e1',
                boxShadow:
                  '0 4px 24px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
              }),
        }}
        showLineNumbers={true}
        lineNumberStyle={{
          minWidth: '3em',
          paddingRight: '1em',
          color: isDark ? '#64748b' : '#94a3b8',
          fontSize: '12px',
          userSelect: 'none',
        }}
        wrapLines={true}
        wrapLongLines={true}
      >
        {code}
      </SyntaxHighlighter>
      <div
        className={`absolute inset-0 rounded-2xl pointer-events-none ${
          isDark
            ? 'bg-gradient-to-r from-orange-500/5 via-transparent to-amber-500/5'
            : 'bg-gradient-to-r from-slate-100/20 via-transparent to-blue-100/20'
        }`}
      />
    </div>
  );
}

export default CodeBlock;
