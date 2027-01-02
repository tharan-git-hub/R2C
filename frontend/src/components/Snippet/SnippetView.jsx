import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Code2, Globe, Lock, AlertCircle, Copy, Check, Download, ArrowLeft, Share2, User, Calendar } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { downloadSnippetFile, getLanguageColor } from '../../utils/languages.js';
import { formatShortDate, getAuthorLabel, getShareUrl } from '../../utils/format.js';
import CodeBlock from './CodeBlock.jsx';

function SnippetView() {
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const { isAuthenticated } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [snippet, setSnippet] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState('');

  useEffect(() => {
    const fetchSnippet = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await axios.get(`/api/snippets/${id}`);
        setSnippet(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load snippet');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSnippet();
  }, [id, isAuthenticated]);

  const handleClose = () => {
    const fromList = location.state?.fromList;
    navigate(fromList ? '/mysnippet' : '/collection', { state: { fromView: true } });
  };

  const copyToClipboard = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopySuccess('Copied!');
      showToast('Code copied to clipboard', 'success');
      setTimeout(() => setCopySuccess(''), 2000);
    } catch {
      setCopySuccess('Failed to copy');
      showToast('Failed to copy code', 'error');
    }
  };

  const copyShareLink = async (snippetId) => {
    try {
      await navigator.clipboard.writeText(getShareUrl(snippetId));
      showToast('Share link copied', 'success');
    } catch {
      showToast('Failed to copy share link', 'error');
    }
  };

  const downloadCode = (targetSnippet) => downloadSnippetFile(targetSnippet);

  const getBadgeColor = (language) => getLanguageColor(language, isDark);

  const textPrimary = isDark ? 'text-white' : 'text-gray-800';
  const textSecondary = isDark ? 'text-slate-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-[#0f1626]/80' : 'bg-white';
  const cardBorder = isDark ? 'border-[#1e2942]/60' : 'border-orange-100';

  const bgClass = isDark
    ? 'min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-[#060913] via-[#0b101f] to-[#121a2e]'
    : 'min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-gray-50 via-orange-50 to-amber-100';

  return (
    <div className={`${bgClass} transition-colors duration-500 animate-fade-in-up`}>
      <div className={`relative ${cardBg} rounded-3xl p-6 sm:p-8 max-w-5xl w-full mx-4 shadow-2xl border ${cardBorder} backdrop-blur-sm animate-slide-in-up`}>
        {/* Back Button */}
        <button
          onClick={handleClose}
          className={`flex items-center space-x-2 mb-6 px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 ${
            isDark ? 'text-slate-400 hover:text-white hover:bg-[#131b2e] border border-[#1e2942]/60' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className={`animate-spin w-12 h-12 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.2" />
                  <path d="M21 12a9 9 0 01-9 9" />
                </svg>
              </div>
              <p className={`mt-4 text-lg ${textSecondary}`}>Loading snippet...</p>
            </div>
          </div>
        ) : error ? (
          <div className={`p-4 rounded-lg flex items-center space-x-2 animate-fade-in ${
            isDark ? 'bg-red-900/20 border border-red-700 text-red-400' : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            <AlertCircle size={18} />
            <span className="text-sm">{error}</span>
          </div>
        ) : snippet ? (
          <div className="pr-10 clear-both">
            <div className="flex items-start justify-between mb-6">
              <h2 className={`text-3xl font-bold ${textPrimary} flex-1`}>{snippet.title}</h2>
              <div className={`ml-4 px-3 py-1 rounded-full text-sm font-semibold border ${getBadgeColor(snippet.language)}`}>
                {snippet.language}
              </div>
            </div>

            {/* Visibility & Author Metadata */}
            <div className="mb-6 flex flex-wrap items-center gap-4">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border w-fit ${
                snippet.isPublic
                  ? isDark ? 'bg-green-900/30 text-green-400 border-green-600/30' : 'bg-green-100 text-green-800 border-green-200'
                  : isDark ? 'bg-[#131b2e]/50 text-slate-400 border-[#1e2942]/60' : 'bg-gray-100 text-gray-700 border-gray-200'
              } transition-colors duration-300`}>
                {snippet.isPublic ? (
                  <>
                    <Globe size={12} className="mr-1" />
                    Public
                  </>
                ) : (
                  <>
                    <Lock size={12} className="mr-1" />
                    Private
                  </>
                )}
              </div>
              <span className={`inline-flex items-center gap-1.5 text-xs ${textSecondary}`}>
                <User size={13} />
                {getAuthorLabel(snippet.userId)}
              </span>
              {snippet.createdAt && (
                <span className={`inline-flex items-center gap-1.5 text-xs ${textSecondary}`}>
                  <Calendar size={13} />
                  {formatShortDate(snippet.createdAt)}
                </span>
              )}
              {snippet.isPublic && (
                <button
                  type="button"
                  onClick={() => copyShareLink(snippet._id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                    isDark ? 'text-orange-400 hover:text-orange-300' : 'text-orange-600 hover:text-orange-700'
                  }`}
                >
                  <Share2 size={13} />
                  Copy share link
                </button>
              )}
            </div>

            {/* Description */}
            {snippet.description && (
              <div className={`${isDark ? 'bg-[#131b2e]/50' : 'bg-gray-50'} rounded-2xl p-6 mb-6`}>
                <h3 className={`text-lg font-semibold ${textPrimary} mb-3`}>Description</h3>
                <p className={`${textSecondary} leading-relaxed`}>{snippet.description}</p>
              </div>
            )}

            {/* Tags */}
            {snippet.tags.length > 0 && (
              <div className={`${isDark ? 'bg-[#131b2e]/50' : 'bg-orange-50'} rounded-2xl p-6 mb-6`}>
                <h3 className={`text-lg font-semibold ${textPrimary} mb-3`}>Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {snippet.tags.map((tag, index) => (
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
            )}

            {/* Enhanced Code Section */}
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-semibold ${textPrimary} flex items-center gap-2`}>
                  <Code2 className="w-5 h-5" />
                  Code Preview
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(snippet.code)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      copySuccess === 'Copied!' 
                        ? 'bg-green-500 text-white' 
                        : isDark 
                          ? 'text-slate-400 hover:text-white hover:bg-[#131b2e] border border-[#1e2942]/60' 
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
                    onClick={() => downloadCode(snippet)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isDark 
                        ? 'text-slate-400 hover:text-white hover:bg-[#131b2e] border border-[#1e2942]/60'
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
                code={snippet.code}
                language={snippet.language}
                isDark={isDark}
              />

              {/* Code metrics */}
              <div className={`mt-4 flex items-center gap-4 text-sm ${textSecondary}`}>
                <span className="flex items-center gap-1">
                  Lines: {snippet.code.split('\n').length}
                </span>
                <span className="flex items-center gap-1">
                  Characters: {snippet.code.length}
                </span>
                <span className="flex items-center gap-1">
                  Size: {(new Blob([snippet.code]).size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default SnippetView;