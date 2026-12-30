import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Code, ArrowRight, X, Copy, Check, Download } from 'lucide-react';
import axios from 'axios';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { downloadSnippetFile, getLanguageColor } from '../../utils/languages.js';
import CodeBlock from '../Snippet/CodeBlock.jsx';

function Collection() {
  const { isDark } = useTheme();
  const [tags, setTags] = useState('');
  const [snippets, setSnippets] = useState([]);
  const [error, setError] = useState('');
  const [selectedSnippet, setSelectedSnippet] = useState(null);
  const [copySuccess, setCopySuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef(null);

  const fetchAllSnippets = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/snippets');
      setSnippets(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load snippets');
      setSnippets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch all public snippets on mount
  useEffect(() => {
    fetchAllSnippets();
  }, [fetchAllSnippets]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selectedSnippet) {
      if (dialog?.open) dialog.close();
      return;
    }
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedSnippet]);

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleanedTags = tags
      .trim()
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag)
      .join(',');
    if (!cleanedTags) {
      await fetchAllSnippets();
      return;
    }
    setIsLoading(true);
    try {
      const response = await axios.get(`/api/snippets/search2?tags=${encodeURIComponent(cleanedTags)}`);
      setSnippets(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search snippets');
      setSnippets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (snippet) => {
    setSelectedSnippet(snippet);
    setCopySuccess('');
  };

  const closeModal = () => {
    setSelectedSnippet(null);
    setCopySuccess('');
  };

  const copyToClipboard = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    } catch {
      setCopySuccess('Failed to copy');
    }
  };

  const downloadCode = (snippet) => downloadSnippetFile(snippet);

  const getBadgeColor = (language) => getLanguageColor(language, isDark);

  const bgClass = isDark
    ? 'min-h-screen transition-all duration-500 bg-gradient-to-br from-[#060913] via-[#0b101f] to-[#121a2e]'
    : 'min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50';
  const textPrimary = isDark ? 'text-white' : 'text-gray-800';
  const textSecondary = isDark ? 'text-slate-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-[#0f1626]/80 backdrop-blur-md' : 'bg-white';
  const cardBorder = isDark ? 'border-[#1e2942]/60' : 'border-orange-100';

  return (
    <div className={bgClass}>
      {/* Header */}
      <header className="py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className={`text-5xl font-bold ${textPrimary} mb-8 leading-tight`}>
            Explore the{' '}
            <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 bg-clip-text text-transparent">
              Public Snippet Collection
            </span>
          </h1>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto flex justify-center">
            <div className={`relative w-full ${cardBg} rounded-full border ${cardBorder} shadow-lg backdrop-blur-sm`}>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Enter tags (comma-separated)"
                className={`w-full pl-6 pr-12 py-4 ${textPrimary} bg-transparent rounded-full focus:outline-none ${
                  isDark ? 'placeholder-slate-400' : 'placeholder-gray-500'
                }`}
                aria-label="Search snippets by tags"
              />
              <button
                type="submit"
                aria-label="Search snippets"
                className={`absolute right-4 top-1/2 transform -translate-y-1/2 ${
                  isDark ? 'text-orange-400 hover:text-orange-300' : 'text-orange-600 hover:text-orange-700'
                } transition-colors`}
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>

          {error && (
            <p
              className={`text-red-500 mt-4 font-medium ${isDark ? 'bg-red-900/20' : 'bg-red-100'} px-4 py-2 rounded-full inline-block`}
              role="alert"
            >
              {error}
            </p>
          )}
        </div>
      </header>

      {/* Snippets Section */}
      <section className={`py-16 ${isDark ? 'bg-[#0f1626]/30' : 'bg-white/50'} backdrop-blur-sm`}>
        <div className="max-w-6xl mx-auto px-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <div className="text-center">
                <div className={`animate-spin w-12 h-12 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.2" />
                    <path d="M21 12a9 9 0 01-9 9" />
                  </svg>
                </div>
                <p className={`mt-4 text-lg ${textSecondary}`}>Loading snippets...</p>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {snippets.length === 0 && !error ? (
                <p className={`text-center col-span-full ${textSecondary} text-lg`} role="status">
                  No snippets found. Try searching with different tags!
                </p>
              ) : (
                snippets.map((snippet) => (
                  <div
                    key={snippet._id}
                    className={`group ${cardBg} rounded-3xl p-8 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border ${cardBorder} ${
                      isDark ? 'hover:border-gray-600 hover:bg-gray-800' : 'hover:border-orange-300'
                    } relative backdrop-blur-sm`}
                  >
                    <div
                      className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeColor(
                        snippet.language
                      )}`}
                    >
                      {snippet.language}
                    </div>

                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-400 to-amber-500 rounded-full mb-6">
                      <Code className="w-6 h-6 text-white" />
                    </div>

                    <h3 className={`text-xl font-bold ${textPrimary} mb-3 pr-16`}>{snippet.title}</h3>

                    <div className={`${isDark ? 'bg-[#131b2e]/50' : 'bg-gray-50'} rounded-2xl p-4 mb-4`}>
                      <p className={`${textSecondary} text-sm line-clamp-3`}>{snippet.description || 'No description'}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {snippet.tags.map((tag, index) => (
                        <span
                          key={index}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            isDark ? 'bg-orange-900/30 text-orange-300 border border-orange-700/50' : 'bg-orange-100 text-orange-700 border border-orange-200'
                          }`}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => openModal(snippet)}
                      className={`text-white font-medium rounded-lg text-sm px-5 py-2.5 text-center inline-flex items-center transition-all duration-200 ${
                        isDark
                          ? 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700'
                          : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700'
                      }`}
                      aria-label={`View details for ${snippet.title}`}
                    >
                      View Details
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* Enhanced Modal for Snippet Details */}
      {selectedSnippet && (
        <dialog
          ref={dialogRef}
          onCancel={(e) => {
            e.preventDefault();
            closeModal();
          }}
          className="fixed inset-0 z-50 m-0 flex h-screen w-screen max-h-none max-w-none items-center justify-center bg-transparent p-0 backdrop:bg-black/50 backdrop:backdrop-blur-sm"
        >
          <button
            type="button"
            aria-label="Close modal"
            onClick={closeModal}
            className="fixed inset-0 h-full w-full cursor-default bg-black/50 backdrop-blur-sm"
          />
          <div
            data-lenis-prevent
            className={`relative z-10 ${cardBg} rounded-3xl p-6 sm:p-8 max-w-5xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border ${cardBorder} backdrop-blur-sm`}
          >
            <button
              onClick={closeModal}
              aria-label="Close modal"
              className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 z-10 ${
                isDark ? 'text-gray-300 hover:text-orange-400 hover:bg-gray-800' : 'text-gray-600 hover:text-orange-500 hover:bg-gray-100'
              }`}
            >
              <X size={20} />
            </button>

            <div className="pr-10 clear-both">
              <div className="flex items-start justify-between mb-6">
                <h2 className={`text-3xl font-bold ${textPrimary} flex-1`}>{selectedSnippet.title}</h2>
                <div className={`ml-4 px-3 py-1 rounded-full text-sm font-semibold border ${getBadgeColor(selectedSnippet.language)}`}>
                  {selectedSnippet.language}
                </div>
              </div>

              <div className={`${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-2xl p-6 mb-6`}>
                <h3 className={`text-lg font-semibold ${textPrimary} mb-3`}>Description</h3>
                <p className={`${textSecondary} leading-relaxed`}>{selectedSnippet.description || 'No description'}</p>
              </div>

              <div className={`${isDark ? 'bg-[#131b2e]/50' : 'bg-orange-50'} rounded-2xl p-6 mb-6`}>
                <h3 className={`text-lg font-semibold ${textPrimary} mb-3`}>Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedSnippet.tags.map((tag, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        isDark ? 'bg-[#1e2942]/60 text-orange-300 border border-[#1e2942]/60' : 'bg-orange-200 text-orange-800 border border-orange-300'
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Enhanced Code Section */}
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${textPrimary} flex items-center gap-2`}>
                    <Code className="w-5 h-5" />
                    Code Preview
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(selectedSnippet.code)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        copySuccess === 'Copied!' 
                          ? 'bg-green-500 text-white' 
                          : isDark 
                            ? 'text-gray-300 hover:text-white hover:bg-gray-700 border border-gray-600' 
                            : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-300'
                      }`}
                      aria-label={copySuccess === 'Copied!' ? 'Code copied' : 'Copy code'}
                    >
                      {copySuccess === 'Copied!' ? (
                        <>
                          <Check size={16} />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={16} />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => downloadCode(selectedSnippet)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isDark 
                          ? 'text-gray-300 hover:text-white hover:bg-gray-700 border border-gray-600'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-300'
                      }`}
                      aria-label="Download code"
                    >
                      <Download size={16} />
                      Download
                    </button>
                  </div>
                </div>

                {/* Enhanced Syntax Highlighter */}
                <CodeBlock
                  code={selectedSnippet.code}
                  language={selectedSnippet.language}
                  isDark={isDark}
                />

                {/* Code metrics */}
                <div className={`mt-4 flex items-center gap-4 text-sm ${textSecondary}`}>
                  <span className="flex items-center gap-1">
                    Lines: {selectedSnippet.code.split('\n').length}
                  </span>
                  <span className="flex items-center gap-1">
                    Characters: {selectedSnippet.code.length}
                  </span>
                  <span className="flex items-center gap-1">
                    Size: {(new Blob([selectedSnippet.code]).size / 1024).toFixed(1)} KB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

export default Collection;