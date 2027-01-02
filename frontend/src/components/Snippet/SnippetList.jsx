import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Code2, Search, Plus, Edit3, Trash2, Eye, Calendar, Globe, Lock, AlertCircle, FileText, Share2, X } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { SUPPORTED_LANGUAGES } from '../../utils/languages.js';
import { getShareUrl } from '../../utils/format.js';
import { SnippetSkeletonGrid } from '../UI/SnippetCardSkeleton.jsx';
import Pagination from '../UI/Pagination.jsx';

const PAGE_SIZE = 9;

function DeleteModal({ show, snippet, onClose, onConfirm, formatDate }) {
  const dialogRef = useRef(null);
  useEffect(() => { const d = dialogRef.current; if (d) { show ? d.showModal() : d.close(); } }, [show]);
  if (!show) return null;
  return (
    <dialog ref={dialogRef} onCancel={(e) => { e.preventDefault(); onClose(); }} className="fixed inset-0 z-50 m-0 flex h-screen w-screen items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4"><div className="flex items-center gap-2"><div className="p-2 rounded-lg bg-red-500/10"><Trash2 size={18} className="text-red-500" /></div><h3 className="text-h3">Delete Snippet</h3></div><button onClick={onClose} className="btn btn-ghost p-1.5" aria-label="Close"><X size={16} /></button></div>
        <div className="mb-5"><p className="text-body-sm text-neutral-600 dark:text-neutral-400 mb-3">Are you sure? This action cannot be undone.</p><div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50 dark:border-border-primary dark:bg-neutral-900/30"><p className="font-medium text-sm text-neutral-900 dark:text-white">"{snippet?.title}"</p><p className="text-caption mt-1 text-neutral-500 dark:text-neutral-400">{snippet?.language} • {formatDate(snippet?.createdAt)}</p></div></div>
        <div className="flex gap-2"><button onClick={onClose} className="btn btn-secondary flex-1">Cancel</button><button onClick={onConfirm} className="btn btn-danger flex-1">Delete</button></div>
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
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [tagsFilter, setTagsFilter] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, snippet: null });
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => { const t = setTimeout(() => { setDebouncedQuery(searchQuery.trim()); setPage(1); }, 300); return () => clearTimeout(t); }, [searchQuery]);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    const ctrl = new AbortController();
    const fetch = async () => {
      setIsLoading(true); setError('');
      try {
        const params = { sort: sortBy, page, limit: PAGE_SIZE, meta: 'true' };
        if (debouncedQuery) params.q = debouncedQuery;
        if (languageFilter) params.language = languageFilter;
        if (tagsFilter.length > 0) params.tags = tagsFilter.join(',');
        const res = await axios.get('/api/snippets/my-snippets', { params, signal: ctrl.signal });
        setSnippets(res.data.snippets || []);
        setPagination(res.data.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
      } catch (e) { if (axios.isCancel(e)) return; setError(e.response?.data?.message || 'Failed to load'); setSnippets([]); }
      finally { setIsLoading(false); }
    };
    fetch();
    return () => ctrl.abort();
  }, [isAuthenticated, navigate, debouncedQuery, languageFilter, tagsFilter, sortBy, page, location.state?.fromEdit, refreshTick]);

  const hasActiveFilters = Boolean(debouncedQuery || languageFilter || tagsFilter.length > 0 || sortBy !== 'newest');
  const openDelete = (s) => setDeleteModal({ show: true, snippet: s });
  const closeDelete = () => setDeleteModal({ show: false, snippet: null });
  const handleDelete = async () => { const { snippet } = deleteModal; if (!snippet) return; try { await axios.delete(`/api/snippets/${snippet._id}`); showToast('Deleted', 'success'); closeDelete(); setRefreshTick(t => t + 1); } catch (e) { showToast(e.response?.data?.message || 'Failed', 'error'); closeDelete(); } };
  const copyLink = async (id) => { try { await navigator.clipboard.writeText(getShareUrl(id)); showToast('Link copied', 'success'); } catch { showToast('Failed', 'error'); } };
  const isTagActive = (tag) => tagsFilter.some(t => t.toLowerCase() === tag.toLowerCase());
  const toggleTag = (tag) => { setPage(1); setTagsFilter(p => p.some(t => t.toLowerCase() === tag.toLowerCase()) ? p.filter(t => t.toLowerCase() !== tag.toLowerCase()) : [...p, tag]); };
  const resetSearch = () => { setSearchQuery(''); setDebouncedQuery(''); setLanguageFilter(''); setTagsFilter([]); setSortBy('newest'); setPage(1); setError(''); };
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-neutral-50 dark:bg-bg-primary">
      <div className="card w-full max-w-7xl p-6 lg:p-8 animate-fade-in-up">
        <div className="text-center mb-6 animate-pulse-soft">
          <div className="inline-flex p-2.5 rounded-lg mb-3 bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform hover:scale-105"><Code2 size={28} className="text-white" /></div>
          <h1 className="text-h1 mb-1">My Snippets</h1>
          <p className="text-body text-neutral-600 dark:text-neutral-400">Your personal code collection</p>
        </div>

        <div className="mb-6">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="flex flex-1 flex-col sm:flex-row gap-3">
              <div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { setDebouncedQuery(searchQuery.trim()); setPage(1); } }} placeholder="Search title, code, description, tags..." aria-label="Search snippets" className="input pl-10" /></div>
              <select value={languageFilter} onChange={(e) => { setLanguageFilter(e.target.value); setPage(1); }} aria-label="Language" className="input w-full sm:w-40"><option value="">All</option>{SUPPORTED_LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}</select>
              <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} aria-label="Sort" className="input w-full sm:w-36"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="relevance">Best Match</option><option value="title_asc">Title A–Z</option><option value="title_desc">Title Z–A</option></select>
              {hasActiveFilters && <button type="button" onClick={resetSearch} className="btn btn-ghost btn-sm"><X size={14} /><span>Clear</span></button>}
            </div>
            <Link to="/mysnippet/new" className="btn btn-primary"><Plus size={15} className="mr-1" />New Snippet</Link>
          </div>
          {tagsFilter.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-caption text-neutral-500">Filters:</span>{tagsFilter.map(t => (<button key={t} onClick={() => toggleTag(t)} className="badge badge-primary gap-1">#{t}<X size={10} /></button>))}</div>}
        </div>

        {error && <div className="p-3 rounded-lg mb-5 flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="text-sm">{error}</span></div>}
        {isLoading && <SnippetSkeletonGrid count={6} isDark={isDark} />}

        {!isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snippets.length > 0 ? (
              snippets.map((s) => (
                <article key={s._id} className="card group flex flex-col h-full">
                  <div className="p-4 border-b border-neutral-200 dark:border-border-primary">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-h4 line-clamp-2 pr-2 group-hover:text-[#FF5F1F] transition-colors">{s.title}</h3>
                      <span className={`badge badge-success flex items-center gap-1 px-2 py-0.5 text-xs ${s.isPublic ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-600/30' : 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700'}`}>
                        {s.isPublic ? <> <Globe size={11} className="mr-1" />Public </> : <> <Lock size={11} className="mr-1" />Private </>}
                      </span>
                    </div>
                    <p className="text-body-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mb-3">{s.description || 'No description'}</p>
                    <div className="flex items-center mb-3"><span className="badge badge-primary px-2.5 py-0.5 text-xs"><Code2 size={11} className="mr-1" />{s.language}</span></div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {s.tags.slice(0, 3).map(tag => (<button key={tag} onClick={() => toggleTag(tag)} className={`badge badge-outline text-xs transition-colors ${isTagActive(tag) ? 'badge-primary' : ''}`}>#{tag}</button>))}
                      {s.tags.length > 3 && <span className="badge badge-secondary text-xs">+{s.tags.length - 3}</span>}
                    </div>
                    <div className="flex items-center text-caption text-neutral-500 dark:text-neutral-400"><Calendar size={11} className="mr-1.5" />{formatDate(s.createdAt)}</div>
                  </div>
                  <div className="p-4">
                    <div className="flex gap-2">
                      <Link to={`/mysnippet/${s._id}`} state={{ fromList: true }} className="btn btn-secondary flex-1"><Eye size={13} /><span className="ml-1">View</span></Link>
                      <Link to={`/mysnippet/edit/${s._id}`} className="btn btn-primary flex-1"><Edit3 size={13} /><span className="ml-1">Edit</span></Link>
                      {s.isPublic && <button onClick={() => copyLink(s._id)} className="btn btn-ghost p-2" aria-label={`Share ${s.title}`} title="Copy link"><Share2 size={14} /></button>}
                      <button onClick={() => openDelete(s)} className="btn btn-ghost p-2 text-red-500 hover:text-red-600 dark:hover:text-red-400" aria-label={`Delete ${s.title}`}><Trash2 size={14} /></button>
                    </div>
                  </div>
                </article>
              ))
            ) : !hasActiveFilters ? (
              <div className="col-span-full text-center py-16 animate-fade-in-up">
                <div className="inline-flex p-2.5 rounded-lg mb-3 bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform hover:scale-105"><FileText size={28} className="text-white" /></div>
                <h3 className="text-h2 mb-2">No snippets yet</h3>
                <p className="text-body text-neutral-600 dark:text-neutral-400 mb-4">Create your first snippet to get started.</p>
                <Link to="/mysnippet/new" className="btn btn-primary"><Plus size={15} className="mr-1" />Create Snippet</Link>
              </div>
            ) : (
              <div className="col-span-full py-12 text-center"><p className="text-body text-neutral-500 dark:text-neutral-400">No snippets match your filters.</p></div>
            )}
          </div>
        )}

        {!isLoading && !error && <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={setPage} />}

        <Link to="/mysnippet/new" className="fixed bottom-6 right-6 z-20 w-11 h-11 rounded-full shadow-lg bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] hover:from-[#E64D10] hover:to-[#FF5F1F] transition-all hover:scale-105 flex items-center justify-center" title="New snippet"><Plus size={20} className="text-white" /></Link>
      </div>

      <DeleteModal show={deleteModal.show} snippet={deleteModal.snippet} onClose={closeDelete} onConfirm={handleDelete} formatDate={formatDate} />
    </div>
  );
}

export default SnippetList;