import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Code, ArrowRight, X, Copy, Check, Download, Share2, User, Calendar, Globe, Lock } from 'lucide-react';
import axios from 'axios';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { downloadSnippetFile, SUPPORTED_LANGUAGES } from '../../utils/languages.js';
import { formatShortDate, getAuthorLabel, getShareUrl } from '../../utils/format.js';
import { SnippetSkeletonGrid } from '../UI/SnippetCardSkeleton.jsx';
import Pagination from '../UI/Pagination.jsx';
import CodeBlock from '../Snippet/CodeBlock.jsx';

const PAGE_SIZE = 9;

function Collection() {
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [tagsFilter, setTagsFilter] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [snippets, setSnippets] = useState([]);
  const [error, setError] = useState('');
  const [selectedSnippet, setSelectedSnippet] = useState(null);
  const [copySuccess, setCopySuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchSnippets = useCallback(async (signal) => {
    setIsLoading(true);
    try {
      const params = { sort: sortBy, page, limit: PAGE_SIZE, meta: 'true' };
      if (debouncedQuery) params.q = debouncedQuery;
      if (languageFilter) params.language = languageFilter;
      if (tagsFilter.length > 0) params.tags = tagsFilter.join(',');
      const response = await axios.get('/api/snippets', { params, signal });
      setSnippets(response.data.snippets || []);
      setPagination(response.data.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
      setError('');
    } catch (err) {
      if (axios.isCancel(err) || err.name === 'CanceledError') return;
      setError(err.response?.data?.message || 'Failed to load snippets');
      setSnippets([]);
    } finally { setIsLoading(false); }
  }, [debouncedQuery, languageFilter, tagsFilter, sortBy, page]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSnippets(controller.signal);
    return () => controller.abort();
  }, [fetchSnippets]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selectedSnippet) {
      if (dialog?.open) dialog.close();
      return;
    }
    if (dialog && !dialog.open) dialog.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevOverflow; };
  }, [selectedSnippet]);

  const clearFilters = () => { setSearchQuery(''); setDebouncedQuery(''); setLanguageFilter(''); setTagsFilter([]); setSortBy('newest'); setPage(1); };
  const isTagActive = (tag) => tagsFilter.some((t) => t.toLowerCase() === tag.toLowerCase());
  const toggleTag = (tag) => { setPage(1); setTagsFilter((prev) => prev.some((t) => t.toLowerCase() === tag.toLowerCase()) ? prev.filter((t) => t.toLowerCase() !== tag.toLowerCase()) : [...prev, tag]); };
  const hasActiveFilters = Boolean(debouncedQuery || languageFilter || tagsFilter.length > 0 || sortBy !== 'newest');

  const openModal = (snippet) => { setSelectedSnippet(snippet); setCopySuccess(''); };
  const closeModal = () => { setSelectedSnippet(null); setCopySuccess(''); };

  const copyToClipboard = async (code) => { try { await navigator.clipboard.writeText(code); setCopySuccess('Copied!'); showToast('Code copied', 'success'); setTimeout(() => setCopySuccess(''), 2000); } catch { setCopySuccess('Failed'); showToast('Failed to copy', 'error'); } };
  const copyShareLink = async (id) => { try { await navigator.clipboard.writeText(getShareUrl(id)); showToast('Share link copied', 'success'); } catch { showToast('Failed to copy link', 'error'); } };
  const downloadCode = (s) => downloadSnippetFile(s);

  return (
    <div className="min-h-screen text-neutral-900 dark:text-white">
      <header className="pt-12 pb-6 lg:pt-14 lg:pb-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-h1 mb-2">Explore the <span className="bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] bg-clip-text text-transparent">Public Collection</span></h1>
            <p className="text-body text-neutral-600 dark:text-neutral-400">Search reusable snippets shared by developers across languages and tags.</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); setDebouncedQuery(searchQuery.trim()); setPage(1); }} className="search-toolbar p-1.5">
            <div className="flex flex-col md:flex-row items-stretch md:items-center">
              <div className="relative flex-1 min-w-0 flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by title, code, description, or tag..." className="input-bare h-10 pl-10 pr-3" aria-label="Search public snippets" />
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center shrink-0 border-t md:border-t-0 md:border-l border-neutral-200/80 dark:border-white/10 mt-1 md:mt-0 pt-1 md:pt-0">
                <select value={languageFilter} onChange={(e) => { setLanguageFilter(e.target.value); setPage(1); }} aria-label="Filter by language" className="input-bare h-10 w-full sm:w-40 px-3 cursor-pointer"><option value="">All Languages</option>{SUPPORTED_LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}</select>
                <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} aria-label="Sort" className="input-bare h-10 w-full sm:w-36 px-3 sm:border-l border-neutral-200/80 dark:border-white/10 cursor-pointer"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="relevance">Best Match</option><option value="title_asc">Title A–Z</option><option value="title_desc">Title Z–A</option></select>
                {hasActiveFilters && <button type="button" onClick={clearFilters} className="btn btn-ghost h-9 px-3 ml-1 shrink-0 text-neutral-500 hover:text-[#FF5F1F]"><X size={14} /><span>Clear</span></button>}
              </div>
            </div>
          </form>
          {tagsFilter.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-caption text-neutral-500 dark:text-neutral-400">Active tags:</span>{tagsFilter.map((t) => (<button key={t} onClick={() => toggleTag(t)} className="badge badge-primary gap-1 cursor-pointer">#{t}<X size={10} /></button>))}</div>}
          {error && <p className="mt-4 text-sm font-medium text-red-600 dark:text-red-400 text-center" role="alert">{error}</p>}
        </div>
      </header>

      <section className="pb-16 pt-2">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? <SnippetSkeletonGrid count={6} isDark={isDark} /> : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
              {snippets.length === 0 && !error ? (
                <p className="col-span-full text-center text-body text-neutral-500 dark:text-neutral-400 py-12">No snippets found. Try different search terms.</p>
              ) : (
                snippets.map((snippet) => (
                  <article key={snippet._id} className="card group flex flex-col h-full min-w-0 p-5">
                    <div className="flex items-center justify-between gap-3 mb-3 min-w-0">
                      <div className="p-2 rounded-lg shrink-0 bg-neutral-100/80 dark:bg-white/[0.06]"><Code size={16} className="text-[#FF5F1F]" /></div>
                      <span className="badge badge-primary text-xs max-w-[65%] truncate">{snippet.language}</span>
                    </div>
                    <h3 className="text-h4 mb-2 line-clamp-1 break-words group-hover:text-[#FF5F1F] transition-colors">{snippet.title}</h3>
                    <p className="text-body-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 break-words mb-4 flex-1 min-h-[2.6rem]">{snippet.description || 'No description provided.'}</p>
                    <div className="flex flex-wrap items-center gap-1.5 mb-4 min-h-[1.5rem] overflow-hidden">
                      {snippet.tags.slice(0, 3).map((tag) => (<button key={tag} onClick={() => toggleTag(tag)} className={`badge badge-outline text-xs max-w-[140px] truncate cursor-pointer transition-colors ${isTagActive(tag) ? 'badge-primary' : ''}`}>#{tag}</button>))}
                      {snippet.tags.length > 3 && <span className="badge badge-secondary text-xs shrink-0">+{snippet.tags.length - 3}</span>}
                    </div>
                    <div className="pt-3.5 mt-auto border-t border-neutral-200/80 dark:border-border-primary">
                      <div className="flex items-center justify-between gap-2 text-caption text-neutral-500 dark:text-neutral-400 mb-3 min-w-0">
                        <span className="flex items-center gap-1.5 min-w-0"><User size={12} className="shrink-0" /><span className="truncate">{getAuthorLabel(snippet.userId)}</span></span>
                        {snippet.createdAt && <span className="flex items-center gap-1 shrink-0 whitespace-nowrap"><Calendar size={12} />{formatShortDate(snippet.createdAt)}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => openModal(snippet)} className="btn btn-primary flex-1 min-w-0 text-sm" aria-label={`View ${snippet.title}`}>View<ArrowRight className="w-3.5 h-3.5 shrink-0" /></button>
                        <button onClick={() => copyShareLink(snippet._id)} className="btn btn-secondary p-2 shrink-0" aria-label={`Share ${snippet.title}`} title="Copy link"><Share2 size={15} /></button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
          {!isLoading && !error && <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={setPage} />}
        </div>
      </section>

      {selectedSnippet && (
        <dialog ref={dialogRef} onCancel={(e) => { e.preventDefault(); closeModal(); }} className="fixed inset-0 z-50 m-0 flex h-screen w-screen max-h-none max-w-none items-center justify-center p-4 bg-transparent backdrop:bg-black/65 backdrop:backdrop-blur-sm">
          <button type="button" onClick={closeModal} aria-label="Close modal backdrop" className="fixed inset-0 h-full w-full cursor-default bg-black/65 backdrop-blur-sm" />
          <div className="card relative z-10 rounded-2xl p-6 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-in-up">
            <button onClick={closeModal} className="absolute top-4 right-4 p-1.5 rounded-lg transition-colors text-neutral-500 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D] bg-transparent hover:bg-neutral-100 dark:hover:bg-bg-tertiary" aria-label="Close"><X size={18} /></button>
            <div className="pr-8">
              <div className="flex items-start justify-between mb-5">
                <h2 className="text-h1 flex-1 pr-4">{selectedSnippet.title}</h2>
                <span className="badge badge-primary ml-3">{selectedSnippet.language}</span>
              </div>
              <div className="mb-5 flex flex-wrap items-center gap-3 text-caption text-neutral-500 dark:text-neutral-400">
                <span className={`badge badge-success flex items-center gap-1 ${selectedSnippet.isPublic ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-600/30' : 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700'}`}>
                  {selectedSnippet.isPublic ? <> <Globe size={11} className="mr-1" />Public </> : <> <Lock size={11} className="mr-1" />Private </>}
                </span>
                <span className="flex items-center gap-1.5"><User size={12} />{getAuthorLabel(selectedSnippet.userId)}</span>
                {selectedSnippet.createdAt && <span className="flex items-center gap-1.5"><Calendar size={12} />{formatShortDate(selectedSnippet.createdAt)}</span>}
                {selectedSnippet.isPublic && <button onClick={() => copyShareLink(selectedSnippet._id)} className="btn btn-ghost btn-sm text-caption"><Share2 size={12} />Copy link</button>}
              </div>
              {selectedSnippet.description && <div className="bg-neutral-100 dark:bg-neutral-900/30 rounded-xl p-5 mb-5"><h3 className="text-h4 mb-2">Description</h3><p className="text-body text-neutral-600 dark:text-neutral-400 leading-relaxed">{selectedSnippet.description}</p></div>}
              {selectedSnippet.tags.length > 0 && <div className="bg-[#FF5F1F]/10 dark:bg-[#FF5F1F]/10 rounded-xl p-5 mb-5"><h3 className="text-h4 mb-3">Tags</h3><div className="flex flex-wrap gap-2">{selectedSnippet.tags.map((t) => (<span key={t} className="badge badge-primary">#{t}</span>))}</div></div>}
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-h4 flex items-center gap-2"><Code size={16} />Code</h3>
                  <div className="flex items-center gap-2">
                    <button onClick={() => copyToClipboard(selectedSnippet.code)} className={`btn btn-secondary btn-sm ${copySuccess === 'Copied!' ? 'bg-green-500 text-white border-green-500' : ''}`} aria-label={copySuccess === 'Copied!' ? 'Copied' : 'Copy code'}>{copySuccess === 'Copied!' ? <> <Check size={14} /> Copied </> : <> <Copy size={14} /> Copy </>}</button>
                    <button onClick={() => downloadCode(selectedSnippet)} className="btn btn-secondary btn-sm" aria-label="Download"><Download size={14} /> Download</button>
                  </div>
                </div>
                <CodeBlock code={selectedSnippet.code} language={selectedSnippet.language} isDark={isDark} />
                <div className="mt-3 flex items-center gap-4 text-caption text-neutral-500 dark:text-neutral-400 font-mono">
                  <span>Lines: {selectedSnippet.code.split('\n').length}</span>
                  <span>Chars: {selectedSnippet.code.length}</span>
                  <span>Size: {(new Blob([selectedSnippet.code]).size / 1024).toFixed(1)} KB</span>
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