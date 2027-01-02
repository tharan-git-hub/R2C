import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Code2, Search, Plus, Edit3, Trash2, Eye, Calendar, Globe, Lock, AlertCircle, FileText, Share2, X
} from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getLanguageColor as getSharedLanguageColor } from '../../utils/languages.js';
import { getShareUrl } from '../../utils/format.js';
import { SnippetSkeletonGrid } from '../UI/SnippetCardSkeleton.jsx';

function DeleteModal({ show, snippet, isDark, onClose, onConfirm, formatDate }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (show && !dialog.open) {
      dialog.showModal();
    } else if (!show && dialog.open) {
      dialog.close();
    }
  }, [show]);

  if (!show) return null;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="fixed inset-0 z-50 m-0 flex h-screen w-screen max-h-none max-w-none items-center justify-center bg-transparent p-4 backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      {/* Accessible Backdrop Close Button */}
      <button
        type="button"
        aria-label="Close delete dialog"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/50 backdrop-blur-sm"
      />

      {/* Modal */}
      <div className={`relative z-10 w-full max-w-md p-6 rounded-2xl shadow-2xl transition-all duration-300 transform ${
        isDark ? 'bg-[#0f1626]/95 border border-[#1e2942]/60 backdrop-blur-lg' : 'bg-white border border-gray-200'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${isDark ? 'bg-red-900/30' : 'bg-red-100'}`}>
              <Trash2 size={20} className={isDark ? 'text-red-400' : 'text-red-600'} />
            </div>
            <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Delete Snippet
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close delete dialog"
            className={`p-1 rounded-lg transition-colors duration-200 ${
              isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="mb-6">
          <p className={`text-sm mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            Are you sure you want to delete this snippet? This action cannot be undone.
          </p>
          <div className={`p-3 rounded-lg border ${
            isDark ? 'bg-[#131b2e]/50 border-[#1e2942]/60' : 'bg-gray-50 border-gray-200'
          }`}>
            <p className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
              "{snippet?.title}"
            </p>
            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {snippet?.language} • {formatDate(snippet?.createdAt)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
              isDark
                ? 'bg-[#131b2e] text-slate-400 hover:bg-[#131b2e]/80 border border-[#1e2942]/60'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
            }`}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2 px-4 rounded-lg font-medium text-white bg-red-600 hover:bg-red-700 transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Delete
          </button>
        </div>
      </div>
    </dialog>
  );
}

function SnippetList() {
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [snippets, setSnippets] = useState([]);
  const [filteredSnippets, setFilteredSnippets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, snippet: null });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchSnippets();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (location.state?.fromEdit) {
      fetchSnippets();
    }
  }, [location]);

  const fetchSnippets = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/snippets/my-snippets');
      setSnippets(response.data);
      setFilteredSnippets(response.data);
      setSearchMode(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load snippets');
      setSnippets([]);
      setFilteredSnippets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setFilteredSnippets(snippets);
      setSearchMode(false);
      setError('');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/snippets/search', {
        params: { tags: searchQuery.trim() },
      });
      setFilteredSnippets(response.data);
      setSearchMode(true);
      setError(response.data.length === 0 ? `Code for the tag "${searchQuery}" not found` : '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search snippets');
      setFilteredSnippets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchIconClick = () => {
    handleSearch();
  };

  const openDeleteModal = (snippet) => {
    setDeleteModal({ show: true, snippet });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ show: false, snippet: null });
  };

  const handleDelete = async () => {
    const { snippet } = deleteModal;
    if (!snippet) return;

    try {
      await axios.delete(`/api/snippets/${snippet._id}`);
      const updatedSnippets = snippets.filter((s) => s._id !== snippet._id);
      setSnippets(updatedSnippets);
      setFilteredSnippets(searchMode ? filteredSnippets.filter((s) => s._id !== snippet._id) : updatedSnippets);
      setError('');
      showToast('Snippet deleted', 'success');
      closeDeleteModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete snippet';
      setError(msg);
      showToast(msg, 'error');
      closeDeleteModal();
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

  const resetSearch = () => {
    setSearchQuery('');
    setFilteredSnippets(snippets);
    setSearchMode(false);
    setError('');
  };

  const getLanguageColor = (language) => getSharedLanguageColor(language, isDark);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 py-8 transition-colors duration-500 animate-fade-in-up ${
      isDark ? 'bg-gradient-to-br from-[#060913] via-[#0b101f] to-[#121a2e]' : 'bg-gradient-to-br from-gray-50 via-orange-50 to-amber-100'
    }`}>
      <div className={`w-full max-w-7xl p-8 rounded-2xl shadow-2xl transition-all duration-500 animate-slide-in-up ${
        isDark ? 'bg-[#0f1626]/80 border border-[#1e2942]/60 backdrop-blur-lg' : 'bg-white/90 border border-gray-200 backdrop-blur-lg'
      } relative`}>
        {/* Header */}
        <div className="text-center mb-8 animate-pulse-short">
          <div className={`inline-flex p-3 rounded-xl mb-4 ${isDark ? 'bg-gradient-to-r from-orange-500 to-amber-500' : 'bg-gradient-to-r from-orange-600 to-amber-600'} transition-transform duration-300 hover:scale-110`}>
            <Code2 size={32} className="text-white" />
          </div>
          <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>My Code Snippets</h2>
          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} transition-colors duration-300`}>Manage your personal collection of code treasures</p>
        </div>

        {/* Search & Actions Bar */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full lg:w-auto">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Search by tag..."
                    className={`w-full pl-4 pr-10 py-2 rounded-lg border transition-all duration-300 ${
                      isDark ? 'bg-[#131b2e] border-[#1e2942]/60 text-white placeholder-slate-500 focus:border-orange-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-orange-500'
                    }`}
                  />
                  <button
                    onClick={handleSearchIconClick}
                    aria-label="Search snippets by tag"
                    className={`absolute inset-y-0 right-0 pr-3 flex items-center ${isDark ? 'text-gray-400 hover:text-orange-400' : 'text-gray-500 hover:text-orange-500'} transition-colors duration-300`}
                  >
                    <Search size={18} />
                  </button>
                </div>
                {searchMode && (
                  <button
                    onClick={resetSearch}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${isDark ? 'text-slate-400 hover:text-white bg-[#131b2e] border border-[#1e2942]/60' : 'text-gray-600 hover:text-gray-900 bg-gray-100 border border-gray-300'}`}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
            <Link to="/mysnippet/new" className={`px-4 py-2 rounded-lg font-semibold text-white transition-all duration-300 ${isDark ? 'bg-orange-500 hover:bg-orange-600' : 'bg-orange-600 hover:bg-orange-700'}`}>
              <div className="flex items-center space-x-1"><Plus size={16} /><span>Create</span></div>
            </Link>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className={`p-4 rounded-lg mb-6 flex items-center space-x-2 animate-fade-in ${isDark ? 'bg-red-900/20 border border-red-700 text-red-400' : 'bg-red-50 border border-red-200 text-red-700'}`}>
            <AlertCircle size={18} /><span className="text-sm">{error}</span>
          </div>
        )}

        {/* Loading State */}
        {isLoading && <SnippetSkeletonGrid count={6} isDark={isDark} />}

        {/* Snippets Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSnippets.length > 0 ? (
              filteredSnippets.map((snippet) => (
                <div key={snippet._id} className={`group relative rounded-2xl shadow-xl transition-all duration-500 transform hover:scale-105 animate-fade-in-up ${isDark ? 'bg-[#0f1626]/80 border border-[#1e2942]/60 hover:border-orange-500/50' : 'bg-white/90 border border-gray-200 hover:border-orange-400/50'} backdrop-blur-lg`}>
                  <div className={`p-6 border-b ${isDark ? 'border-[#1e2942]/60' : 'border-gray-200'} transition-colors duration-300`}>
                    <div className="flex items-start justify-between mb-4">
                      <h3 className={`text-lg font-bold line-clamp-2 pr-2 ${isDark ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>{snippet.title}</h3>
                      <div className={`flex items-center px-3 py-1 rounded-full text-xs font-medium border ${snippet.isPublic ? isDark ? 'bg-green-900/30 text-green-400 border-green-600/30' : 'bg-green-100 text-green-800 border-green-200' : isDark ? 'bg-[#131b2e]/50 text-slate-400 border-[#1e2942]/60' : 'bg-gray-100 text-gray-700 border-gray-200'} transition-colors duration-300`}>
                        {snippet.isPublic ? (<><Globe size={12} className="mr-1" />Public</>) : (<><Lock size={12} className="mr-1" />Private</>)}
                      </div>
                    </div>
                    <p className={`text-sm line-clamp-2 mb-4 ${isDark ? 'text-gray-300' : 'text-gray-600'} transition-colors duration-300`}>{snippet.description || 'No description'}</p>
                    <div className="flex items-center mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getLanguageColor(snippet.language)} transition-colors duration-300`}><Code2 size={12} className="inline mr-1" />{snippet.language}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {snippet.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className={`px-3 py-1 rounded-full text-xs font-medium ${isDark ? 'bg-orange-900/30 text-orange-400 border-orange-600/30' : 'bg-orange-100 text-orange-700 border-orange-200'} transition-colors duration-300`}>#{tag}</span>
                      ))}
                      {snippet.tags.length > 3 && (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${isDark ? 'bg-[#131b2e]/50 text-slate-400 border-[#1e2942]/60' : 'bg-gray-100 text-gray-600 border-gray-200'} transition-colors duration-300`}>+{snippet.tags.length - 3}</span>
                      )}
                    </div>
                    <div className={`flex items-center text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}><Calendar size={12} className="mr-2" />{formatDate(snippet.createdAt)}</div>
                  </div>
                  <div className="p-6">
                    <div className="flex gap-2">
                      <Link to={`/mysnippet/${snippet._id}`} state={{ fromList: true }} 
                      className={`flex-1 flex items-center justify-center space-x-1 py-2 px-3 rounded-lg font-semibold text-white transition-all duration-300 ${isDark ? 'bg-gray-600 hover:bg-gray-700' : 'bg-gray-500 hover:bg-gray-700'}`}><Eye size={14} /><span>View</span></Link>
                      <Link to={`/mysnippet/edit/${snippet._id}`} className={`flex-1 flex items-center justify-center space-x-1 py-2 px-3 rounded-lg font-semibold text-white transition-all duration-300 ${isDark ? 'bg-orange-500 hover:bg-orange-600' : 'bg-orange-600 hover:bg-orange-700'}`}><Edit3 size={14} /><span>Edit</span></Link>
                      {snippet.isPublic && (
                        <button
                          type="button"
                          onClick={() => copyShareLink(snippet._id)}
                          title="Copy share link"
                          aria-label={`Copy share link for ${snippet.title}`}
                          className={`p-2 rounded-lg border transition-colors ${
                            isDark
                              ? 'border-[#1e2942] text-slate-300 hover:text-white hover:bg-[#131b2e]'
                              : 'border-gray-300 text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                          }`}
                        >
                          <Share2 size={14} />
                        </button>
                      )}
                      <button onClick={() => openDeleteModal(snippet)} aria-label={`Delete ${snippet.title}`} className={`p-2 rounded-lg font-semibold text-white transition-all duration-300 ${isDark ? 'bg-red-500 hover:bg-red-600' : 'bg-red-600 hover:bg-red-700'}`}><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              !error && !searchMode && (
                <div className="text-center py-20 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                  <div className={`inline-flex p-3 rounded-xl mb-4 ${isDark ? 'bg-gradient-to-r from-orange-500 to-amber-500' : 'bg-gradient-to-r from-orange-600 to-amber-600'} transition-transform duration-300 hover:scale-110`}><FileText size={32} className="text-white" /></div>
                  <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>No snippets yet!</h3>
                  <p className={`text-sm mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'} transition-colors duration-300`}>Create your first awesome code snippet to get started!</p>
                </div>
              )
            )}
          </div>
        )}

        {/* Floating Action Button */}
        <Link to="/mysnippet/new" className={`fixed bottom-8 right-8 w-12 h-12 rounded-full transition-all duration-300 ${isDark ? 'bg-orange-500 hover:bg-orange-600' : 'bg-orange-600 hover:bg-orange-700'} flex items-center justify-center`} title="Create new snippet">
          <Plus size={20} className="text-white" />
        </Link>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        show={deleteModal.show}
        snippet={deleteModal.snippet}
        isDark={isDark}
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
        formatDate={formatDate}
      />
    </div>
  );
}

export default SnippetList;